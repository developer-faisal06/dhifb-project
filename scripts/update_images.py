import sys
sys.path.insert(0,"/home/hatch/workspace/dhifb-project/scripts")
from cf import call,ACCOUNT
DB="8055d213-8226-4413-94da-8b8c51e7b4bc"
def q(sql,params):
    s,d=call("POST",f"/client/v4/accounts/{ACCOUNT}/d1/database/{DB}/query",{"sql":sql,"params":params})
    print(sql[:60],params,s,d.get("success"))
    return d
proj={'winter-clothing-2026':'/img/winter.webp','free-book-distribution':'/img/tinoti.webp','tinoti-shikkha':'/img/tinoti.webp','quiz-competition':'/img/alfalah.webp','islamic-conference':'/img/conference.webp','education-plan':'/img/alfalah.webp','office-equipment':'/img/donate-office.webp'}
news={'winter-2026':'/img/winter.webp','free-book':'/img/tinoti.webp','tinoti-book':'/img/tinoti.webp','al-falah-class':'/img/alfalah.webp','mahasammelan-2026':'/img/conference.webp','quiz-2025':'/img/alfalah.webp','school-plan':'/img/alfalah.webp','computer-camera':'/img/donate-office.webp'}
books={'salat-shikkha':'/img/tinoti-cover.webp','tinoti-shikkha-book':'/img/tinoti-cover.webp'}
gal={'বিনামূল্যে বই বিতরণ':'/img/tinoti.webp','শীতবস্ত্র বিতরণ':'/img/winter.webp','ইসলামী মহাসম্মেলন':'/img/conference.webp','কুইজ প্রতিযোগিতা ও পুরস্কার':'/img/alfalah.webp','ক্লাস ও শিক্ষা কার্যক্রম':'/img/alfalah.webp','প্রকাশনা ও বইয়ের প্রচ্ছদ':'/img/tinoti-cover.webp','অফিস ও প্রতিষ্ঠান':'/img/donate-office.webp'}
for slug,img in proj.items(): q("UPDATE projects SET image=? WHERE slug=?",[img,slug])
for slug,img in news.items(): q("UPDATE news SET image=? WHERE slug=?",[img,slug])
for slug,img in books.items(): q("UPDATE publications SET cover=? WHERE slug=?",[img,slug])
for title,img in gal.items(): q("UPDATE gallery SET image=? WHERE title=?",[img,title])
q("UPDATE committee SET photo=? WHERE serial=1",['/img/director-photo.webp'])
q("INSERT OR REPLACE INTO settings(key,value) VALUES('logo','/img/logo.webp')",[])
print("done")
