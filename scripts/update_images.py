import sys
sys.path.insert(0,"/home/hatch/workspace/dhifb-project/scripts")
from cf import call,ACCOUNT
DB="8055d213-8226-4413-94da-8b8c51e7b4bc"
def q(sql,params):
    s,d=call("POST",f"/client/v4/accounts/{ACCOUNT}/d1/database/{DB}/query",{"sql":sql,"params":params})
    print(sql[:60],params,s,d.get("success"))
    return d
proj={'winter-clothing-2026':'/img/winter-43.webp','free-book-distribution':'/img/tinoti-43.webp','tinoti-shikkha':'/img/tinoti-43.webp','quiz-competition':'/img/alfalah-43.webp','islamic-conference':'/img/conference-43.webp','education-plan':'/img/alfalah-43.webp','office-equipment':'/img/donate-office-43.webp'}
news={'winter-2026':'/img/winter-43.webp','free-book':'/img/tinoti-43.webp','tinoti-book':'/img/tinoti-43.webp','al-falah-class':'/img/alfalah-43.webp','mahasammelan-2026':'/img/conference-43.webp','quiz-2025':'/img/alfalah-43.webp','school-plan':'/img/alfalah-43.webp','computer-camera':'/img/donate-office-43.webp'}
books={'salat-shikkha':'/img/tinoti-cover-43.webp','tinoti-shikkha-book':'/img/tinoti-cover-43.webp'}
gal={'বিনামূল্যে বই বিতরণ':'/img/tinoti-43.webp','শীতবস্ত্র বিতরণ':'/img/winter-43.webp','ইসলামী মহাসম্মেলন':'/img/conference-43.webp','কুইজ প্রতিযোগিতা ও পুরস্কার':'/img/alfalah-43.webp','ক্লাস ও শিক্ষা কার্যক্রম':'/img/alfalah-43.webp','প্রকাশনা ও বইয়ের প্রচ্ছদ':'/img/tinoti-cover-43.webp','অফিস ও প্রতিষ্ঠান':'/img/donate-office-43.webp'}
for slug,img in proj.items(): q("UPDATE projects SET image=? WHERE slug=?",[img,slug])
for slug,img in news.items(): q("UPDATE news SET image=? WHERE slug=?",[img,slug])
for slug,img in books.items(): q("UPDATE publications SET cover=? WHERE slug=?",[img,slug])
for title,img in gal.items(): q("UPDATE gallery SET image=? WHERE title=?",[img,title])
q("UPDATE committee SET photo=? WHERE serial=1",['/img/director-photo-43.webp'])
q("INSERT OR REPLACE INTO settings(key,value) VALUES('logo','/img/logo.webp')",[])
print("done")
