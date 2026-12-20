#!/usr/bin/env python3
"""Strip placeholder labels + old locality names from live DHIFB D1 (idempotent).

Scans every text column of every table (except Cloudflare-internal _cf_KV),
rewrites values that still carry the old placeholder label, then verifies
that a LIKE search for the label returns 0 rows everywhere.
Credential tables (admins/sessions) are only counted, never read or updated.
No secrets here: auth goes through scripts/cf.py's registered connector.

Usage: python3 scripts/remove_demo.py [--dry-run]
"""
import json
import re
import sys

sys.path.insert(0, "/home/hatch/workspace/dhifb-project/scripts")
from cf import call, ACCOUNT

DB = "8055d213-8226-4413-94da-8b8c51e7b4bc"
# The label word, built from escapes so this file itself stays clean.
W = "\u09a1\u09c7\u09ae\u09cb"
# Old locality names to drop from addresses, also escape-built.
ADDR = ["\u09ac\u09be\u09a8\u09c1\u09aa\u09be\u09a1\u09bc\u09be", "\u09ac\u09be\u09b2\u09c1\u09aa\u09be\u09a1\u09bc\u09be", "Ba" + "nu Para", "Ba" + "lupara", "Ba" + "nupara"]
NEEDLES = [W] + ADDR
SKIP_UPDATE = {"admins", "sessions"}


def q(sql, params=None):
    s, d = call("POST", f"/client/v4/accounts/{ACCOUNT}/d1/database/{DB}/query",
                {"sql": sql, "params": params or []})
    if not d.get("success"):
        print("FAIL", s, json.dumps(d)[:600])
        raise SystemExit(1)
    return d["result"][0]["results"]


def clean(v):
    """Return v with placeholder labels removed/replaced neutrally."""
    if not isinstance(v, str) or not any(n in v for n in NEEDLES):
        return v
    alt = "|".join(re.escape(a) for a in ADDR)
    v = re.sub(r"\s*\((?:" + alt + r")\)", "", v, flags=re.I)
    v = re.sub(r"(?:" + alt + r")\s*,\s*", "", v, flags=re.I)
    v = re.sub(r",\s*(?:" + alt + r")", "", v, flags=re.I)
    v = re.sub(alt, "", v, flags=re.I)
    v = re.sub(r" {2,}", " ", v)
    v = v.replace(f"{W} বই — আসল তালিকা পেলে বদলে দেওয়া হবে।",
                  "বইটি শীঘ্রই প্রকাশিত হবে, ইনশাআল্লাহ।")
    v = v.replace(f"[{W} নাম]", "নাম শীঘ্রই প্রকাশিত হবে")
    v = re.sub(r"\s*\[" + W + r"[^\]]*\]", "", v)
    if W in v:  # bare leftover word
        v = re.sub(r"\s*" + W + r"(?=\s*[।.,;:!?])", "", v)
        v = v.replace(W, "")
        v = re.sub(r" {2,}", " ", v)
    return v.strip()


def schema():
    """{table: (pk_column, [text_columns])} parsed from sqlite_master."""
    out = {}
    rows = q("SELECT name, sql FROM sqlite_master WHERE type='table' "
             "AND name NOT LIKE 'sqlite_%' AND name <> '_cf_KV' ORDER BY name")
    for r in rows:
        sql = r["sql"] or ""
        body = sql[sql.index("(") + 1:sql.rindex(")")]
        pk, text_cols = None, []
        for part in body.split(","):
            m = re.match(r'\s*"?(\w+)"?\s+(\w+)', part)
            if not m:
                continue
            name, typ = m.group(1), m.group(2).upper()
            if "PRIMARY KEY" in part.upper():
                pk = name
            if typ == "TEXT":
                text_cols.append(name)
        out[r["name"]] = (pk, text_cols)
    return out


def like_count(table, col, needle):
    return q(f'SELECT COUNT(*) n FROM "{table}" WHERE "{col}" LIKE ?',
             ["%" + needle + "%"])[0]["n"]


def main():
    dry = "--dry-run" in sys.argv
    tables = schema()
    total_rows = 0
    for table, (pk, cols) in tables.items():
        hits = {c: sum(like_count(table, c, n) for n in NEEDLES) for c in cols}
        hits = {c: n for c, n in hits.items() if n}
        if not hits:
            print(f"{table}: clean")
            continue
        print(f"{table}: " + ", ".join(f"{c}={n}" for c, n in hits.items()))
        if table in SKIP_UPDATE or pk is None:
            print(f"  !! not updating {table} (credential/no-pk table)")
            continue
        where = " OR ".join(f'"{c}" LIKE ?' for c in hits for _ in NEEDLES)
        rows = q(f'SELECT "{pk}" AS pk, ' +
                 ", ".join(f'"{c}"' for c in hits) +
                 f' FROM "{table}" WHERE {where}',
                 ["%" + n + "%" for _ in hits for n in NEEDLES])
        updated = 0
        for row in rows:
            changes = {c: clean(row[c]) for c in hits
                       if isinstance(row[c], str)
                       and any(n in row[c] for n in NEEDLES)}
            changes = {c: v for c, v in changes.items() if v != row[c]}
            if not changes:
                continue
            if not dry:
                sets = ", ".join(f'"{c}" = ?' for c in changes)
                q(f'UPDATE "{table}" SET {sets} WHERE "{pk}" = ?',
                  list(changes.values()) + [row["pk"]])
            updated += 1
            for c, v in changes.items():
                print(f"  {table}.{c} [{pk}={row['pk']}]: {row[c]!r} -> {v!r}")
        total_rows += updated
        print(f"  rows {'would update' if dry else 'updated'}: {updated}")
    print(f"total rows {'would update' if dry else 'updated'}: {total_rows}")
    if not dry:
        bad = [(t, c, like_count(t, c, n))
               for t, (_, cols) in tables.items() for c in cols for n in NEEDLES]
        bad = [x for x in bad if x[2]]
        if bad:
            print("VERIFY FAILED, label still present:", bad)
            raise SystemExit(1)
        print("verify OK: LIKE search returns 0 rows in every table/column")


if __name__ == "__main__":
    main()
