#!/usr/bin/env python3
"""Regenerate the `const IMAGES={...};` line in worker.js from assets/.

Embeds every .webp/.png file in assets/ as base64, keyed by filename,
so the worker can serve them at /img/{name}. Safe/idempotent: only the
single line starting with `const IMAGES=` is replaced; the rest of
worker.js is preserved byte-for-byte. Aborts without writing if that
line is missing or appears more than once.

Usage: python3 scripts/embed_images.py [path-to-worker.js]
       (default: worker.js in the project root; pass a temp copy to test)
"""
import base64
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(ROOT, "assets")
TARGET = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "worker.js")


def main():
    names = sorted(
        f for f in os.listdir(ASSETS)
        if f.lower().endswith((".webp", ".png"))
        and os.path.isfile(os.path.join(ASSETS, f))
    )
    if not names:
        sys.exit("no .webp/.png files in assets/ — aborting, nothing written")

    images = {}
    total = 0
    for name in names:
        data = open(os.path.join(ASSETS, name), "rb").read()
        images[name] = base64.b64encode(data).decode("ascii")
        total += len(data)
        print(f"  {name}: {len(data)} bytes")
    new_line = "const IMAGES=" + json.dumps(images) + ";\n"

    with open(TARGET, "r", encoding="utf-8", newline="") as fh:
        lines = fh.readlines()
    hits = [i for i, l in enumerate(lines) if l.startswith("const IMAGES=")]
    if len(hits) != 1:
        sys.exit(f"expected exactly 1 'const IMAGES=' line in {TARGET}, "
                 f"found {len(hits)} — aborting, nothing written")

    old = lines[hits[0]]
    if old == new_line:
        print(f"already up to date: {len(names)} images, {total} bytes total")
        return
    lines[hits[0]] = new_line
    tmp = TARGET + ".tmp"
    with open(tmp, "w", encoding="utf-8", newline="") as fh:
        fh.writelines(lines)
    os.replace(tmp, TARGET)
    print(f"embedded {len(names)} images ({total} bytes) into {TARGET} "
          f"line {hits[0] + 1}; rest of file preserved")


if __name__ == "__main__":
    main()
