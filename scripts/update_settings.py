#!/usr/bin/env python3
"""Insert new DHIFB settings keys into live D1 (INSERT OR IGNORE only —
never overwrites values the admin may have edited)."""
import sys, json
sys.path.insert(0, "/home/hatch/workspace/dhifb-project/scripts")
from cf import call, ACCOUNT
DB = "8055d213-8226-4413-94da-8b8c51e7b4bc"

def q(sql, params=None):
    s, d = call("POST", f"/client/v4/accounts/{ACCOUNT}/d1/database/{DB}/query",
                {"sql": sql, "params": params or []})
    if not d.get("success"):
        print("FAIL", s, json.dumps(d)[:600]); raise SystemExit(1)
    return d

NEW = {
    "logo": "/img/logo.webp",
    "hero_title": "অহিভিত্তিক জীবন ও সমাজ গড়ার লক্ষ্যে",
    "director_name": "এম ওমর ফারুক",
    "director_title": "প্রতিষ্ঠাতা ও পরিচালক",
    "director_message": "আমাদের লক্ষ্য শুধু একটি প্রতিষ্ঠান গড়া নয়; আমাদের লক্ষ্য কুরআন ও সহীহ হাদীসের আলোকে মানুষের জীবন ও সমাজকে গড়ে তোলা। জ্ঞান, আমল, চরিত্র ও মানবসেবার সমন্বয়ে একটি আল্লাহভীরু প্রজন্ম তৈরি করাই আমাদের প্রচেষ্টা। আপনাদের দোয়া, পরামর্শ ও সহযোগিতা আমাদের এই পথচলাকে এগিয়ে নেবে, ইনশাআল্লাহ।",
    "footer_about": "অহিভিত্তিক জীবন ও সমাজ গড়ার লক্ষ্যে শিক্ষা, গবেষণা, দাওয়াহ, প্রকাশনা ও মানবিক সেবায় নিয়োজিত।",
    "stat_books": "৫,০০০+ [ডেমো]",
    "stat_people": "২,৫০০+ [ডেমো]",
    "stat_winter": "৫০০+ [ডেমো]",
    "stat_students": "১,০০০+ [ডেমো]",
    "stat_volunteers": "২৫ [ডেমো]",
    "stat_followers": "১০,০০০+ [ডেমো]",
}
for k, v in NEW.items():
    q("INSERT OR IGNORE INTO settings(key,value) VALUES(?,?)", [k, v])
rows = q("SELECT key FROM settings ORDER BY key")["result"][0]["results"]
print("settings keys now:", len(rows), [r["key"] for r in rows])
