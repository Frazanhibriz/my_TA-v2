"""Pemeriksaan tambahan untuk review dosen (3 Nov 2026). Tidak melatih model apa pun.

Isi: overlap antar-split (comment, parent, author), filter artefak "/s", kurva validasi per epoch,
total waktu GPU, urutan learning rate antar-seed, dan bootstrap berkelompok per comment
pada prediksi uji yang sudah tersimpan.

Jalankan dari root repo:  python experiments/scripts/audit_review_dosen.py
Butuh data/raw/train-balanced-sarcasm.csv dan data/split_full (dibuat oleh notebook 02).
"""
import json
from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[2]
SPLIT = ROOT / "data/split_full"
FULL_DIR = ROOT / "data/training_rtx5070ti/full"
RESULT_DIR = ROOT / "data/test_results_rtx5070ti"
SEEDS = [42, 43, 44]


def loose_key(s):
    """Sama dengan loose_key di notebook 02: huruf kecil, tanpa tanda baca."""
    k = (s.str.lower().str.replace(r"[^\w\s]", " ", regex=True)
          .str.replace(r"\s+", " ", regex=True).str.strip())
    return k.where(k != "", s)


def overlap():
    raw = pd.read_csv(ROOT / "data/raw/train-balanced-sarcasm.csv", usecols=["author"])
    sp = {s: pd.read_parquet(SPLIT / f"{s}.parquet") for s in ["train", "val", "test"]}
    for d in sp.values():
        d["author"] = raw.loc[d["raw_idx"], "author"].to_numpy()
        d["ckey"], d["pkey"] = loose_key(d["comment_clean"]), loose_key(d["parent_clean"])
    tr = sp["train"]
    rows = []
    for s in ["val", "test"]:
        d = sp[s]
        for nama, mask in {
            "comment sama (teks bersih)": d["comment_clean"].isin(set(tr["comment_clean"])),
            "kunci comment sama": d["ckey"].isin(set(tr["ckey"])),
            "parent sama (teks bersih)": d["parent_clean"].isin(set(tr["parent_clean"])),
            "kunci parent sama (near-duplicate)": d["pkey"].isin(set(tr["pkey"])),
            "author sama": d["author"].isin(set(tr["author"])),
            "author + kunci parent sama": pd.Series(list(zip(d["author"], d["pkey"]))).isin(
                set(zip(tr["author"], tr["pkey"]))).to_numpy(),
        }.items():
            rows.append({"split": s, "jenis overlap dengan train": nama, "baris": int(mask.sum()),
                         "persen": round(mask.mean() * 100, 2)})
    return pd.DataFrame(rows)


def artefak_s():
    cfg = json.loads((SPLIT / "split_config.json").read_text())
    raw = pd.read_csv(ROOT / "data/raw/train-balanced-sarcasm.csv", usecols=["label", "comment"]).dropna()
    k = loose_key(raw["comment"].astype(str))
    m = k.str.fullmatch(cfg["artifact_regex"]) & (k.str.split().str.len() <= cfg["artifact_max_words"])
    n = sum(len(pd.read_parquet(SPLIT / f"{s}.parquet", columns=["label"])) for s in ["train", "val", "test"])
    pos = sum(pd.read_parquet(SPLIT / f"{s}.parquet", columns=["label"])["label"].sum() for s in ["train", "val", "test"])
    return {"cocok di data mentah": int(m.sum()), "cocok berlabel sarkas": int(raw["label"][m].sum()),
            "contoh bukan sarkas yang cocok": raw["comment"][m & (raw["label"] == 0)].tolist(),
            "sarkas % sebelum filter (setelah dedup)": round((pos + 8580) / (n + 8599) * 100, 2),
            "sarkas % setelah filter": round(pos / n * 100, 2),
            "porsi sarkas yang terbuang %": round(8580 / (pos + 8580) * 100, 2)}


def kurva_dan_waktu():
    final = pd.read_csv(RESULT_DIR / "final_configs.csv", dtype={"layer": str})
    h = pd.read_csv(FULL_DIR / "history.csv")
    runs = pd.read_csv(FULL_DIR / "runs.csv")
    hf = h[h["run_id"].isin(final["run_id"])]
    f1 = hf.pivot_table(index="run_id", columns="epoch", values="macro_f1") * 100
    loss = hf.pivot_table(index="run_id", columns="epoch", values="val_loss")
    penuh = final.loc[final["layer"] == "all", "run_id"]
    return {"epoch terbaik = 3": int((final["best_epoch"] == 3).sum()), "run final": len(final),
            "kenaikan val macro-F1 epoch 1->2 (rata-rata)": round((f1[2] - f1[1]).mean(), 2),
            "kenaikan val macro-F1 epoch 2->3 (rata-rata)": round((f1[3] - f1[2]).mean(), 2),
            "kenaikan epoch 2->3, fine-tuning penuh": round((f1[3] - f1[2])[penuh].mean(), 2),
            "val loss naik epoch 2->3": int((loss[3] > loss[2]).sum()),
            "jam loop training 60 run": round(runs["train_min_total"].sum() / 60, 1),
            "jam validasi 60 run": round(h["val_min"].sum() / 60, 1),
            "jam loop training 29 run final": round(runs.loc[runs["run_id"].isin(final["run_id"]), "train_min_total"].sum() / 60, 1)}


def urutan_lr():
    """Apakah learning rate terbaik pada seed 42 tetap terbaik pada seed 43 dan 44 (validasi)?"""
    r = pd.read_csv(FULL_DIR / "runs.csv")
    r = r[r["n_train_layers"].astype(str) == "all"]
    p = r.pivot_table(index=["model", "input", "lr"], columns="seed", values="val_macro_f1") * 100
    return p.dropna().round(2)


def bootstrap(n_boot=2000, seed=0):
    """Bootstrap berkelompok per kunci comment pada data uji; selisih macro-F1 rata-rata 3 seed (A - B)."""
    te = pd.read_parquet(SPLIT / "test.parquet", columns=["raw_idx", "comment_clean"]).set_index("raw_idx").sort_index()
    cl = pd.factorize(loose_key(te["comment_clean"]))[0]
    n_cl = cl.max() + 1
    final = pd.read_csv(RESULT_DIR / "final_configs.csv", dtype={"layer": str})
    final["key"] = np.where(final["layer"] == "all", final["input"] + "_" + final["model"],
                            "early_" + final["model"] + "_L" + final["layer"])
    rid = final.set_index(["key", "seed"])["run_id"]

    counts = {}                                     # per kelompok: TP, FP, FN, TN
    for k, r in rid.items():
        p = pd.read_parquet(FULL_DIR / "test_sealed" / f"{r}.parquet").set_index("raw_idx").sort_index()
        y, pred = p["label"].to_numpy(), (p["prob_sarkas"].to_numpy() >= 0.5).astype(int)
        cells = [(pred == 1) & (y == 1), (pred == 1) & (y == 0), (pred == 0) & (y == 1), (pred == 0) & (y == 0)]
        counts[k] = np.stack([np.bincount(cl, weights=c, minlength=n_cl) for c in cells], axis=1)

    def macro_f1(c):
        tp, fp, fn, tn = c[..., 0], c[..., 1], c[..., 2], c[..., 3]
        return (2 * tp / (2 * tp + fp + fn) + 2 * tn / (2 * tn + fn + fp)) / 2 * 100

    pairs = [("RoBERTa > DistilBERT, comment saja", "comment_roberta", "comment_distilbert"),
             ("RoBERTa > DistilBERT, early fusion", "early_roberta", "early_distilbert"),
             ("RoBERTa > DistilBERT, late fusion", "late_roberta", "late_distilbert"),
             ("RoBERTa penuh > 6 layer beku", "early_roberta", "early_roberta_L6"),
             ("RoBERTa penuh > 9 layer beku", "early_roberta", "early_roberta_L3"),
             ("DistilBERT penuh > 3 layer beku", "early_distilbert", "early_distilbert_L3"),
             ("Early > comment, RoBERTa", "early_roberta", "comment_roberta"),
             ("Early > comment, DistilBERT", "early_distilbert", "comment_distilbert"),
             ("Late > comment, RoBERTa", "late_roberta", "comment_roberta"),
             ("Late > comment, DistilBERT", "late_distilbert", "comment_distilbert"),
             ("Early > late, RoBERTa", "early_roberta", "late_roberta"),
             ("Early > late, DistilBERT", "early_distilbert", "late_distilbert"),
             ("RoBERTa 9 beku > DistilBERT penuh", "early_roberta_L3", "early_distilbert")]
    rng = np.random.default_rng(seed)
    w = np.stack([np.bincount(rng.integers(0, n_cl, n_cl), minlength=n_cl) for _ in range(n_boot)]).astype(np.float32)
    rows = []
    for nama, a, b in pairs:
        obs = np.mean([macro_f1(counts[(a, s)].sum(0)) - macro_f1(counts[(b, s)].sum(0)) for s in SEEDS])
        boot = np.mean([macro_f1(w @ counts[(a, s)]) - macro_f1(w @ counts[(b, s)]) for s in SEEDS], axis=0)
        lo, hi = np.percentile(boot, [2.5, 97.5])
        rows.append({"perbandingan": nama, "selisih": obs, "ci95_bawah": lo, "ci95_atas": hi})
    out = pd.DataFrame(rows)
    out.attrs["kelompok"] = n_cl
    return out


if __name__ == "__main__":
    pd.set_option("display.width", 160)
    print(overlap().to_string(index=False), "\n")
    print(json.dumps(artefak_s(), indent=1, ensure_ascii=False), "\n")
    print(json.dumps(kurva_dan_waktu(), indent=1, ensure_ascii=False), "\n")
    print(urutan_lr().to_string(), "\n")
    b = bootstrap()
    print(f"Bootstrap: {b.attrs['kelompok']:,} kelompok comment, 2.000 ulangan")
    print(b.round(2).to_string(index=False))
    b.to_csv(RESULT_DIR / "test_bootstrap_kelompok.csv", index=False)
