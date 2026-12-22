# DHIFB: project card descriptions halved (~134-140 chars, equal) -> D1 projects.description
import sys, json
sys.path.insert(0, "/home/hatch/workspace/dhifb-project/scripts")
from cf import call, ACCOUNT
DB = "8055d213-8226-4413-94da-8b8c51e7b4bc"
DESC = {
"winter-clothing-2026": "আসুন, শীতার্তদের পাশে দাঁড়াই। গরীব ও অসহায় পরিবারের মাঝে কম্বল ও শীতের পোশাক বিতরণে আপনার সহযোগিতা প্রয়োজন, সামান্য অনুদানই বড় স্বস্তি।",
"free-book-distribution": "কুরআন ও মৌলিক দ্বীনি শিক্ষার বই বিনামূল্যে মানুষের হাতে পৌঁছে দেওয়ার উদ্যোগ। বই ছাপা ও বিতরণে সহযোগিতা করে দাওয়াহকে আরও ছড়িয়ে দিন।",
"tinoti-shikkha": "কুরআন ও সহীহ হাদীসের আলোকে লেখা বইটি ছাপিয়ে বিনামূল্যে বিতরণে সহযোগিতা প্রয়োজন। সহজ ভাষায় মৌলিক দ্বীনি শিক্ষা পৌঁছে দেওয়াই এর উদ্দেশ্য।",
"quiz-competition": "শিক্ষার্থীদের দ্বীনি জ্ঞান অর্জনে উৎসাহিত করতে কুইজ প্রতিযোগিতা ও পুরস্কার প্রদান। এটি পড়াশোনায় আগ্রহ বাড়ায় ও মেধাবীদের অনুপ্রাণিত করে।",
"islamic-conference": "কামদেবপুরে ফাউন্ডেশনের সহযোগিতায় কুরআন ও সহীহ হাদীসের আলোকে জীবন গড়ার সম্মেলন। অহিভিত্তিক জীবন ও সমাজ গড়ার বার্তা পৌঁছে দেওয়াই লক্ষ্য।",
"education-plan": "কামদেবপুরে বাংলা, ইংরেজি ও আরবি শিক্ষার সমন্বয়ে আধুনিক মাদ্রাসা/স্কুল গড়ার স্বপ্ন। দ্বীনি ও আধুনিক শিক্ষায় দক্ষ প্রজন্ম গড়াই এই পরিকল্পনা।",
"office-equipment": "দাওয়াহ, প্রকাশনা ও মিডিয়া কাজের জন্য স্থায়ী অফিস, কম্পিউটার ও ক্যামেরা প্রয়োজন। এসব হলে বই, ভিডিও ও অনলাইন কার্যক্রম সুন্দরভাবে চলবে।",
}
for slug, desc in DESC.items():
    s, d = call("POST", f"/client/v4/accounts/{ACCOUNT}/d1/database/{DB}/query",
                {"sql": "UPDATE projects SET description=? WHERE slug=?", "params": [desc, slug]})
    print(slug, len(desc), s, d.get("success"))
    if not d.get("success"):
        print(json.dumps(d)[:500]); raise SystemExit(1)
