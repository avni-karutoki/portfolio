"""Regenerate the GitHub contribution grid on the homepage from live GitHub data.

Run manually:  python scripts/update_github_grid.py
Runs daily via .github/workflows/update-github-grid.yml
"""
import html
import pathlib
import re
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
INDEX = ROOT / "index.html"
USERNAME = "avni-karutoki"
BEGIN = "<!-- BEGIN GENERATED GITHUB GRID -->"
END = "<!-- END GENERATED GITHUB GRID -->"


def fetch_cells():
    req = urllib.request.Request(
        f"https://github.com/users/{USERNAME}/contributions",
        headers={"User-Agent": "Mozilla/5.0", "Accept": "text/html"},
    )
    t = urllib.request.urlopen(req, timeout=30).read().decode("utf-8", "ignore")

    cells = {}
    for m in re.finditer(
        r'data-date="(\d{4}-\d{2}-\d{2})"[^>]*id="contribution-day-component-(\d+)-(\d+)"[^>]*data-level="(\d)"', t
    ):
        cells[(int(m.group(2)), int(m.group(3)))] = (m.group(1), int(m.group(4)))
    if not cells:
        for m in re.finditer(
            r'id="contribution-day-component-(\d+)-(\d+)"[^>]*data-date="(\d{4}-\d{2}-\d{2})"[^>]*data-level="(\d)"', t
        ):
            cells[(int(m.group(1)), int(m.group(2)))] = (m.group(3), int(m.group(4)))
    assert cells, "no contribution cells parsed from GitHub"

    tips = {}
    for m in re.finditer(r'for="contribution-day-component-(\d+)-(\d+)"[^>]*>([^<]+)</tool-tip>', t):
        tips[(int(m.group(1)), int(m.group(2)))] = m.group(3).strip()

    total_m = re.search(r"([\d,]+)\s+contributions?\s+in the last year", t)
    total = total_m.group(1) if total_m else "—"
    return cells, tips, total


def build_section(cells, tips, total):
    max_b = max(b for _, b in cells)
    months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    month_row, prev_month = "", None
    for b in range(max_b + 1):
        first = cells.get((0, b))
        label = ""
        if first:
            mon = int(first[0][5:7])
            if mon != prev_month:
                label = months[mon - 1]
                prev_month = mon
        month_row += f'<span class="gh-month">{label}</span>'

    cols = ""
    for b in range(max_b + 1):
        col_cells = ""
        for a in range(7):
            cell = cells.get((a, b))
            if not cell:
                col_cells += '<span class="gh-cell gh-empty"></span>'
                continue
            date, lvl = cell
            tip = html.escape(tips.get((a, b), date), quote=True)
            col_cells += f'<span class="gh-cell l{lvl}" title="{tip}" aria-label="{tip}"></span>'
        cols += f'<div class="gh-week">{col_cells}</div>'

    return f"""    <!-- ============ github proof of work ============ -->
    <section class="section github-proof" id="github">
      <div class="wrap">
        <div class="section-head head-split" data-reveal>
          <div>
            <span class="kicker">✦ PROOF OF WORK</span>
            <h2>GitHub <em>grid</em></h2>
            <span class="head-script">{total} contributions in the last year</span>
          </div>
          <a href="https://github.com/{USERNAME}" target="_blank" rel="noopener" class="text-link magnetic">@{USERNAME} <span aria-hidden="true">↗</span></a>
        </div>

        <div class="gh-card" data-reveal>
          <div class="gh-scroll">
            <div class="gh-months" aria-hidden="true">{month_row}</div>
            <div class="gh-grid">{cols}</div>
          </div>
          <div class="gh-foot">
            <span class="gh-note">every square is a day I showed up</span>
            <span class="gh-legend">Less <i class="gh-cell l0"></i><i class="gh-cell l1"></i><i class="gh-cell l2"></i><i class="gh-cell l3"></i><i class="gh-cell l4"></i> More</span>
          </div>
        </div>
        <p class="gh-caption">Snapshot from <a href="https://github.com/{USERNAME}" target="_blank" rel="noopener">github.com/{USERNAME}</a> — hover any square for its day.</p>
      </div>
    </section>"""


def main():
    cells, tips, total = fetch_cells()
    section = build_section(cells, tips, total)
    block = f"{BEGIN}\n{section}\n    {END}"

    s = INDEX.read_text(encoding="utf-8")
    if BEGIN in s:
        s2 = re.sub(re.escape(BEGIN) + r".*?" + re.escape(END), block, s, flags=re.S)
    else:
        start = s.index("    <!-- ============ github proof of work ============ -->")
        end_at = s.index("\n    </section>", start) + len("\n    </section>")
        s2 = s[:start] + block + s[end_at:]
    if s2 != s:
        INDEX.write_text(s2, encoding="utf-8")
        print(f"updated grid: {len(cells)} cells, total={total}")
    else:
        print(f"grid already current: {len(cells)} cells, total={total}")


if __name__ == "__main__":
    main()
