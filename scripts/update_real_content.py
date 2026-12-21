#!/usr/bin/env python3
"""DHIFB real content (2026-12-21): create services/activities/goals tables,
seed 14 services / 9 activities / 9 goals if empty, update settings
(address/phones/appeal). Idempotent; never touches admin/projects/news/etc."""
import sys, json
sys.path.insert(0, "/home/hatch/workspace/dhifb-project/scripts")
from cf import call, ACCOUNT
DB = "8055d213-8226-4413-94da-8b8c51e7b4bc"

def q(sql, params=None):
    s, d = call("POST", f"/client/v4/accounts/{ACCOUNT}/d1/database/{DB}/query",
                {"sql": sql, "params": params or []})
    if not d.get("success"):
        print("FAIL", s, json.dumps(d)[:800]); raise SystemExit(1)
    return d["result"][0]["results"]

for ddl in [
 "CREATE TABLE IF NOT EXISTS services(id INTEGER PRIMARY KEY AUTOINCREMENT,title TEXT,description TEXT,icon TEXT,link TEXT,serial INTEGER)",
 "CREATE TABLE IF NOT EXISTS activities(id INTEGER PRIMARY KEY AUTOINCREMENT,title TEXT,description TEXT,icon TEXT,link TEXT,serial INTEGER)",
 "CREATE TABLE IF NOT EXISTS goals(id INTEGER PRIMARY KEY AUTOINCREMENT,title TEXT,serial INTEGER)",
]:
    q(ddl)

SERVICES = [
 ("❓","ইসলামিক প্রশ্নোত্তর সমাধান সেন্টার","ইসলামিক প্রশ্নের উত্তর ও সমাধানের জন্য আমাদের পেজ।","/contact"),
 ("☎️","দারুল হাদীছ ফৎওয়া হটলাইন","ফৎওয়া ও দ্বীনি মাসআলায় যোগাযোগের হটলাইন সেবা।","/contact"),
 ("🎥","দারুল হাদীছ মিডিয়া (DHIFB-মিডিয়া)","দাওয়াহমূলক ভিডিও, আলোচনা ও মিডিয়া কার্যক্রম।","/video"),
 ("📘","Darul Hadeeth IFBD (Facebook)","Facebook-এ আমাদের অফিসিয়াল পেজে যুক্ত হোন।","https://www.facebook.com/dhifb"),
 ("▶️","দারুল হাদীছ মিডিয়া (Youtube Channel)","YouTube চ্যানেলে ইসলামি আলোচনা ও দাওয়াহ ভিডিও।","/video"),
 ("📺","Darul Hadeeth TV (Youtube Channel)","Darul Hadeeth TV-এর YouTube চ্যানেল।","/video"),
 ("📚","দারুল হাদীছ লাইব্রেরী","কুরআন, হাদীস ও ইসলামি বইয়ের পাঠাগার সেবা।","/library"),
 ("📣","দারুল হাদীছ প্রচার বিভাগ","লিফলেট, ব্যানার ও প্রচারপত্রের মাধ্যমে দাওয়াহ প্রচার।","/activities"),
 ("🎓","দারুল হাদীছ প্রাইভেট ও কোচিং সেন্টার","শিক্ষার্থীদের জন্য প্রাইভেট ও কোচিং শিক্ষা সেবা।","/education"),
 ("🔎","দারুল হাদীছ তথ্য ও গবেষণা বিভাগ","তথ্য সংগ্রহ, গবেষণা, অনুবাদ ও ব্যাখ্যার প্রস্তুতি।","/about"),
 ("📖","দারুল হাদীছ প্রকাশনা বিভাগ","মৌলিক গ্রন্থ প্রকাশ ও জরুরি পুস্তকের বঙ্গানুবাদ।","/publications"),
 ("🎭","দারুল হাদীছ সাহিত্য ও সাংস্কৃতিক বিভাগ","সাহিত্য ও সাংস্কৃতিক প্রতিযোগিতা ও আয়োজন।","/activities"),
 ("🏆","দারুল হাদীছ কুইজ প্রতিযোগিতা বিভাগ","শিক্ষার্থীদের জন্য ইসলামি কুইজ প্রতিযোগিতা।","/education"),
 ("🕌","ভবিষ্যৎ পরিকল্পনা - স্কুল, মাদ্রাসা ও মসজিদ নির্মাণ","স্কুল, মাদ্রাসা ও মসজিদ নির্মাণের ভবিষ্যৎ পরিকল্পনা।","/projects"),
]
ACTIVITIES = [
 ("🕌","কুরআন ও সহীহ হাদীছের প্রচার","পবিত্র কুরআন ও সহীহ হাদীছের প্রচার ও প্রতিষ্ঠার লক্ষ্যে নানামুখী উদ্যোগ গ্রহণ করা।","/activities"),
 ("🤲","সমাজ কল্যাণমূলক কার্যক্রম","সমাজ কল্যাণমূলক কার্যক্রম পরিচালনা করা।","/projects"),
 ("🏆","গ্রন্থপাঠ ও সাংস্কৃতিক প্রতিযোগিতা","গ্রন্থপাঠ ও সাংস্কৃতিক প্রতিযোগিতা আয়োজন করা।","/education"),
 ("📣","লিফলেট, ব্যানার ও প্রচারপত্র","বিভিন্ন ইস্যুকে (বিষয়কে) কেন্দ্র করে লিফলেট, ব্যানার ও প্রচারপত্র প্রকাশ করা।","/publications"),
 ("🎤","সেমিনার আয়োজন","বিভিন্ন গুরুত্বপূর্ণ বিষয়ে সেমিনারের ব্যবস্থা গ্রহণ করা।","/news"),
 ("🌙","বার্ষিক ইসলামী মাহফিল ও প্রশ্নোত্তর","প্রত্যেক বছর ইসলামী মাহফিল ও প্রশ্নোত্তর এর আয়োজন করা।","/news"),
 ("📚","গুরুত্বপূর্ণ বই বিতরণ","গুরুত্বপূর্ণ বই বিতরণ করা।","/publications"),
 ("📅","মাসিক দাওয়াতি কার্যক্রম","বিজ্ঞ আলেমদের মাধ্যমে মাসিক দাওয়াতি কার্যক্রম পরিচালনা করা।","/activities"),
 ("❓","প্রশ্নোত্তরের ব্যবস্থা","অভিজ্ঞ আলেমদের মাধ্যমে নির্দিষ্ট বিষয়ে প্রশ্নোত্তরের ব্যবস্থা করা।","/contact"),
]
GOALS = [
 "সর্বশ্রেণী ও সর্বস্তরের মানুষের নিকট পবিত্র কুরআন ও সহীহ হাদীছের দাওয়াত পৌঁছানো।",
 "বিশুদ্ধ আক্বীদা ও আমল সম্পর্কে সাধারণ মানুষকে সচেতন করা।",
 "শিক্ষা ও সমাজ কল্যাণমূলক কার্যক্রম পরিচালনা করা।",
 "মুহাদ্দেসীনের মাসলাক অনুসরণে কুরআন ও সহীহ হাদীছের সঠিক অনুবাদ ও ব্যাখ্যা প্রকাশ।",
 "আক্বীদা ও আমল বিষয়ক বিভিন্ন মৌলিক গ্রন্থ প্রকাশ ও অন্যান্য জরুরি পুস্তকের বঙ্গানুবাদ প্রকাশ।",
 "সিরাতে মুস্তাকিমের উপর অটল থেকে আল্লাহর সন্তুষ্টি অর্জন করা ও জান্নাত লাভ করা।",
 "নিঃস্ব, অসহায় ও দুর্গতদের সেবা করা।",
 "তরুণ ও ছাত্র সমাজকে যোগ্য ও তাকওয়াশীল দাঈ-ইলাল্লাহ হিসেবে গঠন করা।",
 "ইসলামী শিক্ষা ও সংস্কৃতির নীতি প্রণয়ন ও বাস্তবায়নে প্রচেষ্টা অব্যাহত রাখা।",
]

def seed(table, rows, cols):
    n = q(f"SELECT COUNT(*) c FROM {table}")[0]["c"]
    if n:
        print(table, "already", n, "- skip seed"); return
    for i, r in enumerate(rows, 1):
        q(f"INSERT INTO {table}({','.join(cols)}) VALUES({','.join('?'*len(cols))})", list(r) + [i])
    print(table, "seeded", len(rows))

seed("services", SERVICES, ["icon","title","description","link","serial"])
seed("activities", ACTIVITIES, ["icon","title","description","link","serial"])
seed("goals", [(g,) for g in GOALS], ["title","serial"])

SETTINGS = {
 "address": "কামদেবপুর বাজার, বিরল, দিনাজপুর-৫২১০",
 "mobile": "০১৭৪৪-৯৭৬০৭৭",
 "mobile2": "০১৯৪৪-৯৭৬০৭৭",
 "media_phone": "০১৭৩০-৯০৫৯২৮",
 "slogan": "অহিভিত্তিক জীবন ও সমাজ গড়ার লক্ষ্যে",
 "youth_library": "কামদেবপুর যুব কল্যাণ সংঘ ও পাঠাগার",
 "appeal_title": "দেশবাসীর প্রতি আমাদের আহ্বান",
 "appeal_1": "সত্য প্রকাশে ও প্রতিষ্ঠায় সর্বদা অবিচল থাকুন।",
 "appeal_2": "তরুণ প্রজন্ম এগিয়ে চল মহা সত্যের সন্ধানে, এ জাতি তোমার অপেক্ষায়।",
 "appeal_3": "এসো হে যুবক! কুরআন ও সহীহ হাদীছের পথে হৃদয়ে জ্বালো অহি-র আলো যদি চাও জান্নাতে যেতে।",
}
for k, v in SETTINGS.items():
    q("INSERT OR REPLACE INTO settings(key,value) VALUES(?,?)", [k, v])
for t in ["services","activities","goals","projects","news","publications","gallery","committee","admins"]:
    print(t, q(f"SELECT COUNT(*) c FROM {t}")[0]["c"])
print("settings keys", q("SELECT COUNT(*) c FROM settings")[0]["c"])
