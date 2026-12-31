"""Lightweight 2D educational diagrams/timelines using Matplotlib (no GPU needed)."""
from pathlib import Path
from typing import List, Tuple


def render_timeline_diagram(title: str, events: List[Tuple[str, str]], out_png: Path) -> Path:
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    out_png.parent.mkdir(parents=True, exist_ok=True)
    fig, ax = plt.subplots(figsize=(10, 4.2), dpi=128)
    fig.patch.set_facecolor("#F8FAFC")
    ax.set_facecolor("#F8FAFC")
    xs = list(range(len(events)))
    ax.hlines(0, -0.5, max(0.5, len(events) - 0.5), color="#4C1D95", linewidth=3)
    for i, (year, label) in enumerate(events):
        y_off = 0.35 if i % 2 == 0 else -0.35
        ax.plot([i, i], [0, y_off * 0.7], color="#7C3AED", linewidth=2)
        ax.scatter([i], [0], color="#F59E0B", s=120, zorder=5)
        ax.text(i, y_off, f"{year}\n{label}", ha="center", va="center", fontsize=9, fontweight="bold", color="#0F172A")
    ax.set_title(title, fontsize=14, fontweight="bold", color="#2E1065", pad=18)
    ax.set_ylim(-0.85, 0.85)
    ax.axis("off")
    plt.tight_layout()
    plt.savefig(out_png)
    plt.close(fig)
    return out_png
