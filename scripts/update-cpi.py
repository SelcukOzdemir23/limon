"""Refresh the inflation data that ships with the app (009 research R1, R2).

Turkey's consumer price index as Eurostat publishes it (HICP, all items, monthly; the
figures come from TurkStat). Two series are kept exactly as published, so anyone can
check them against the source:

- `old`: 2015=100 (prc_hicp_midx), 2005-01 to 2025-12. Closed; it no longer changes.
- `new`: 2025=100 (prc_hicp_minr), 2025-12 onward. Updated every month.

The app links them at their shared month, 2025-12. Run before a release:

    python3 scripts/update-cpi.py    # writes src/features/inflation/cpi.json

Data: Eurostat, CC BY 4.0 (https://ec.europa.eu/eurostat/about-us/policies/copyright).
"""

import json
import sys
import urllib.request
from datetime import date
from pathlib import Path

API = "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/"
OLD = API + "prc_hicp_midx?geo=TR&coicop=CP00&unit=I15"
NEW = API + "prc_hicp_minr?geo=TR&coicop18=TOTAL&unit=I25"
FIRST = "2005-01"
LINK = "2025-12"
OUT = Path(__file__).resolve().parent.parent / "src" / "features" / "inflation" / "cpi.json"


def months(url: str) -> list[tuple[str, str]]:
    """(month, value as published) in order; months without a value are dropped."""
    with urllib.request.urlopen(url, timeout=60) as response:
        data = json.load(response)
    index = data["dimension"]["time"]["category"]["index"]
    values = data["value"]
    rows = []
    for month in sorted(index, key=index.get):
        value = values.get(str(index[month]))
        if value is not None:
            # Eurostat sends numbers; repr keeps the published digits (e.g. 1348.17).
            rows.append((month, repr(float(value))))
    return rows


def main() -> None:
    old = [r for r in months(OLD) if FIRST <= r[0] <= LINK]
    new = [r for r in months(NEW) if r[0] >= LINK]
    if not old or old[0][0] != FIRST or old[-1][0] != LINK:
        sys.exit(f"2015=100 series does not run {FIRST}…{LINK}")
    if not new or new[0][0] != LINK:
        sys.exit(f"2025=100 series does not start at {LINK}")
    payload = {
        "index": "HICP Türkiye, all items (Eurostat; data from TurkStat)",
        "website": "https://ec.europa.eu/eurostat/databrowser/view/prc_hicp_minr/default/table",
        "license": "CC BY 4.0",
        "updated": date.today().isoformat(),
        "link": LINK,
        "old": {"base": "2015=100", "dataset": "prc_hicp_midx", "months": dict(old)},
        "new": {"base": "2025=100", "dataset": "prc_hicp_minr", "months": dict(new)},
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{OUT}: {old[0][0]} … {new[-1][0]} ({len(old) + len(new) - 1} months)")


if __name__ == "__main__":
    main()
