\section{Introduction}

Sarcasm is a form of figurative language in which the intended meaning differs from the literal meaning, and sarcasm detection aims to determine whether a comment is sarcastic or not \cite{hao2023enhanced}. For example, the reply \`\`Wow, that was fast'' sounds like praise, but becomes sarcastic when responding to the complaint \`\`My package finally arrived after a month''. Unrecognized sarcasm can cause sentiment analysis to misinterpret opinions \cite{prakash2025sarcasm}, even though sarcasm detection is needed for content moderation \cite{dubey2026efficient} and addressing cyberbullying \cite{grover2026emoji}, \cite{dhumpati2025sarcasm}. On Reddit, sarcasm in a comment may only become apparent when its parent comment, the comment being replied to, is also considered. The Self-Annotated Reddit Corpus (SARC) provides a large number of such pairs \cite{khodak2018sarc}.



Transformer models such as BERT, RoBERTa, and DistilBERT have been compared for sarcasm detection \cite{jimenez2026bert}. On SARC, RoBERTa and DistilBERT have been compared alongside BART summaries and metadata, but the results for each model without these two components were not reported \cite{dubey2026efficient}, \cite{dubey2025unpacking}. Shangipour Ataei et al.\ \cite{ataeii2020transformers} and Kumar and Anand \cite{kumar2020transformers} compared context combined with the comment (early fusion) and context processed separately (late fusion), but only on 4,400 Reddit training samples, with different models, architectures, or training settings, and without measuring computational cost. In terms of computational cost, training can be made more efficient by freezing some layers, which prevents their weights from being updated during training \cite{ardakani2024slimfit}, but the reviewed sarcasm detection studies have not reported its effects on either performance or computational cost. Meanwhile, RoBERTa \cite{liu2019roberta} performs well on various benchmarks but is more computationally demanding than DistilBERT \cite{sanh2019distilbert}, while computational resources are often limited \cite{treviso2023efficient}. Layer pruning, which removes some layers, has been compared with DistilBERT \cite{sajjad2023dropping}, but the reviewed studies have not compared layer freezing with DistilBERT. Thus, in the reviewed studies, early fusion and late fusion have not been compared using the same models, text truncation, and training settings, and their computational costs have not been measured alongside layer freezing.



This study empirically compares RoBERTa and DistilBERT on the SARC dataset, consisting of approximately one million comment-parent comment pairs, with minimal preprocessing and without additional components. Four research questions are addressed:

\begin{enumerate}

\item Does the number of frozen layers affect sarcasm detection performance?

\item Does incorporating parent comments as input affect sarcasm detection performance?

\item Which fusion strategy, early fusion or late fusion, provides the best performance?

\item What is the trade-off between performance and computational cost, and when is RoBERTa or DistilBERT more suitable for use?

\end{enumerate}

The contributions include a controlled comparison with group-based data splitting, learning rates selected without using test data, five seeds per configuration, and Holm correction; layer freezing with the same number of trainable parameters to enable comparison between RoBERTa and DistilBERT; and measurements of performance and computational cost for three input strategies using identical text truncation.





\section{Related Work}

\label{sec:related}



DistilBERT is a distilled version of BERT, a smaller model trained to mimic BERT. It is 40\\% smaller and 60\\% faster during inference while retaining 97\\% of BERT's capabilities \cite{sanh2019distilbert}. A parent comment can be combined with the comment into a single input (early fusion), or both can be processed separately before their outputs are combined (late fusion), as in Conneau et al.\ \cite{conneau2017infersent}. Freezing some layers is a form of selective fine-tuning \cite{han2024peft}. SlimFit \cite{ardakani2024slimfit} freezes up to 95\\% of layers and reduces GPU memory usage by an average factor of 2.2, with an average accuracy decrease of 0.2\\%, but it was not compared with DistilBERT.



On SARC, Hao et al.\ \cite{hao2023enhanced} used Bi-LSTM rather than a transformer, incorporating user and forum context, and achieved an accuracy of 0.69 on SARC Main balanced. Dubey et al.\ \cite{dubey2025unpacking} incorporated BART summaries of parent comments and previous conversations, comments, and metadata into RoBERTa or DistilBERT, and parent--child context increased F1 on SARC from 68.2\\% to 75.0\\%. Dubey et al.\ \cite{dubey2026efficient} also compared the two models using a similar approach, and their F1 difference of 2.6 percentage points was not statistically significant ($p = 0{,}064$). Zhang et al.\ \cite{zhang2025enhancing} achieved an F1 score of 0.917 using BERT and multi-head attention, but did not specify whether parent comments were used. These three transformer studies converted text to lowercase and removed punctuation or special characters, even though capitalization and punctuation can serve as cues for sarcasm \cite{prakash2025sarcasm}.





\section{Methods}

\subsection{Data Collection}

\label{sec:data}

\begin{figure}[H]

\centering

\includegraphics[width=\columnwidth]{fig_text_length}

\caption{Mean, median, and standard deviation (std) of word counts in the raw data for each label.}

\label{fig:panjang}

\end{figure}

The data in this study come from SARC. The labels were not assigned by annotators but were automatically derived from the \`\`/s'' marker added by comment authors themselves at the end of sarcastic comments, so some labels are incorrect. Khodak et al.\ \cite{khodak2018sarc} manually examined 500 comments labeled sarcastic and 500 labeled non-sarcastic, finding 1,0\\% incorrect sarcastic labels and 2,0\\% incorrect non-sarcastic labels. According to them, this error rate is still small for the balanced version, which contains equal numbers of sarcastic and non-sarcastic comments, as used here. The file used is \texttt{train-\allowbreak balanced-\allowbreak sarcasm.csv} from Kaggle,\footnote{\raggedright \url{https\://www\.kaggle.com/datasets/danofer/sarcasm}, version 4, downloaded October 5, 2026.} containing 1.010.826 comment and parent comment pairs, with 505.413 pairs for each label. The \`\`/s'' marker had already been removed from this file's text, and a subsequent check found no remaining instances in comments or parent comments in the training, validation, and test sets. Figure\~\ref{fig:panjang} shows that comments are much shorter and more uniform than parent comments, with a median of 8--9 versus 13--14 words. The mean and median lengths of sarcastic and non-sarcastic comments are nearly identical.



\subsection{Preprocessing and Data Splitting}

\label{sec:prapemrosesan}

Preprocessing was kept to a minimum. Capitalization and punctuation were preserved because both can serve as sarcasm cues \cite{prakash2025sarcasm}, without stemming or lemmatization. Cleaning only converts HTML entities to their original characters, replaces Markdown links with their text, removes URLs and HTML tags, and normalizes whitespace.



Afterward, problematic rows were removed in five stages as shown in Table\~\ref{tab:data}. Each text was assigned a comparison key, namely a lowercase copy without punctuation or symbols used only to identify duplicate texts, so \`\`Yes.'' and \`\`yes'' were treated as identical. Pairs appearing more than once with conflicting labels were all removed, whereas only one instance of duplicate pairs with the same label was retained.



\begin{table}[!htbp]

\caption{Number of removed rows and data split}

\label{tab:data}

\centering

\footnotesize

\begin{tabular}{lrr}

\hline

Stage & Removed & Remaining \\\\

\hline

Raw data & -- & 1.010.826 \\\\

Empty comment & 55 & 1.010.771 \\\\

Empty after cleaning & 9 & 1.010.762 \\\\

Conflicting labels & 142 & 1.010.620 \\\\

Duplicate pairs & 1.157 & 1.009.463 \\\\

Artifact \`\`/s'' & 8.599 & 1.000.864 \\\\

\hline

Data split & Pairs & Sarcastic (\\%) \\\\

\hline

Train & 800.788 & 49,40 \\\\

Validation & 100.103 & 50,32 \\\\

Test & 99.973 & 50,39 \\\\

\hline

\end{tabular}

\end{table}



The final stage addresses the mislabeled instances mentioned by Khodak et al.\ \cite{khodak2018sarc}. Sometimes \`\`/s'' is written not to indicate sarcasm but to remind others, for example the reply \`\`you forgot the /s'' (you forgot to write /s). This reply remains labeled sarcastic, and after \`\`/s'' is removed, only \`\`You forgot the'' remains, allowing the model to guess the label from this sentence alone. A text search pattern (regex) found 8.599 such comments of at most eight words, of which 99,8\\% were labeled sarcastic. All were removed regardless of label, because removing only those labeled sarcastic would leave the remainder always labeled non-sarcastic, creating a new spurious cue. Consequently, 19 non-sarcastic rows were also removed. This rule did not capture all truncated sentences, because remnants of \`\`/s'' also appear with words other than \textit{*forgot*}, such as \`\`Needs the''. These remaining cases, accounting for 0,32--0,37\\% of comments in each data split with 93,75--97,17\\% labeled sarcastic, were only discovered after training was completed, and according to Khodak et al.\ \cite{khodak2018sarc}, no simple rule can remove all such incorrect labels. Their effect is tested in Section\~\ref{sec:gambaran}. The final dataset contains 1.000.864 pairs, with 49,59\\% sarcastic.



The data were split by group, not by row, because short comments such as \`\`Yes.'' reply to many parent comments and one parent comment can receive multiple replies. Rows whose comments or parent comments had the same comparison key were merged into one group, and each group was always assigned to the same data split. Common replies such as \`\`Yes'' and \`\`Thanks!'' merged 36.065 rows (31,51\\% sarcastic) into one group, which alone could occupy 36\\% of the validation or test set. Therefore, groups larger than 0,5\\% of the data (5.004 rows) were assigned in their entirety to the training set. The other groups were randomly split (seed 42) while maintaining label proportions, so the training, validation, and test sets contained approximately 80\\%, 10\\%, and 10\\% of rows, as shown in Table\~\ref{tab:data}.



After splitting, no identical comments, parent comments, or groups appeared in two data splits. However, 2.586 test comments (2,59\\%), generally short ones such as \`\`Totally'', matched parent comments in the training data according to the comparison key. This is not label leakage because labels belong only to comments, but the model had previously read the text. Author accounts were also not used as the basis for splitting, so 68.019 accounts wrote comments in both the training and test data.



\subsection{Input Strategies and Models}

\label{sec:model}

To examine the role of parent comments, three input strategies were compared. The comment is always processed, while the parent comment is only added in early fusion and late fusion. In early fusion, the two are concatenated into one text separated by special tokens, as in the two-segment format of BERT and RoBERTa \cite{liu2019roberta}:

\begin{equation}

\begin{aligned}

x\_{\mathrm{RoBERTa}} &= \texttt{\<s>}\\; p \\;\texttt{\</s>\</s>}\\; c \\;\texttt{\</s>},\\\\

x\_{\mathrm{DistilBERT}} &= \texttt{[CLS]}\\; p \\;\texttt{[SEP]}\\; c \\;\texttt{[SEP]},

\end{aligned}

\label{eq:early}

\end{equation}

where $p$ and $c$ are the parent comment and comment tokens. Token type IDs were not used because neither model has them \cite{sanh2019distilbert}.\footnote{\raggedright Hugging Face Transformers documentation, \url{https\://huggingface.co/docs/transformers}, accessed November 11, 2026.} In late fusion, the same encoder is run separately for the parent comment and comment, then their outputs are combined following Conneau et al.\ \cite{conneau2017infersent}:

\begin{equation}

\mathbf{z} = [\\,\mathbf{h}\_c;\ \mathbf{h}\_p;\ |\mathbf{h}\_c - \mathbf{h}\_p|;\ \mathbf{h}\_c \odot \mathbf{h}\_p\\,]

\label{eq:late}

\end{equation}

where $\mathbf{h}\_c$ and $\mathbf{h}\_p$ are the encoder outputs at the first token of the comment and parent comment (768 numbers each), and $\odot$ denotes element-wise multiplication.



Input length was limited to 256 tokens. If longer, the end of the parent comment was truncated first, as in the \textit{*only\_first*} strategy in Transformers \cite{wolf2020transformers}. Only 0,82--1,03\\% of pairs were truncated. All three strategies used exactly the same token truncation, so differences in results were not due to different text content.



\begin{table\*}[t]

\caption{Mean $\pm$ standard deviation of test scores across five seeds for each configuration (\\%)}

\renewcommand{\arraystretch}{0.95}

\label{tab:hasil}

\centering

\scriptsize

\setlength{\tabcolsep}{1.5pt}

\begin{tabular\*}{\textwidth}{@{\extracolsep{\fill}}llccccccccccc@{}}

\hline

&#x20;& & \multicolumn{5}{c}{RoBERTa} & & \multicolumn{5}{c}{DistilBERT} \\\\

\cline{3-7} \cline{9-13}

Input & Trained layers & Accuracy & Precision & Recall & F1 & Macro-F1 & & Accuracy & Precision & Recall & F1 & Macro-F1 \\\\

\hline

Comment only & all & 78,08 $\pm$0,03 & 78,16 $\pm$0,54 & 78,42 $\pm$0,93 & 78,29 $\pm$0,20 & 78,08 $\pm$0,03 &  & 76,49 $\pm$0,07 & 77,69 $\pm$0,92 & 74,87 $\pm$1,43 & 76,24 $\pm$0,31 & 76,48 $\pm$0,06 \\\\

&#x20;& 6 & 77,95 $\pm$0,06 & 78,55 $\pm$0,31 & 77,37 $\pm$0,42 & 77,95 $\pm$0,08 & 77,95 $\pm$0,06 &  & 76,46 $\pm$0,11 & 77,70 $\pm$0,84 & 74,78 $\pm$1,24 & 76,20 $\pm$0,26 & 76,46 $\pm$0,10 \\\\

&#x20;& 3 & 77,44 $\pm$0,06 & 78,27 $\pm$0,28 & 76,47 $\pm$0,39 & 77,36 $\pm$0,09 & 77,44 $\pm$0,06 &  & 76,02 $\pm$0,08 & 77,02 $\pm$0,53 & 74,71 $\pm$1,11 & 75,84 $\pm$0,33 & 76,01 $\pm$0,09 \\\\

&#x20;& 0 (head only) & 67,28 $\pm$0,03 & 69,35 $\pm$0,47 & 62,85 $\pm$1,19 & 65,93 $\pm$0,43 & 67,22 $\pm$0,05 &  & 68,38 $\pm$0,07 & 70,19 $\pm$0,25 & 64,76 $\pm$0,41 & 67,37 $\pm$0,12 & 68,35 $\pm$0,06 \\\\

\hline

Early fusion & all & 79,40 $\pm$0,12 & 78,46 $\pm$0,23 & 81,49 $\pm$0,20 & 79,94 $\pm$0,09 & \textbf{**79,38**} $\pm$0,12 &  & 77,32 $\pm$0,14 & 77,97 $\pm$0,72 & 76,68 $\pm$0,98 & 77,31 $\pm$0,18 & \textbf{**77,32**} $\pm$0,13 \\\\

&#x20;& 6 & 79,35 $\pm$0,08 & 79,32 $\pm$0,19 & 79,85 $\pm$0,15 & 79,58 $\pm$0,04 & 79,35 $\pm$0,08 &  & 77,28 $\pm$0,09 & 77,52 $\pm$0,49 & 77,36 $\pm$0,73 & 77,44 $\pm$0,15 & 77,28 $\pm$0,09 \\\\

&#x20;& 3 & 78,74 $\pm$0,09 & 78,91 $\pm$0,19 & 78,90 $\pm$0,27 & 78,90 $\pm$0,10 & 78,74 $\pm$0,09 &  & 76,72 $\pm$0,07 & 77,11 $\pm$0,10 & 76,51 $\pm$0,10 & 76,81 $\pm$0,06 & 76,72 $\pm$0,07 \\\\

&#x20;& 0 (head only) & 65,24 $\pm$0,07 & 67,19 $\pm$0,43 & 60,63 $\pm$1,34 & 63,73 $\pm$0,56 & 65,17 $\pm$0,11 &  & 64,78 $\pm$0,03 & 66,46 $\pm$0,14 & 60,77 $\pm$0,47 & 63,49 $\pm$0,19 & 64,73 $\pm$0,04 \\\\

\hline

Late fusion & all & 78,99 $\pm$0,07 & 78,44 $\pm$0,21 & 80,43 $\pm$0,28 & 79,42 $\pm$0,07 & 78,99 $\pm$0,07 &  & 77,29 $\pm$0,11 & 77,97 $\pm$1,21 & 76,64 $\pm$1,92 & 77,27 $\pm$0,40 & 77,29 $\pm$0,11 \\\\

&#x20;& 6 & 78,83 $\pm$0,05 & 78,98 $\pm$0,36 & 79,04 $\pm$0,52 & 79,00 $\pm$0,09 & 78,83 $\pm$0,05 &  & 77,32 $\pm$0,09 & 78,15 $\pm$1,03 & 76,38 $\pm$1,83 & 77,23 $\pm$0,45 & 77,31 $\pm$0,10 \\\\

&#x20;& 3 & 78,46 $\pm$0,04 & 78,79 $\pm$0,31 & 78,35 $\pm$0,44 & 78,57 $\pm$0,08 & 78,46 $\pm$0,04 &  & 77,04 $\pm$0,04 & 77,62 $\pm$0,06 & 76,49 $\pm$0,12 & 77,05 $\pm$0,05 & 77,04 $\pm$0,04 \\\\

&#x20;& 0 (head only) & 67,60 $\pm$0,04 & 69,02 $\pm$0,85 & 64,84 $\pm$1,98 & 66,84 $\pm$0,67 & 67,57 $\pm$0,04 &  & 68,22 $\pm$0,04 & 69,67 $\pm$0,22 & 65,42 $\pm$0,40 & 67,48 $\pm$0,11 & 68,20 $\pm$0,03 \\\\

\hline

\end{tabular\*}

\end{table\*}



The compared models were RoBERTa-base with 12 layers \cite{liu2019roberta} and DistilBERT-base-cased with 6 layers \cite{sanh2019distilbert}, both with hidden size 768. The cased version was chosen to preserve capitalization. Comment only and early fusion used the default classification heads of the Transformers library \cite{wolf2020transformers}, namely linear--$\tanh$--linear for RoBERTa and linear--ReLU--linear for DistilBERT. The late fusion head was identical, except that its first linear layer received $\mathbf{z}$ (3.072 numbers instead of 768), increasing its parameters by $2.304 \times 768 \approx 1{,}77$ million. As in the default settings of both models, the head weights were initialized randomly from a normal distribution with $\sigma = 0{,}02$.



Freezing was configured according to the number of top layers that remained trainable: all, 6, 3, or 0 (head only). At levels 6, 3, and 0, embeddings and the layers below the trainable layers were frozen, while the head was always trained at every level. A layer has the same size in both models \cite{liu2019roberta}, \cite{sanh2019distilbert}, namely 7.087.872 parameters, while the default head of each model contains only $(768 \times 768 + 768) + (768 \times 2 + 2) = 592.130$ parameters, or 2.361.602 in late fusion. Therefore, the trainable parameter counts at levels 6, 3, and 0 were the same for both models, namely 43,12, 21,86, and 0,59 million. DistilBERT has only 6 layers, so its level 6 freezes only the embeddings.



\begin{table\*}[t]

\caption{Mean $\pm$ standard deviation across five seeds of computational costs for each configuration}

\label{tab:biaya}

\renewcommand{\arraystretch}{0.95}

\centering

\scriptsize

\setlength{\tabcolsep}{2pt}

\begin{tabular\*}{\textwidth}{@{\extracolsep{\fill}}llccccccccccc@{}}

\hline

&#x20;& & \multicolumn{3}{c}{Comment only} & & \multicolumn{3}{c}{Early fusion} & & \multicolumn{3}{c}{Late fusion} \\\\

\cline{3-5} \cline{7-9} \cline{11-13}

Model & Trained layers & \shortstack{Training\\\\(min/epoch)} & \shortstack{Memory\\\\(GB)} & \shortstack{Latency\\\\(ms)} & & \shortstack{Training\\\\(min/epoch)} & \shortstack{Memory\\\\(GB)} & \shortstack{Latency\\\\(ms)} & & \shortstack{Training\\\\(min/epoch)} & \shortstack{Memory\\\\(GB)} & \shortstack{Latency\\\\(ms)} \\\\

\hline

RoBERTa & all & 25,13 $\pm$0,33 & 5,09 $\pm$0,01 & 16,11 $\pm$0,10 &  & 26,05 $\pm$0,18 & 5,11 $\pm$0,00 & 16,15 $\pm$0,13 &  & 42,77 $\pm$0,71 & 8,39 $\pm$0,01 & 28,82 $\pm$0,53 \\\\

&#x20;& 6 & 15,06 $\pm$0,02 & 2,69 $\pm$0,01 & 15,66 $\pm$0,03 &  & 15,63 $\pm$0,02 & 2,70 $\pm$0,00 & 15,67 $\pm$0,08 &  & 27,81 $\pm$0,23 & 4,36 $\pm$0,01 & 29,76 $\pm$0,08 \\\\

&#x20;& 3 & 11,43 $\pm$0,03 & 1,66 $\pm$0,00 & 15,51 $\pm$0,07 &  & 11,86 $\pm$0,03 & 1,67 $\pm$0,00 & 15,57 $\pm$0,07 &  & 22,19 $\pm$0,05 & 2,52 $\pm$0,00 & 30,49 $\pm$0,12 \\\\

&#x20;& 0 (head only) & 8,51 $\pm$0,03 & 0,71 $\pm$0,00 & 15,42 $\pm$0,19 &  & 8,78 $\pm$0,01 & 0,71 $\pm$0,00 & 15,35 $\pm$0,05 &  & 17,08 $\pm$0,24 & 0,76 $\pm$0,00 & 31,76 $\pm$1,28 \\\\

\hline

DistilBERT & all & 13,05 $\pm$0,05 & 2,63 $\pm$0,00 & 8,18 $\pm$0,11 &  & 13,41 $\pm$0,19 & 2,64 $\pm$0,00 & 8,08 $\pm$0,11 &  & 21,80 $\pm$0,33 & 4,29 $\pm$0,01 & 14,15 $\pm$0,13 \\\\

&#x20;& 6 & 11,56 $\pm$0,19 & 2,42 $\pm$0,00 & 8,08 $\pm$0,10 &  & 12,06 $\pm$0,18 & 2,43 $\pm$0,00 & 8,11 $\pm$0,15 &  & 20,18 $\pm$0,31 & 4,04 $\pm$0,01 & 14,17 $\pm$0,21 \\\\

&#x20;& 3 & 7,86 $\pm$0,13 & 1,41 $\pm$0,00 & 7,94 $\pm$0,09 &  & 8,18 $\pm$0,14 & 1,42 $\pm$0,00 & 7,99 $\pm$0,13 &  & 14,48 $\pm$0,25 & 2,25 $\pm$0,00 & 14,73 $\pm$0,18 \\\\

&#x20;& 0 (head only) & 4,91 $\pm$0,10 & 0,46 $\pm$0,00 & 7,77 $\pm$0,09 &  & 5,09 $\pm$0,11 & 0,46 $\pm$0,00 & 7,77 $\pm$0,07 &  & 9,36 $\pm$0,30 & 0,51 $\pm$0,00 & 15,31 $\pm$0,27 \\\\

\hline

\end{tabular\*}

\end{table\*}



\subsection{Training Scenarios and Settings}

\label{sec:training}

Combining two models, three input strategies, and four freezing levels yielded 24 configurations. All configurations were trained with batch size 32, AdamW (weight decay 0,01), 10\\% linear warm-up followed by linear decay, cross-entropy, BF16, and gradient clipping at 1,0, on an Intel Core i7-10700 with 32 GB RAM, NVIDIA GeForce RTX 5070 Ti 16 GB, Windows 11 Pro 25H2, Python 3.11.18, PyTorch 2.11.0 (CUDA 12.8), and Transformers 5.17.0. Training was limited to 3 epochs, and the model tested was taken from the epoch with the highest validation macro-F1.





The learning rate was selected from two candidates for each configuration. Candidates for levels all, 6, and 3 followed the range used by Liu et al.\ \cite{liu2019roberta} when fine-tuning RoBERTa on GLUE. Level 0 differs because only the randomly initialized head is trained, representing 0,5--3,5\\% of the model parameters. Two other methods that train only a small portion of parameters also use higher learning rates. BitFit, which trains only biases (0,08\\% of parameters), uses $10^{-4}$--$10^{-3}$ because small learning rates converge very slowly on some tasks \cite{benzaken2022bitfit}. LoRA, which trains only small additional matrices (0,3 out of 125 million RoBERTa-base parameters), uses $4 \times 10^{-4}$--$5 \times 10^{-4}$ \cite{hu2022lora}. Therefore, the level 0 candidates were $10^{-4}$ and $10^{-3}$. Apart from the learning rate values, the data, seeds, epochs, number of candidates, and selection rules were the same for all configurations. A similar approach was used by BitFit, which was compared with full fine-tuning at their respective learning rates \cite{benzaken2022bitfit}, and recommended by Ulmer et al.\ \cite{ulmer2022deep}, namely selecting each algorithm's hyperparameters through a search first, then varying the seeds.



Fine-tuning results can differ solely because of the seed, the random number that determines initial weights and data order \cite{ulmer2022deep}. Therefore, training was divided into two phases. In the first phase, two models, three input strategies, four freezing levels, two learning rate candidates, and three seeds (42, 43, and 44) were combined to produce 144 trial runs ($2 \times 3 \times 4 \times 2 \times 3$). For each configuration, the selected learning rate was the candidate with the highest mean validation macro-F1 across the three seeds, not the best single run, so the choice did not depend on a coincidentally favorable seed. Liu et al.\ \cite{liu2019roberta} also selected hyperparameters from validation scores across several seeds, namely the median of five seeds. The second phase retrained the selected learning rate with seeds 45 and 46, which were not involved in selection ($24 \times 2 = 48$ runs), so each configuration was evaluated using five runs ($24 \times 5 = 120$ runs). Test predictions for each run were saved immediately, but their scores were calculated only after the learning rate selections and analysis plan were fixed. Thus, test data did not influence the selection of learning rates or epochs.











\subsection{Evaluation and Statistical Analysis}

\label{sec:evaluasi}

\begin{table\*}[t]

\caption{Hypothesis test results on test data (a difference interval above zero means A is higher)}

\label{tab:uji}

\centering

\scriptsize

\renewcommand{\arraystretch}{0.95}

\setlength{\tabcolsep}{1.3pt}

\begin{tabular\*}{\textwidth}{@{\extracolsep{\fill}}llcccccl@{}}

\hline

Hypothesis & Comparison (level) & Tests & \shortstack{Significant difference?\\\\($p$ t-test)} & \shortstack{Consistent direction?\\\\($p$ Wilcoxon)} & \shortstack{Difference interval\\\\(CI 95\\%)} & \shortstack{Difference $<$0.5?\\\\($p$ TOST)} & Conclusion \\\\

\hline

H1 & All layers vs head only & 6 & $<$0,001 & 0,031 & [7,85; 14,53] & 1,000 & All layers higher in 6 of 6 tests \\\\

freezing & All layers vs 3 layers & 6 & $<$0,001--0,039 & 0,031 & [0,12; 0,78] & 0,077--1,000 & All layers higher in 6 of 6 tests \\\\

&#x20;& All layers vs 6 layers & 6 & 0,027--0,888 & 0,031--0,500 & [$-$0,10; 0,30] & $<$0,001--0,019 & All higher in 2; difference $<$0,5 in 6 tests \\\\

&#x20;& All four levels (Friedman) & 6 & 0,011 & not applicable & not applicable & not applicable & Level has an effect in 6 of 6 tests \\\\

\hline

H2 & With vs without parent (all/6/3) & 12 & $<$0,001 & 0,031 & [0,55; 1,55] & 1,000 & Parent higher in 12 of 12 tests \\\\

parent & With vs without parent (0) & 4 & \shortstack{increase: $<$0,001--1,000\\\decrease: $<$0,001--1,000} & \shortstack{increase: 0,031--1,000\\\decrease: 0,031--1,000} & [$-$3,96; 0,52] & 0,004--1,000 & Parent higher in 1, lower in 2; difference $<$0,5 in 1 \\\\

\hline

H3 & Early vs late (all/6/3) & 6 & $<$0,001--1,000 & 0,063--1,000 & [$-$0,44; 0,66] & 0,004--1,000 & Early higher in 3, late in 1; difference $<$0,5 in 4 \\\\

fusion & Late vs early (0) & 2 & $<$0,001 & 0,063 & [2,15; 3,75] & 1,000 & Late higher in 2 of 2 tests \\\\

\hline

H4 & RoBERTa vs DistilBERT (all/6/3) & 9 & $<$0,001 & 0,063 & [1,25; 2,24] & 1,000 & RoBERTa higher in 9 of 9 tests \\\\

model & RoBERTa vs DistilBERT (0) & 3 & $\le$0,001 & 0,063 & [$-$1,41; 0,71] & 1,000 & DistilBERT higher in 2, RoBERTa higher in 1 \\\\

\hline

\end{tabular\*}

\end{table\*}

\begin{samepage}

Performance was measured on test data using accuracy for all data, and precision ($P\_{\mathrm{s}}$), recall ($R\_{\mathrm{s}}$), and F1 ($\mathrm{F1}\_{\mathrm{s}}$) for the sarcastic class:

\begingroup

\setlength{\jot}{7pt}

\begin{align}

\text{Accuracy} &= \frac{\mathrm{TP} + \mathrm{TN}}{\mathrm{TP} + \mathrm{TN} + \mathrm{FP} + \mathrm{FN}},

\label{eq:accuracy}\\\\

P\\_{\mathrm{s}} &= \frac{\mathrm{TP}}{\mathrm{TP} + \mathrm{FP}},

\label{eq:precision}\\\\

R\\_{\mathrm{s}} &= \frac{\mathrm{TP}}{\mathrm{TP} + \mathrm{FN}},

\label{eq:recall}\\\\

\mathrm{F1}\\_{\mathrm{s}} &= \frac{2 P\\_{\mathrm{s}} R\\_{\mathrm{s}}}{P\\_{\mathrm{s}} + R\\_{\mathrm{s}}},

\label{eq:f1}

\end{align}

\endgroup

\end{samepage}

Here, $\mathrm{TP}$ and $\mathrm{TN}$ are the numbers of correct predictions for the sarcastic and non-sarcastic classes. $\mathrm{FP}$ denotes non-sarcastic comments predicted as sarcastic, while $\mathrm{FN}$ denotes sarcastic comments predicted as non-sarcastic.



The primary metric is macro-F1, the average F1 of the sarcastic and non-sarcastic classes, so both classes are given equal importance:

\begin{equation}

\text{Macro-F1} = \frac{1}{2} \sum\_{c \in \\{\mathrm{s},\\, \mathrm{b}\\}} \frac{2 P\_c R\_c}{P\_c + R\_c},

\label{eq:macrof1}

\end{equation}

where $c$ is the sarcastic (s) or non-sarcastic (b) class, while $P\_c$ and $R\_c$ are precision and recall calculated for each class in the same way.



Cost was measured using training time per epoch excluding validation, peak GPU memory during training, latency, and parameter count. Latency is the median time to process 1.000 validation instances individually using BF16, excluding tokenization. Cost figures are the means across five seeds and were not statistically tested, because their between-seed variation was much smaller than the cost differences in Table\~\ref{tab:biaya}.



The four research questions were tested through four hypotheses: H1, training all layers yields higher macro-F1 than freezing some layers; H2, parent comments increase macro-F1; H3, early fusion and late fusion have different macro-F1 scores; and H4, RoBERTa and DistilBERT have different macro-F1 scores. H1 and H2 were tested one-sided, whereas H3 and H4 were two-sided. H4 was tested at levels 6, 3, and 0 because they had the same number of trainable parameters. Each hypothesis was tested using a paired t-test on macro-F1 across five seeds with Holm correction \cite{dror2018hitchhiker}. Configuration A was considered better than B if the corrected $p$ was below 0,05 and the 95\\% bootstrap confidence interval excluded zero, while they were considered equivalent if a TOST test \cite{lakens2017equivalence} established that their difference was less than 0,5 macro-F1 points. This threshold was specified before test scores were calculated. All test results are summarized in Table\~\ref{tab:uji}.

\section{Results and Analysis}

\label{sec:hasil}



\subsection{Overview of Results}

\label{sec:terbaik}

The highest score was achieved by RoBERTa with early fusion and all layers trained, at macro-F1 79,38, followed by the same configuration with only 6 layers trained (79,35). For DistilBERT, the highest score was 77,32, also with early fusion and all layers trained. The between-seed standard deviations of macro-F1 in Table\~\ref{tab:hasil} were only 0,03--0,13 points, much smaller than most differences between configurations.



Of all factors tested, the largest effect on macro-F1 came from freezing down to the head only, which reduced scores by 8,13--14,21 points. As long as the encoder was trained, the next largest effect was model choice, with RoBERTa outperforming DistilBERT by 1,43--2,07 points, followed by parent comments, which increased scores by 0,70--1,40 points. The smallest effects came from freezing down to 3 layers (0,25--0,64 points), choosing early or late fusion (at most 0,52 points), and freezing down to 6 layers (at most 0,16 points).



\subsection{Effect of Layer Freezing}

\label{sec:pembekuan}

H1 was accepted for levels 3 and 0. Training all layers yielded higher macro-F1 than level 3 in all six tests (difference 0,25--0,64 points) and than level 0 (difference 8,13--14,21 points). The Friedman test also showed that freezing level had an effect in all six model-input combinations ($p\_{\mathrm{Holm}} = 0{,}011$) (Kendall's $W$ 0,90--1,00, meaning the ranking of levels was nearly the same across all seeds). At level 6, H1 was supported in only 2 of 6 tests, and all six differences were shown to be equivalent because they were below 0,5 points ($-0{,}03$ to 0,16).



With equivalent scores, level 6 reduced RoBERTa training time by 35--40\\% and memory usage by 47--48\\% (Table\~\ref{tab:biaya}). These savings were not accompanied by reduced latency because all layers still run during inference. Thus, freezing can be an alternative to using a smaller model when training time and memory are constrained.



\subsection{Contribution of Parent Comments}

\label{sec:parent}

H2 was accepted when the encoder was trained. All twelve comparisons at levels all, 6, and 3 showed improvements, namely 0,70--1,40 points for early fusion and 0,81--1,02 points for late fusion. However, at level 0, supplementary tests, that is, additional tests conducted after test scores were calculated, instead showed that early fusion reduced macro-F1 by 2,05 points (RoBERTa) and 3,62 points (DistilBERT). In terms of cost, adding parent comments in early fusion added almost no overhead; for example, RoBERTa training time with all layers increased only from 25,13 to 26,05 minutes per epoch.



Exploratory analysis without Holm correction showed that parent comments were most helpful when the comment itself provided few cues. For RoBERTa early fusion with all layers trained, the improvement was 3,48 points for comments of 1--3 words, but only 0,90 points for comments longer than 10 words. On 2.700 test rows with identical comment text but different labels, the improvement was 5,30 points for RoBERTa and 3,88 points for DistilBERT. These gains were smaller than those reported by Dubey et al.\ \cite{dubey2025unpacking} (F1 from 68,2\\% to 75,0\\%), but that study also used BART summaries and metadata.



\subsection{Comparison of Early Fusion and Late Fusion}

\label{sec:fusion}

H3 was accepted only for some configurations. For RoBERTa with the encoder trained, early fusion outperformed late fusion at all three levels by 0,28--0,52 points. For DistilBERT at levels all and 6, the difference was only 0,03 points and was shown to be equivalent. Late fusion performed better for DistilBERT at level 3 and for both models at level 0.



In terms of cost, late fusion was more expensive because the encoder ran twice. Its training time was 1,63--1,94 times that of early fusion and its latency was 1,75--2,07 times as high, even though its parameter count at level all increased by less than 3\\%. For RoBERTa with all layers trained, its memory usage was also 8,39 GB, compared with only 5,11 GB for early fusion. Considering these scores and costs, early fusion was preferable in five of eight configurations. Late fusion also never reached the training-time or latency Pareto frontier, the set of configurations that cannot be simultaneously outperformed in score and cost.



\subsection{Model Comparison and Performance--Cost Trade-off}

\label{sec:tradeoff}

H4 was accepted. With the same number of trainable parameters, RoBERTa performed better at levels 6 and 3 for all three inputs, whereas at level 0 DistilBERT performed better for comment only and late fusion. Supplementary tests at level all also showed that RoBERTa performed better by 1,60--2,06 points. This difference resembles the 2,6-point F1 difference reported by Dubey et al.\ \cite{dubey2026efficient}, which was not significant ($p = 0{,}064$), but here the difference was statistically significant for all three inputs ($p\_{\mathrm{Holm}} < 0{,}001$).



RoBERTa's higher scores came with higher costs. At level all, its training time, memory usage, and latency were 1,93--2,04 times those of DistilBERT (Table\~\ref{tab:biaya}). On the latency Pareto frontier, DistilBERT ranged from 7,8--8,1 ms, whereas RoBERTa ranged from 15,5--16,2 ms. Therefore, RoBERTa is more suitable when scores are prioritized, whereas DistilBERT is more suitable when training time, memory, and latency are constrained.



\subsection{Reliability of Results}

\label{sec:gambaran}

Two factors could make the test scores overly optimistic. First, seeds 42--44 were used to select learning rates, but their test scores were only 0,003 points higher than those of seeds 45--46, which were not involved in selection ($p = 0{,}84$). Second, the test data still contained 318 remnants of the \`\`/s'' marker (0,32\\%, Section\~\ref{sec:prapemrosesan}), still below the estimated 1,0\\% incorrect sarcastic labels in SARC \cite{khodak2018sarc}. This is not leakage from training data to test data, because the \`\`/s'' marker had been removed and no identical comments appeared in both sets, but rather a small trace of SARC's labeling procedure that could serve as a shortcut for the model. Models with all layers trained correctly predicted 96--98\\% of these rows, but excluding them reduced macro-F1 by only 0,053--0,065 points, or 11--13\\% of the equivalence threshold. Because all configurations used the same data, this advantage was nearly equal across configurations whose encoders were trained, so between-configuration differences shifted by only 0,020 points on average. The ranking of the 24 configurations did not change, and 63 of 64 test decisions remained the same. In the worst case, where every remaining row is wrong in one configuration and correct in its comparator, macro-F1 shifts by only 0,32--0,33 points, and the direction of 45 of 58 comparisons remains the same. For comparison, Northcutt et al.\ \cite{northcutt2021pervasive} found that model rankings on popular test datasets only changed when the proportion of incorrect labels reached approximately 5--6\\%, well above the 0,32\\% here.



\section{Conclusion}

\label{sec:kesimpulan}

From the comparison of RoBERTa and DistilBERT on SARC with three inputs, four freezing levels, and five seeds, training the top 6 layers reduced macro-F1 by at most 0,16 points, parent comments increased it by 0,70--1,40 points while the encoder was trained, and early fusion was preferable to late fusion in 5 of 8 configurations. When all layers were trained, DistilBERT achieved 97,4--98,0\\% of RoBERTa's score at approximately half the cost. Thus, RoBERTa early fusion at level 6 is suitable when accuracy is prioritized, whereas DistilBERT is suitable for limited resources.



These results are limited to three training epochs, even though 91 of 120 runs achieved their best validation score in the final epoch, and to two learning rate candidates per configuration. The causes of differences in results have not been tested. The variation tested came only from seeds and test samples, the 0,5-point threshold was chosen by the researchers, costs were not statistically tested and were measured on a single GPU, the effect of texts switching roles has not been tested, the effect during training of remaining \`\`/s'' markers (0,37\\% of training data) has not been tested because it would require retraining all configurations, and the data were limited to balanced SARC. Future research could increase the number of epochs, learning rate candidates, and seeds, retrain without remaining \`\`/s'' markers, and use natural class proportions.



% Balance the two columns on the last page

\IEEEtriggeratref{4}

\bibliographystyle{IEEEtran}

\bibliography{references}



\end{document}
