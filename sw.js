/* Giữ vỏ app trong máy để mở được khi không có mạng. Không đụng tới thư. */
const BAN='thu-9341391261',VO=["./", "kho.js", "app.webmanifest", "bieu-tuong-192.png", "hinh/ban-nang.webp", "hinh/bang-dinh.webp", "hinh/bong-nang.webp", "hinh/con-trien.webp", "hinh/dau-buu-dien.webp", "hinh/giay-may-bay.webp", "hinh/giay-vo.webp", "hinh/tem-1.webp", "hinh/tem-2.webp", "hinh/tem-3.webp", "hinh/trien.webp"];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(BAN).then(c=>c.addAll(VO.map(u=>new Request(u,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('thu-')&&k!==BAN&&k!=='thu-phong')await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
 if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith((async()=>{const c=await caches.open('thu-phong'),h=await c.match(q.url);if(h)return h;const r=await fetch(q);if(r.ok)c.put(q.url,r.clone());return r})());return}
 if(u.origin!==location.origin)return;
 e.respondWith((async()=>{const c=await caches.open(BAN);if(q.mode==='navigate'){try{const r=await fetch(q);if(r.ok)return r}catch{}return(await c.match('./'))||Response.error()}return(await c.match(q,{ignoreSearch:true}))||fetch(q)})())});
