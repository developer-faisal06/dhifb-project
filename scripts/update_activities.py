# DHIFB activities: equal-length descriptions -> D1 (admin editable)
import sys
sys.path.insert(0, "/home/hatch/workspace/dhifb-project/scripts")
from cf import call, ACCOUNT
DB = "8055d213-8226-4413-94da-8b8c51e7b4bc"
DESCS = [
"কুরআন ও সহীহ হাদীছের বিশুদ্ধ দাওয়াত সবার কাছে পৌঁছে আক্বীদা ও আমলের সঠিক শিক্ষা ছড়িয়ে দেওয়া।",
"শীতার্ত ও অসহায় মানুষের পাশে শীতবস্ত্র, খাদ্য ও সহযোগিতা নিয়ে মর্যাদার সঙ্গে মানবিক সেবা দেওয়া।",
"শিক্ষার্থীদের জন্য কুইজ, গ্রন্থপাঠ, কিরাত, বক্তৃতা ও সাংস্কৃতিক প্রতিযোগিতার আয়োজন করা হয়।",
"গুরুত্বপূর্ণ বিষয়ে লিফলেট, ব্যানার ও প্রচারপত্র প্রকাশ করে মানুষের কাছে দ্বীনের বার্তা পৌঁছানো।",
"গুরুত্বপূর্ণ বিষয়ে অভিজ্ঞ আলেমদের আলোচনা ও প্রশ্নোত্তরসহ সেমিনারের ব্যবস্থা গ্রহণ করা হয়।",
"প্রতিবছর আলোচনা, তিলাওয়াত, হামদ-নাত ও প্রশ্নোত্তরসহ ইসলামী মাহফিলের আয়োজন করা হয়ে থাকে।",
"মৌলিক বই প্রকাশ করে মাহফিল, মসজিদ ও পাঠাগারে গুরুত্বপূর্ণ বই বিনামূল্যে বিতরণ করা হয়ে থাকে।",
"বিজ্ঞ আলেমদের মাধ্যমে প্রতি মাসে আলোচনা, বয়ান ও হালাকায় নিয়মিত দাওয়াহ পরিচালনা করা হয়।",
"দৈনন্দিন মাসআলায় অভিজ্ঞ আলেমদের মাধ্যমে দলিলভিত্তিক প্রশ্নোত্তরের ব্যবস্থা করা হয়ে থাকে।",
]
for d in DESCS: print(len(d), d[:30])
sqls = []
for i, d in enumerate(DESCS, 1):
    esc = d.replace("'", "''")
    sqls.append(f"UPDATE activities SET description='{esc}' WHERE serial={i};")
s, r = call("POST", f"/client/v4/accounts/{ACCOUNT}/d1/database/{DB}/query", {"sql": " ".join(sqls)})
print("update", s, r.get("success"), r.get("errors"))
s, r = call("POST", f"/client/v4/accounts/{ACCOUNT}/d1/database/{DB}/query", {"sql": "SELECT serial,title,description FROM activities ORDER BY serial"})
rows = r["result"][0]["results"]
for row in rows: print(row["serial"], len(row["description"]), row["title"])
