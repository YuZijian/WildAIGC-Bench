<div align="center">

<img src="assets/readme_banner.svg?v=20261208-3" alt="WildAIGC-Bench — Can AI Image Detectors Handle the Wild?" width="100%" />

<h1>WildAIGC-Bench: Can AI Image Detectors Handle the Wild?</h1>

<p>
  <strong>Zijian Yu<sup>1</sup></strong>,
  <strong>Hangwei Zhang<sup>1</sup></strong>,
  <strong>Shunxing Chen<sup>1</sup></strong>,
  <strong>Jun Lan<sup>1,&dagger;</sup></strong>,
  <strong>Huijia Zhu<sup>1</sup></strong>,
  <strong>Weiqiang Wang<sup>1</sup></strong>,
  <strong>Jianfu Zhang<sup>2</sup></strong>
</p>

<p>
  <sup>1</sup> Ant Group &nbsp;&middot;&nbsp; <sup>2</sup> Shanghai Jiao Tong University &nbsp;&middot;&nbsp; <sup>&dagger;</sup> Corresponding Author
</p>

<p>
  <a href="https://yuzijian.github.io/WildAIGC-Bench/"><img src="https://img.shields.io/badge/Project_Page-WildAIGC--Bench-2557C7?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Project Page" /></a>
  <a href="https://arxiv.org/abs/2610.28087"><img src="https://img.shields.io/badge/arXiv-2610.28087-B31B1B?style=for-the-badge&logo=arxiv&logoColor=white" alt="arXiv Paper" /></a>
  <a href="https://huggingface.co/datasets/yuzj1997yzj/WildAIGC-Bench"><img src="https://img.shields.io/badge/%F0%9F%A4%97_Dataset-V3_(1,238_Images)-0F766E?style=for-the-badge" alt="Hugging Face Dataset V3" /></a>
  <a href="https://huggingface.co/datasets/yuzj1997yzj/WildAIGC-Bench/blob/main/LICENSE"><img src="https://img.shields.io/badge/License-Metadata_&_Rights-475569?style=for-the-badge" alt="License" /></a>
</p>

<p>
  <a href="#-news">News</a> &nbsp;&bull;&nbsp;
  <a href="#-in-the-wild-examples">Examples</a> &nbsp;&bull;&nbsp;
  <a href="#-v3-leaderboard-highlights">Leaderboard</a> &nbsp;&bull;&nbsp;
  <a href="#-quickstart">Quickstart</a> &nbsp;&bull;&nbsp;
  <a href="#-construction-pipeline">Pipeline</a> &nbsp;&bull;&nbsp;
  <a href="#-citation">Citation</a>
</p>

</div>

---

**WildAIGC-Bench** is an event-driven, human-verified benchmark that evaluates AI-image detectors on photographic-looking fabrications and subtle local edits collected after **real news, fact-checking, and social-media circulation**.

| Pillar | Description |
| :--- | :--- |
| **Broad Coverage** | Collected across 160+ news websites, fact-checking outlets, and social platforms—spanning public figures, social affairs, disasters, commercial campaigns, and everyday scenes with real-world compression & circulation artifacts. |
| **Timely Updates** | Continuous multi-model discovery, screening, and preliminary annotation track newly circulating fabrications. Human-reviewed additions enter versioned releases (`V1` &rarr; `V2` &rarr; `V3`) while published evaluation sets remain frozen. |
| **Human-Verified Labels** | Every AI image is audited against image-specific provenance (creator disclosures, platform watermarks, editing originals, or fact-checking findings). Real photographs are verified against photographic sources. **No detector is used for sample selection.** |

---

## 🔥 News

- 🚀 **`2026.11.03`** — **WildAIGC-Bench V3 is released!** Adds **638 human-reviewed real photographs** alongside **600 AI images** (1,238 total), including **44 confirmed editing-original reference pairs**. [Explore V3 on Hugging Face &rarr;](https://huggingface.co/datasets/yuzj1997yzj/WildAIGC-Bench)
- 🚀 **`2026.10.30`** — **V2 is released** with **600 AI images** (+193 newly verified circulating samples).
- 📄 **`2026.10.20`** — Technical report published on arXiv: [*WildAIGC-Bench: Can AI Image Detectors Handle the Wild?*](https://arxiv.org/abs/2610.28087)
- 🎉 **`2026.10.15`** — **WildAIGC-Bench V1** released with **407 human-reviewed AI images**.

---

## 🖼️ In-the-Wild Examples

<table>
  <tr>
    <td align="center" width="33%">
      <img src="assets/img_07a35ec18eeda070-display.jpg" alt="A viral service-dog story" height="190" /><br/>
      <sub><strong>Animal Story</strong> · Viral service-dog claim</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/img_9cf679023f3f7bd8-display.jpg" alt="The Taj Mahal under construction" height="190" /><br/>
      <sub><strong>Historical Landmark</strong> · Taj Mahal under construction</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/img_c8cb9fa489e4d903-display.jpg" alt="Rainbow flags added to a World Cup stadium" height="190" /><br/>
      <sub><strong>Sports / Local Edit</strong> · World Cup stadium pitch</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="33%">
      <img src="assets/img_0fe24cc6e96245b8-display.png" alt="Song Yuqi retail poster" height="190" /><br/>
      <sub><strong>Poster / Local Edit</strong> · Retail poster alteration</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/img_389d5651c4658339-display.jpg" alt="A hospital notice about AI diagnosis" height="190" /><br/>
      <sub><strong>Everyday Misinfo</strong> · Hospital AI notice</sub>
    </td>
    <td align="center" width="33%">
      <img src="assets/img_ef07d6f200fb3139-display.webp" alt="A purported historical earthquake scene" height="190" /><br/>
      <sub><strong>Disaster / Historical</strong> · Purported earthquake scene</sub>
    </td>
  </tr>
</table>

<p align="center">
  <em>Interactive gallery &amp; drag-to-compare real-vs-edited sliders available on the <a href="https://yuzijian.github.io/WildAIGC-Bench/#gallery">Project Page &rarr;</a></em>
</p>

---

## 📊 V3 Leaderboard Highlights

**V3 Evaluation (`600 AI images + 638 real photographs`, processed view).** We report AI-image recall, real-image false-positive rate (FPR), and balanced accuracy together.

<p align="center">
  <img src="assets/v3_detection_tradeoff.svg?v=20261208-3" alt="V3 recall versus FPR tradeoff" width="96%" />
</p>

> **Key Takeaways:**
> - **Balanced accuracy matters:** 🥇 **GPT-6.2-Astra** leads overall with **79.27%** balanced accuracy (59.17% AI recall, lowest FPR at **0.63%** — only 4 false positives across 638 real photographs), closely followed by 🥈 **Gemini-3.8-Flash** (**79.22%**, 60.00% recall, 1.57% FPR) and 🥉 **Kimi-K3** (**77.10%**). By contrast, **FakeVLM** reaches the highest recall (66.50%) only at a **49.53% FPR**.
> - **Severe in-the-wild drop:** Every evaluated detector drops sharply relative to its 9-benchmark external mean (−21 to −71 percentage points).
> - **Shared blind spots:** On **37%** of circulating AI images, at least three-quarters of evaluated detectors predict *real*.

| Rank | Method | Family | Balanced Acc &uarr; | AI Recall &uarr; | Real FPR &darr; | Raw Recall | Ext. 9-Bench Mean |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| 🥇 | **GPT-6.2-Astra** | MLLM | **79.27%** | 59.17% | **0.63%** | 62.50% | — |
| 🥈 | **Gemini-3.8-Flash** | MLLM | **79.22%** | 60.00% | 1.57% | 63.67% | — |
| 🥉 | **Kimi-K3** | MLLM | **77.10%** | 57.33% | 3.13% | 60.00% | — |
| 4 | **DeepSeek-V4.1-Flash** | MLLM | 75.77% | 57.33% | 5.80% | 60.17% | — |
| 5 | **GLM-5.3-Flash** | MLLM | 72.54% | 46.50% | 1.41% | 50.00% | 85.45% |
| 6 | **MiniMax-M3** | MLLM | 72.44% | 61.50% | 16.61% | 61.50% | — |
| 7 | **Qwen3.8-27B** | MLLM | 71.06% | 54.50% | 12.38% | 55.50% | 77.21% |
| 8 | **GPT-5.6-sol** | MLLM | 69.39% | 40.50% | 1.72% | 46.33% | — |
| 9 | **UniGenDet** | MLLM | 67.72% | 45.00% | 9.56% | 43.00% | 80.23% |
| 10 | **Qwen3.6-35B-A3B** | MLLM | 67.64% | 37.17% | 1.88% | 39.17% | 69.18% |

<p align="center">
  <img src="assets/recall_overview_v3.svg?v=20261208" alt="V3 processed recall compared with external benchmark mean recall" width="96%" />
</p>

> Explore all **25 evaluated models**, interactive scatter &amp; dumbbell plots, and the full 10-benchmark matrix on the [**Interactive Leaderboard**](https://yuzijian.github.io/WildAIGC-Bench/#evaluation) · [Full V3 Tables](docs/detailed-results.md) · [Cross-Benchmark Comparison](docs/cross-benchmark-v3.md) · [Archived V1 Results](docs/results-v1.md)

---

## ⚡ Quickstart

```python
from datasets import load_dataset

ds = load_dataset("yuzj1997yzj/WildAIGC-Bench", split="test")
ai   = ds.filter(lambda x: x["label"] == "aigc")  # 600 circulating AI images
real = ds.filter(lambda x: x["label"] == "real")  # 638 real-image controls

sample = ds[0]
print(sample["sample_id"], sample["label"])
image = sample["processed_image"]  # or sample["raw_image"]
```

### Dataset Releases

| Release | Images | Scope | Revision |
| :--- | :---: | :--- | :--- |
| [**V3 · Latest**](https://huggingface.co/datasets/yuzj1997yzj/WildAIGC-Bench) | **1,238** | 600 AI images + 638 real photographs (44 edit pairs) | `main` |
| [V2 · Frozen](https://huggingface.co/datasets/yuzj1997yzj/WildAIGC-Bench/tree/a446d52c5f59e18e87266ca96c0ca48193a422ac) | 600 | AI-image cohort retained unchanged in V3 | `a446d52` |
| [V1 · Frozen](https://huggingface.co/datasets/yuzj1997yzj/WildAIGC-Bench/tree/0b043a1dd41e694749227af8610930cc86049747) | 407 | Initial release used in earlier evaluations | `0b043a1` |

- **Processed:** target-region crop where needed, with **no resizing**; otherwise identical to raw.
- **Raw:** the acquired online circulating file.
- **Real photographs:** processed reuses raw, with no additional transformation.
- **Scoring:** use [`scripts/score_predictions.py`](scripts/score_predictions.py) to score normalized predictions.

---

## 🔧 Construction Pipeline

<p align="center">
  <img src="assets/construction_pipeline.png?v=20261015" alt="Collection, evidence review, human annotation and image provenance" width="96%" />
</p>

Source context supports manual audit; **evaluated detectors receive images alone**. General-purpose detector outputs were never used to select samples.

### Dataset Profile (V3 AI Cohort · 600 Images)

<p align="center">
  <img src="assets/dataset_profile_v3_ai.svg?v=20261208-2" alt="Image short-edge resolution and recorded source website distribution" width="96%" />
</p>

---

## 📚 Documentation & Resources

| Resource | Description |
| :--- | :--- |
| [🌐 Interactive Project Page](https://yuzijian.github.io/WildAIGC-Bench/) | Visual gallery, Before/After edit slider, interactive charts &amp; sortable leaderboard |
| [🤗 Hugging Face Dataset](https://huggingface.co/datasets/yuzj1997yzj/WildAIGC-Bench) | Full images, labels, provenance metadata, and dataset viewer |
| [📖 Dataset Guide](docs/dataset.md) | Construction protocol, raw/processed semantics, and metadata schema |
| [🧪 Evaluation Guide](docs/evaluation.md) | Metrics, operating points, and evaluation scope |
| [📋 Detailed V3 Results](docs/detailed-results.md) | Complete 23-model Recall, FPR, Balanced Acc, and Raw vs. Processed tables |
| [🔀 Cross-Benchmark Comparison](docs/cross-benchmark-v3.md) | Per-benchmark recall matrix across 9 external benchmarks vs. WildAIGC V3 |
| [⚙️ Metric Scorer](scripts/score_predictions.py) | Standalone script to evaluate your own model predictions |

---

## 📝 Citation

If **WildAIGC-Bench** is useful to your research, please cite our technical report and specify the dataset version / revision used:

```bibtex
@misc{yu2026wildaigcbench,
  title={WildAIGC-Bench: Can AI Image Detectors Handle the Wild?},
  author={Zijian Yu and Hangwei Zhang and Shunxin Chen and Jun Lan and Huijia Zhu and Weiqiang Wang and Jianfu Zhang},
  year={2026},
  eprint={2610.28087},
  archivePrefix={arXiv},
  primaryClass={cs.CV},
  url={https://arxiv.org/abs/2610.28087}
}
```

For rights concerns or sample corrections, please [open an issue](https://github.com/YuZijian/WildAIGC-Bench/issues) with the relevant `sample_id`.

<p align="center">
  <strong>⭐ If WildAIGC-Bench helps your research, consider starring this repository!</strong>
</p>
