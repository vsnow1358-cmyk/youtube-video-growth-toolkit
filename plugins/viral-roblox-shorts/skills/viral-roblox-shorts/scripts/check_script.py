#!/usr/bin/env python3
"""check_script.py script.txt [words_per_minute]
Reads lines of 'NAME: words' and 'PAUSE: seconds' and prints warnings. Default 250 words a minute."""
import re, sys

STOP = set("a an the and or but so to of in on at is was were be been it its i my me you your he she they we his her our "
           "their for with that this then when if not no do did had has have from up out as by just".split())

def words(s): return re.findall(r"[a-z0-9']+", s.lower())

def main():
    if len(sys.argv) < 2: sys.exit(__doc__)
    wpm = float(sys.argv[2]) if len(sys.argv) > 2 else 250
    t, rows = 0.0, []
    for n, raw in enumerate(open(sys.argv[1], encoding="utf-8"), 1):
        m = re.match(r"\s*([A-Za-z][\w .'-]*?)\s*:\s*(.+)", raw)
        if not m: continue
        who, text = m[1].upper(), m[2].strip()
        if who == "PAUSE":
            try: t += float(text)
            except ValueError: sys.exit(f"line {n}: PAUSE needs a number, got {text!r}")
            continue
        d = len(words(text)) / wpm * 60
        rows.append((t, d, who, text)); t += d
    if not rows: sys.exit("No 'NAME: words' lines found.")
    warn = []
    first = [s for s in re.split(r"(?<=[.!?])\s+", rows[0][3]) if s]
    k = len(words(first[0]))
    print(f"Length: about {t:.0f} s, {sum(len(words(r[3])) for r in rows)} words at {wpm:.0f} a minute")
    print(f"First sentence: {k} words, {k/wpm*60:.1f} s: {first[0]}")
    if k > 14: warn.append("First sentence is over 14 words: split or cut it.")
    if rows[0][0] > .3: warn.append("The video starts with a pause.")
    if t > 180: warn.append("Over 3 minutes: too long for a Short.")
    for a, d, who, text in rows:
        if d > 11: warn.append(f"{a:.0f} s: {who} speaks for {d:.0f} s without a break. Does something new happen inside it?")
    for a, d, who, text in rows:
        if re.search(r"\band then\b", text, re.I): warn.append(f"{a:.0f} s: 'and then': would 'but' or 'so' be stronger?")
        if re.search(r"\b(subscribe|like (this|and)|follow (me|for))\b", text, re.I): warn.append(f"{a:.0f} s: asks for a like or follow inside the story.")
    start = {w for w in words(rows[0][3])} - STOP
    end = {w for r in rows[-3:] for w in words(r[3])} - STOP
    both = sorted(start & end)
    print("Words shared by start and end:", ", ".join(both) or "none")
    if not both: warn.append("The ending shares no words with the first line: does it still change its meaning?")
    print("\nTo think about:" if warn else "\nNo warnings.")
    for w in warn: print(" -", w)

main()
