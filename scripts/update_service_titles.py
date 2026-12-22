# DHIFB: expanded service titles (49-52 chars, Design 2I) -> D1 services.title (admin editable)
import sys, json
sys.path.insert(0, "/home/hatch/workspace/dhifb-project/scripts")
from cf import call, ACCOUNT
DB = "8055d213-8226-4413-94da-8b8c51e7b4bc"
TITLES = {
1:"ইসলামিক প্রশ্নোত্তর সমাধান সেন্টার ও দিকনির্দেশনা",
2:"দারুল হাদীছ ফৎওয়া হটলাইন ও জরুরি মাসআলা সমাধান সেবা",
3:"দারুল হাদীছ মিডিয়া (DHIFB-মিডিয়া) ও দাওয়াহ প্রচার",
4:"Darul Hadeeth IFBD (Facebook) অফিসিয়াল দাওয়াহ পেজ",
5:"দারুল হাদীছ মিডিয়া (Youtube Channel) ভিডিও দাওয়াহ",
6:"Darul Hadeeth TV (Youtube Channel) ইসলামিক অনুষ্ঠান",
7:"দারুল হাদীছ লাইব্রেরী ও ইসলামিক বই পাঠের ব্যবস্থা",
8:"দারুল হাদীছ প্রচার বিভাগ ও সর্বত্র দাওয়াহ পৌঁছানো",
9:"দারুল হাদীছ প্রাইভেট ও কোচিং সেন্টার শিক্ষা সহায়তা",
10:"দারুল হাদীছ তথ্য ও গবেষণা বিভাগ ও সঠিক তথ্য সংগ্রহ",
11:"দারুল হাদীছ প্রকাশনা বিভাগ ও ইসলামিক বই প্রকাশের কাজ",
12:"দারুল হাদীছ সাহিত্য ও সাংস্কৃতিক বিভাগ ও প্রতিযোগিতা",
13:"দারুল হাদীছ কুইজ প্রতিযোগিতা বিভাগ ও পুরস্কার বিতরণ",
14:"ভবিষ্যৎ পরিকল্পনা - স্কুল, মাদ্রাসা ও মসজিদ নির্মাণ",
}
for i,t in TITLES.items():
    s,d=call("POST",f"/client/v4/accounts/{ACCOUNT}/d1/database/{DB}/query",{"sql":"UPDATE services SET title=? WHERE id=?","params":[t,i]})
    print(i,len(t),s,d.get("success"))
    if not d.get("success"): print(json.dumps(d)[:500]); raise SystemExit(1)
