var CACHE="yakso";
var URLK=new URL("yakso-rem.json",self.registration.scope).href;
self.addEventListener("install",function(){self.skipWaiting()});
self.addEventListener("activate",function(e){e.waitUntil(self.clients.claim())});
function pad(n){return ("0"+n).slice(-2)}
async function check(){
  var c=await caches.open(CACHE),r=await c.match(URLK);
  if(!r)return;
  var a=await r.json(),d=new Date();
  var td=d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
  var hm=pad(d.getHours())+":"+pad(d.getMinutes());
  a=a.filter(function(x){return x.date>=td});
  for(var i=0;i<a.length;i++){
    var x=a[i];if(x.date!==td)continue;
    var body=x.title+(x.time?" · "+x.time:"")+(x.place?" · "+x.place:"");
    if(!x.n1){x.n1=1;await self.registration.showNotification("📅 오늘은 약속 날이에요!",{body:body,tag:x.code+"-day"});if(x.time&&hm>x.time)x.n2=1}
    if(x.time&&!x.n2&&hm>=x.time){x.n2=1;await self.registration.showNotification("⏰ 약속 시간이에요!",{body:body,tag:x.code+"-time"})}
  }
  await c.put(URLK,new Response(JSON.stringify(a)));
}
self.addEventListener("periodicsync",function(e){if(e.tag==="yakso-check")e.waitUntil(check())});
self.addEventListener("notificationclick",function(e){
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:"window"}).then(function(l){return l.length?l[0].focus():self.clients.openWindow(self.registration.scope)}));
});
