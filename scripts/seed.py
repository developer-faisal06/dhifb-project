import sys,json; sys.path.insert(0,"/home/hatch/workspace/dhifb-project/scripts")
from cf import call,ACCOUNT
DB="8055d213-8226-4413-94da-8b8c51e7b4bc"
def q(sql,params=None):
 s,d=call("POST",f"/client/v4/accounts/{ACCOUNT}/d1/database/{DB}/query",{"sql":sql,"params":params or []})
 if not d.get("success"): print("FAIL",sql[:80],s,json.dumps(d)[:600]); raise SystemExit(1)
 return d
stmts=[
"CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY,value TEXT)",
"CREATE TABLE IF NOT EXISTS admins(id INTEGER PRIMARY KEY AUTOINCREMENT,username TEXT UNIQUE,password_hash TEXT,salt TEXT,created_at TEXT DEFAULT CURRENT_TIMESTAMP)",
"CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,admin_id INTEGER,expires_at INTEGER)",
"CREATE TABLE IF NOT EXISTS news(id INTEGER PRIMARY KEY AUTOINCREMENT,title TEXT,slug TEXT UNIQUE,category TEXT,image TEXT,summary TEXT,content TEXT,date TEXT,status TEXT DEFAULT 'published')",
"CREATE TABLE IF NOT EXISTS projects(id INTEGER PRIMARY KEY AUTOINCREMENT,title TEXT,slug TEXT UNIQUE,image TEXT,description TEXT,goal_amount INTEGER,collected_amount INTEGER,goal_label TEXT,status TEXT,serial INTEGER)",
"CREATE TABLE IF NOT EXISTS publications(id INTEGER PRIMARY KEY AUTOINCREMENT,title TEXT,slug TEXT UNIQUE,author TEXT,cover TEXT,pages TEXT,price TEXT,description TEXT,status TEXT)",
"CREATE TABLE IF NOT EXISTS gallery(id INTEGER PRIMARY KEY AUTOINCREMENT,title TEXT,album TEXT,image TEXT,description TEXT)",
"CREATE TABLE IF NOT EXISTS committee(id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT,designation TEXT,photo TEXT,phone TEXT,duty TEXT,serial INTEGER)",
"CREATE TABLE IF NOT EXISTS donations(id INTEGER PRIMARY KEY AUTOINCREMENT,donor_name TEXT,phone TEXT,amount INTEGER,method TEXT,reference TEXT,project TEXT,date TEXT DEFAULT CURRENT_TIMESTAMP,status TEXT DEFAULT 'pending')",
"CREATE TABLE IF NOT EXISTS messages(id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT,phone TEXT,subject TEXT,message TEXT,date TEXT DEFAULT CURRENT_TIMESTAMP,status TEXT DEFAULT 'new')",
"CREATE TABLE IF NOT EXISTS volunteers(id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT,phone TEXT,address TEXT,interest TEXT,message TEXT,date TEXT DEFAULT CURRENT_TIMESTAMP,status TEXT DEFAULT 'new')",
]
for s in stmts: q(s)
print("tables ok")
# seed only if empty
def count(t): return q(f"SELECT COUNT(*) c FROM {t}")["result"][0]["results"][0]["c"]
settings={"site_name":"দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ","site_name_en":"Darul Hadeeth Islamic Foundation Bangladesh","slogan":"অহিভিত্তিক জীবন ও সমাজ গড়ার লক্ষ্যে","address":"কামদেবপুর (বানুপাড়া), বিরল, দিনাজপুর","mobile":"01744-976077","bkash":"01730-590728","rocket":"01748-304274+1","nagad":"01744-976077 [ডেমো]","email":"info@darulhadeethbd.com [ডেমো]","office_time":"শনিবার–বৃহস্পতিবার, সকাল ৯টা – বিকাল ৫টা [ডেমো]","founded":"২০২২ [ডেমো]","registration":"DINAJPUR-0000/2022 [ডেমো — আসল নম্বর বসাতে হবে]","bank":"ইসলামী ব্যাংক বাংলাদেশ, বিরল শাখা [ডেমো] — অ্যাকাউন্ট: 2050-XXXX-XXXX-XXXX [ডেমো]","facebook":"https://www.facebook.com/dhifb","instagram":"https://www.instagram.com/darulhadeethtv","logo":"/img/logo.webp","hero_title":"অহিভিত্তিক জীবন ও সমাজ গড়ার লক্ষ্যে","director_name":"এম ওমর ফারুক","director_title":"প্রতিষ্ঠাতা ও পরিচালক","director_message":"আমাদের লক্ষ্য শুধু একটি প্রতিষ্ঠান গড়া নয়; আমাদের লক্ষ্য কুরআন ও সহীহ হাদীসের আলোকে মানুষের জীবন ও সমাজকে গড়ে তোলা।","footer_about":"অহিভিত্তিক জীবন ও সমাজ গড়ার লক্ষ্যে শিক্ষা, গবেষণা, দাওয়াহ, প্রকাশনা ও মানবিক সেবায় নিয়োজিত।","stat_books":"৫,০০০+ [ডেমো]","stat_people":"২,৫০০+ [ডেমো]","stat_winter":"৫০০+ [ডেমো]","stat_students":"১,০০০+ [ডেমো]","stat_volunteers":"২৫ [ডেমো]","stat_followers":"১০,০০০+ [ডেমো]"}
for k,v in settings.items(): q("INSERT OR IGNORE INTO settings(key,value) VALUES(?,?)",[k,v])
if count("projects")==0:
 P=[("শীতবস্ত্র বিতরণ কর্মসূচি-২০২৬","winter-clothing-2026","আসুন! শীতার্তদের পাশে দাঁড়াই। গরীব ও অসহায় মানুষের মাঝে কম্বল ও শীতের পোশাক বিতরণে আপনার সহযোগিতা প্রয়োজন।",250000,75000,"৫০০টি শীতবস্ত্র [ডেমো]","চলমান",1),
 ("বিনামূল্যে কুরআন ও বই বিতরণ","free-book-distribution","কুরআন ও মৌলিক দ্বীনি শিক্ষার বই বিনামূল্যে মানুষের হাতে পৌঁছে দেওয়ার উদ্যোগ। “এক নজরে ছহীহ সালাত শিক্ষা” বইয়ের ব্যাপক চাহিদা দেখা গেছে।",300000,120000,"১০,০০০ কপি বই [ডেমো]","চলমান",2),
 ("“তিনটি শিক্ষা” বই প্রকাশ","tinoti-shikkha","পবিত্র কুরআন ও সহীহ হাদীসের আলোকে লেখা বইটি ছাপিয়ে বিনামূল্যে বিতরণের জন্য সহযোগিতা প্রয়োজন।",80000,20000,"২,০০০ কপি [ডেমো]","সহযোগিতা প্রয়োজন",3),
 ("দারুল হাদীছ কুইজ প্রতিযোগিতা","quiz-competition","শিক্ষার্থীদের দ্বীনি জ্ঞান অর্জনে উৎসাহিত করতে কুইজ প্রতিযোগিতা ও পুরস্কার প্রদান। ২০২৫-এ নবম শ্রেণিতে প্রথম হন মোসাম্মৎ সিদরাতুল মুনতাহা মিম।",50000,15000,"শিক্ষার্থী অংশগ্রহণ [ডেমো]","বার্ষিক",4),
 ("ইসলামী মহাসম্মেলন","islamic-conference","কামদেবপুর বড় আহলে হাদীস জামে মসজিদের আয়োজনে, ফাউন্ডেশনের সহযোগিতায় কুরআন ও সহীহ হাদীসের আলোকে জীবন গড়ার সম্মেলন।",100000,60000,"বার্ষিক সম্মেলন","সম্পন্ন/বার্ষিক",5),
 ("শিক্ষা প্রতিষ্ঠান গড়ার পরিকল্পনা","education-plan","কামদেবপুরে বাংলা, ইংরেজি ও আরবি শিক্ষার সমন্বয়ে আধুনিক মাদ্রাসা/স্কুল — Darul Hadith Ideal School / Al-Fateh Academy গড়ার স্বপ্ন।",5000000,100000,"জমি ও অবকাঠামো [ডেমো]","পরিকল্পনাধীন",6),
 ("অফিস, কম্পিউটার ও ক্যামেরা","office-equipment","দাওয়াহ, প্রকাশনা ও মিডিয়া কাজের জন্য স্থায়ী অফিস, একটি কম্পিউটার ও একটি ক্যামেরা প্রয়োজন।",150000,30000,"অফিস ও সরঞ্জাম [ডেমো]","সহযোগিতা প্রয়োজন",7)]
 for t,sl,d,g,c,gl,st,se in P: q("INSERT INTO projects(title,slug,image,description,goal_amount,collected_amount,goal_label,status,serial) VALUES(?,?,?,?,?,?,?,?,?)",[t,sl,"",d,g,c,gl,st,se])
if count("news")==0:
 N=[("শীতবস্ত্র বিতরণ কর্মসূচি-২০২৬: আসুন শীতার্তদের পাশে দাঁড়াই","winter-2026","মানবিক সেবা","গরীব ও অসহায় মানুষের মাঝে শীতবস্ত্র বিতরণের উদ্যোগ।","দারুল হাদীছ ইসলামিক ফাউন্ডেশন বাংলাদেশ কামদেবপুর, বিরল, দিনাজপুরে শীতবস্ত্র বিতরণ কর্মসূচি-২০২৬ শুরু করেছে। “আসুন! শীতার্তদের পাশে দাঁড়াই” স্লোগানে কম্বল ও শীতের পোশাক বিতরণের উদ্যোগ নেওয়া হয়েছে। পরিচালক এম ওমর ফারুক বলেন, শীতের কষ্টে থাকা মানুষের পাশে দাঁড়ানো আমাদের মানবিক ও দ্বীনি দায়িত্ব।","2026-12-07"),
 ("বিনামূল্যে বই বিতরণ: “এক নজরে ছহীহ সালাত শিক্ষা” বইয়ের ব্যাপক চাহিদা","free-book","বই বিতরণ","বিনামূল্যে কুরআন ও সালাত শিক্ষার বই বিতরণ।","ফাউন্ডেশনের উদ্যোগে বিনামূল্যে কুরআন ও “এক নজরে ছহীহ সালাত শিক্ষা” বই বিতরণ করা হয়েছে। বইটি বিনামূল্যে বিতরণের জন্য প্রকাশ হয়েছিল এবং আরও প্রচুর চাহিদা রয়েছে, আলহামদুলিল্লাহ।","2026-10-25"),
 ("“তিনটি শিক্ষা” বই ছাপিয়ে বিনামূল্যে বিতরণে সহযোগিতা প্রয়োজন","tinoti-book","প্রকাশনা","দারুল হাদীছ প্রকাশনীর নতুন বই প্রকাশে দাতাদের সহযোগিতা চাওয়া হয়েছে।","পবিত্র কুরআন ও সহীহ হাদীসের আলোকে রচিত “তিনটি শিক্ষা” বইটি ছাপিয়ে বিনামূল্যে বিতরণের পরিকল্পনা রয়েছে। আর্থিক সীমাবদ্ধতার কারণে কোনো দাতা সাদাকায়ে জারিয়া হিসেবে অংশ নিতে পারেন।","2026-10-26"),
 ("আল-ফালাহ মাদ্রাসা কোচিং সেন্টারে নিয়মিত ক্লাসের ঘোষণা","al-falah-class","শিক্ষা","এম ওমর ফারুক নিয়মিত ক্লাস নেবেন কামদেবপুরে।","আলহামদুলিল্লাহ, কামদেবপুরের আল-ফালাহ মাদ্রাসা কোচিং সেন্টারে এম ওমর ফারুক নিয়মিত ক্লাস নেওয়ার ঘোষণা দেওয়া হয়েছে। তিনি কামিল মাস্টার্স (প্রথম শ্রেণি), হাদীস বিভাগ, ইসলামি আরবি বিশ্ববিদ্যালয়, ঢাকা এবং ফাউন্ডেশনের পরিচালক।","2026-12-05"),
 ("ইসলামী মহাসম্মেলন-২০২৬ কামদেবপুরে","mahasammelan-2026","সম্মেলন","প্রধান আলোচক শাইখ ড. ইমামুদ্দীন বিন আব্দুল বাসীর।","কামদেবপুর (বালুপাড়া) বড় আহলে হাদীস জামে মসজিদের আয়োজনে ও ফাউন্ডেশনের সহযোগিতায় ২৪ নভেম্বর ২০২৬ ইসলামী মহাসম্মেলন অনুষ্ঠিত হয়। বিষয় ছিল: আসুন! পবিত্র কুরআন ও সহীহ হাদীসের আলোকে জীবন গড়ি।","2026-11-24"),
 ("দারুল হাদীছ কুইজ প্রতিযোগিতা-২০২৫-এর পুরস্কার প্রদান","quiz-2025","কুইজ প্রতিযোগিতা","নবম শ্রেণিতে প্রথম মোসাম্মৎ সিদরাতুল মুনতাহা মিম।","কুইজ প্রতিযোগিতা-২০২৫-এ নবম শ্রেণিতে প্রথম স্থান অর্জন করেন অরবিট কোচিং সেন্টার, চাকেরহাটের মোসাম্মৎ সিদরাতুল মুনতাহা মিম। বিজয়ীকে বই/সনদ ও পুরস্কার প্রদান করা হয়।","2025-11-05"),
 ("কামদেবপুরে আধুনিক শিক্ষা প্রতিষ্ঠান গড়ার পরিকল্পনা","school-plan","শিক্ষা","বাংলা, ইংরেজি ও আরবি সমন্বয়ে মাদ্রাসা/স্কুল গড়ার স্বপ্ন।","কামদেবপুরের মাটিতে বাংলা, ইংরেজি ও আরবি শিক্ষার সমন্বয়ে একটি আধুনিক মাদ্রাসা/স্কুল প্রতিষ্ঠা আমাদের দীর্ঘদিনের স্বপ্ন। আপনাদের দোয়া, পরামর্শ ও সহযোগিতা কাম্য।","2026-10-22"),
 ("দাওয়াহ কাজের জন্য কম্পিউটার ও ক্যামেরা প্রয়োজন","computer-camera","ঘোষণা","দাওয়াহ ও মিডিয়া কাজের জন্য সহযোগিতার আবেদন।","ফাউন্ডেশনের দাওয়াহ কাজের জন্য জরুরিভাবে একটি কম্পিউটার ও একটি ক্যামেরা প্রয়োজন। আর্থিক সহযোগিতা পাঠানো যাবে বিকাশ 01730-590728 (পার্সোনাল) ও রকেট 01748-304274+1 (পার্সোনাল) নম্বরে।","2026-12-08")]
 for t,sl,c,su,co,da in N: q("INSERT INTO news(title,slug,category,image,summary,content,date) VALUES(?,?,?,?,?,?,?)",[t,sl,c,"",su,co,da])
if count("publications")==0:
 B=[("এক নজরে ছহীহ সালাত শিক্ষা","salat-shikkha","এম ওমর ফারুক [নিশ্চিত করতে হবে]","৩২ [ডেমো]","বিনামূল্যে বিতরণ","সহীহ পদ্ধতিতে সালাত আদায় শেখার জন্য সংক্ষিপ্ত ও সহজ ভাষায় রচিত বই। সাধারণ পাঠক, শিক্ষার্থী ও নতুন শিক্ষানবিশদের জন্য উপযোগী।","প্রকাশিত"),
 ("তিনটি শিক্ষা","tinoti-shikkha-book","দারুল হাদীছ প্রকাশনী","৬৪ [ডেমো]","বিনামূল্যে বিতরণের পরিকল্পনা","পবিত্র কুরআন ও সহীহ হাদীসের আলোকে মৌলিক শিক্ষামূলক বই। ছাপানোর জন্য সহযোগিতা প্রয়োজন।","সহযোগিতা প্রয়োজন"),
 ("বিশুদ্ধ আকীদা পরিচিতি [ডেমো]","aqeedah-demo","দারুল হাদীছ প্রকাশনী [ডেমো]","—","—","ডেমো বই — আসল তালিকা পেলে বদলে দেওয়া হবে।","আসন্ন [ডেমো]"),
 ("রমজান ও সিয়ামের মাসায়েল [ডেমো]","ramadan-demo","দারুল হাদীছ প্রকাশনী [ডেমো]","—","—","ডেমো বই — আসল তালিকা পেলে বদলে দেওয়া হবে।","আসন্ন [ডেমো]"),
 ("যাকাতের সহজ শিক্ষা [ডেমো]","zakat-demo","দারুল হাদীছ প্রকাশনী [ডেমো]","—","—","ডেমো বই — আসল তালিকা পেলে বদলে দেওয়া হবে।","আসন্ন [ডেমো]"),
 ("শিশুদের দ্বীনি শিক্ষা [ডেমো]","children-demo","দারুল হাদীছ প্রকাশনী [ডেমো]","—","—","ডেমো বই — আসল তালিকা পেলে বদলে দেওয়া হবে।","আসন্ন [ডেমো]"),
 ("দৈনন্দিন মাসনূন দোয়া [ডেমো]","dua-demo","দারুল হাদীছ প্রকাশনী [ডেমো]","—","—","ডেমো বই — আসল তালিকা পেলে বদলে দেওয়া হবে।","আসন্ন [ডেমো]"),
 ("যুবসমাজ ও চরিত্র গঠন [ডেমো]","youth-demo","দারুল হাদীছ প্রকাশনী [ডেমো]","—","—","ডেমো বই — আসল তালিকা পেলে বদলে দেওয়া হবে।","আসন্ন [ডেমো]")]
 for t,sl,a,p,pr,d,st in B: q("INSERT INTO publications(title,slug,author,cover,pages,price,description,status) VALUES(?,?,?,?,?,?,?,?)",[t,sl,a,"",p,pr,d,st])
if count("committee")==0:
 C=[("এম ওমর ফারুক","প্রতিষ্ঠাতা ও পরিচালক","01744-976077","সার্বিক পরিচালনা, শিক্ষা ও দাওয়াহ",1),
 ("[ডেমো নাম]","সভাপতি","","সভা পরিচালনা ও নীতিনির্ধারণ",2),("[ডেমো নাম]","সহ-সভাপতি","","সভাপতির অনুপস্থিতিতে দায়িত্ব",3),
 ("এম এমদাদুল হক্ব মিলন","সাংগঠনিক সম্পাদক","","সংগঠন ও কর্মসূচি সমন্বয়",4),
 ("[ডেমো নাম]","সাধারণ সম্পাদক","","প্রশাসন ও চিঠিপত্র",5),("[ডেমো নাম]","অর্থ সম্পাদক","","হিসাব ও অনুদান ব্যবস্থাপনা",6),
 ("[ডেমো নাম]","শিক্ষা সম্পাদক","","ক্লাস, কুইজ ও শিক্ষা প্রকল্প",7),("[ডেমো নাম]","প্রকাশনা সম্পাদক","","বই প্রকাশ ও বিতরণ",8),
 ("[ডেমো নাম]","প্রচার ও মিডিয়া সম্পাদক","","Facebook, ভিডিও ও পোস্টার",9),("[ডেমো নাম]","সমাজকল্যাণ সম্পাদক","","শীতবস্ত্র ও মানবিক সেবা",10),
 ("[ডেমো নাম]","কার্যকরী সদস্য","","কর্মসূচি বাস্তবায়ন",11)]
 for n,d,p,du,se in C: q("INSERT INTO committee(name,designation,photo,phone,duty,serial) VALUES(?,?,?,?,?,?)",[n,d,"",p,du,se])
if count("gallery")==0:
 G=[("বিনামূল্যে বই বিতরণ","বই বিতরণ","কুরআন ও সালাত শিক্ষার বই বিতরণ"),("শীতবস্ত্র বিতরণ","মানবিক সেবা","শীতার্তদের পাশে দাঁড়াই"),("ইসলামী মহাসম্মেলন","সম্মেলন","কামদেবপুর মহাসম্মেলন-২০২৬"),("কুইজ প্রতিযোগিতা ও পুরস্কার","শিক্ষা","বিজয়ীদের পুরস্কার প্রদান"),("ক্লাস ও শিক্ষা কার্যক্রম","শিক্ষা","আল-ফালাহ মাদ্রাসা কোচিং সেন্টার"),("প্রকাশনা ও বইয়ের প্রচ্ছদ","প্রকাশনা","দারুল হাদীছ প্রকাশনী"),("অফিস ও প্রতিষ্ঠান","প্রতিষ্ঠান","কামদেবপুর, বিরল, দিনাজপুর")]
 for t,a,d in G: q("INSERT INTO gallery(title,album,image,description) VALUES(?,?,?,?)",[t,a,"",d])
for t in ["settings","projects","news","publications","committee","gallery","messages","volunteers","donations"]: print(t,count(t))
