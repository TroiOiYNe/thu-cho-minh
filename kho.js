/* Kho cất thư ngay trong máy (IndexedDB). Không có máy chủ nào nhận thư hay ảnh. */
{
/* iPhone hay tự ngắt kết nối kho khi app nằm nền: hỏng thì mở lại kết nối rồi làm lại */
let cx=null;const mo=()=>cx??=new Promise((r,j)=>{const q=indexedDB.open('thu-cho-minh',1);q.onupgradeneeded=()=>{q.result.createObjectStore('thu');q.result.createObjectStore('anh')};q.onsuccess=()=>{const d=q.result;d.onclose=()=>{cx=null};d.onversionchange=()=>{d.close();cx=null};r(d)};q.onerror=()=>{cx=null;j(q.error)}});
const benBi=f=>async(...a)=>{for(let k=0;;k++)try{return await f(...a)}catch(e){if(k>2||/Quota|DataClone/.test(e?.name))throw e;const c=cx;cx=null;c?.then(d=>d.close()).catch(()=>{});await new Promise(r=>setTimeout(r,150*(k+1)))}};
const lam=benBi(async(b,m,f)=>{const d=await mo();return new Promise((r,j)=>{const t=d.transaction(b,m),q=f(t.objectStore(b));t.oncomplete=()=>r(q?.result);t.onerror=t.onabort=()=>j(t.error||q?.error)})});
const het=benBi(async b=>{const d=await mo();return new Promise((r,j)=>{const R=[],t=d.transaction(b),q=t.objectStore(b).openCursor();q.onsuccess=()=>{const c=q.result;if(c){R.push([c.key,c.value]);c.continue()}else r(R)};q.onerror=()=>j(q.error);t.onabort=()=>j(t.error)})});
/* ảnh cất dạng ArrayBuffer: Safari cũ hay làm hỏng Blob trong IndexedDB */
const U=window.anhTrongMay={};const url=(id,v)=>U[id]=URL.createObjectURL(new Blob([v.du],{type:v.loai}));
const san=het('anh').then(L=>L.forEach(([i,v])=>url(i,v)));san.catch(()=>{});
let nghe;const bao=async()=>{if(!nghe)return;try{await san;const L=await het('thu');nghe[0]({metadata:{fromCache:false},docs:L.map(([id,d])=>({id,exists:true,data:()=>d}))})}catch(e){nghe[1]?.(e)}};
const kenh='BroadcastChannel'in window?new BroadcastChannel('thu-cho-minh'):null;if(kenh)kenh.onmessage=async()=>{for(const[i,v]of await het('anh'))if(!U[i])url(i,v);bao()};
const doi=()=>{kenh?.postMessage(1);return bao()};
const db={doc:p=>{const i=p.split('/')[1];return{set:async d=>{await lam('thu','readwrite',s=>s.put(JSON.parse(JSON.stringify(d)),i));navigator.storage?.persist?.().catch(()=>{});doi()},delete:async()=>{await lam('thu','readwrite',s=>s.delete(i));doi()}}},collection:()=>({onSnapshot:(f,l)=>{nghe=[f,l];bao();return()=>{nghe=null}}})};
const assets={upload:async b=>{const id='a'+Array.from(crypto.getRandomValues(new Uint8Array(12)),x=>x.toString(16).padStart(2,'0')).join(''),v={du:await b.arrayBuffer(),loai:b.type};try{await lam('anh','readwrite',s=>s.put(v,id))}catch(e){throw e?.name==='QuotaExceededError'?{code:'quota_or_state'}:e}url(id,v);return{id}},delete:async i=>{await lam('anh','readwrite',s=>s.delete(i));if(U[i]){URL.revokeObjectURL(U[i]);delete U[i]}return{deleted:true}}};
/* lưu tệp: hộp nhỏ có nút bấm, vì iPhone chỉ cho lưu ngay trong lúc bấm */
const luu=({filename,data})=>new Promise(r=>{const f=new File([data],filename,{type:data.type||'application/octet-stream'}),u=URL.createObjectURL(f),D=document.createElement('dialog');D.className='luu';
 if(f.type.startsWith('image/')){const i=new Image;i.src=u;i.alt='';D.append(i)}const h=document.createElement('div'),a=document.createElement('button'),b=document.createElement('button');a.textContent='Lưu vào máy';a.className='chinh';b.textContent='Đóng';h.append(b,a);D.append(h);document.body.append(D);
 const tai=()=>{const l=document.createElement('a');l.href=u;l.download=filename;l.click()};
 a.onclick=async()=>{if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]})}catch(e){if(e.name==='AbortError')return;tai()}}else tai();D.close()};b.onclick=()=>D.close();D.onclose=()=>{D.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);r({status:'saved'})};D.showModal()});
window.claude={use:async n=>{if(n==='db'||n==='assets')await benBi(mo)();return{db,assets,downloads:{save:luu}}[n]||null}};
/* sao lưu cả hộp thư thành một tệp, và mở lại tệp đó trên máy khác */
const b64=b=>{const v=new Uint8Array(b);let s='';for(let i=0;i<v.length;i+=32768)s+=String.fromCharCode(...v.subarray(i,i+32768));return btoa(s)};
window.saoLuu=async()=>{const thu=await het('thu'),anh=(await het('anh')).map(([i,v])=>[i,{loai:v.loai,du:b64(v.du)}]),d=new Date;await luu({filename:`Hop thu ${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}.json`,data:new Blob([JSON.stringify({loai:'thu-cho-minh',ban:1,thu,anh})],{type:'application/json'})})};
window.moSaoLuu=async f=>{const o=JSON.parse(await f.text());if(o?.loai!=='thu-cho-minh'||!Array.isArray(o.thu)||!Array.isArray(o.anh))throw 0;
 const A=o.anh.filter(([i,v])=>/^a[0-9a-z]+$/.test(i)&&/^image\/(jpeg|png|webp)$/.test(v?.loai)).map(([i,v])=>[i,{loai:v.loai,du:Uint8Array.from(atob(v.du),c=>c.charCodeAt(0)).buffer}]),T=o.thu.filter(([i,t])=>/^[a-z0-9]+$/.test(i)&&t&&typeof t==='object');
 const cu=new Map(await het('thu'));for(const[i,v]of A){await lam('anh','readwrite',s=>s.put(v,i));if(!U[i])url(i,v)}let n=0;
 for(const[i,t]of T)if(!cu.has(i)||(cu.get(i).sua||0)<(t.sua||0)){await lam('thu','readwrite',s=>s.put(t,i));n++}await doi();return n};
}
