/* DHIFB Web Push service worker — notifications only, NO caching */
self.addEventListener('install',function(e){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
self.addEventListener('push',function(e){
  var d={};
  try{d=e.data?e.data.json():{}}catch(err){d={title:'দারুল হাদীছ ইসলামিক ফাউন্ডেশন',body:e.data?e.data.text():''}}
  /* TTL 48h: never show older than 2 days */
  if(d.ts&&Date.now()-d.ts>48*3600*1000)return;
  e.waitUntil((async function(){
    var wins=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    wins.forEach(function(w){try{w.postMessage({type:'dhifb-push',id:d.id||0})}catch(err){}});
    return self.registration.showNotification(d.title||'দারুল হাদীছ ইসলামিক ফাউন্ডেশন',{
    body:d.body||'',icon:'/img/logo-192.webp',badge:'/img/logo-192.webp',
    dir:'ltr',lang:'bn',tag:'dhifb-'+(d.id||Date.now()),
    data:{url:d.url||'/',id:d.id||0}
    });
  })());
});
self.addEventListener('notificationclick',function(e){
  e.notification.close();
  var url=(e.notification.data&&e.notification.data.url)||'/';
  var id=(e.notification.data&&e.notification.data.id)||0;
  e.waitUntil((async function(){
    try{
      var sub=await self.registration.pushManager.getSubscription();
      await fetch('/api/push/click',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({id:id,endpoint:sub?sub.endpoint:''})});
    }catch(err){}
    var wins=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    for(var i=0;i<wins.length;i++){if('focus' in wins[i]){wins[i].navigate(url);return wins[i].focus()}}
    return self.clients.openWindow(url);
  })());
});
