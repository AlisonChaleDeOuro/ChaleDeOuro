// Chalé de Ouro: guarda no aparelho a última versão boa do sistema, para abrir mesmo se o site estiver fora do ar.
// Não guarda dados das lojas. Sempre tenta a versão do site primeiro.
// Para desligar: troque este arquivo pelo sw-desligar.js (com o nome sw.js).
const CX='chale-1', PAG='pagina-boa';
const LIB=['https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js','https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js','https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js','https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js','https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js','https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js','https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js'];
const RAIZ=new URL('./',self.location).href, chave=RAIZ+PAG;
async function guardaPagina(r){ // só guarda se for mesmo o sistema inteiro (nunca uma página de erro)
  try{ const t=await r.text(); if(t.length<500000||!t.includes('Gestão Chalé de Ouro')||!t.trimEnd().endsWith('</html>')) return false; await (await caches.open(CX)).put(chave,new Response(t,{headers:{'Content-Type':'text/html; charset=utf-8'}})); return true; }catch(e){ return false; } }
self.addEventListener('install',e=>{ self.skipWaiting(); e.waitUntil((async()=>{ try{ const r=await fetch(RAIZ,{cache:'no-cache'}); if(r.ok) await guardaPagina(r); }catch(x){} const c=await caches.open(CX); await Promise.all(LIB.map(async u=>{ try{ const r=await fetch(u,{mode:'cors',credentials:'omit'}); if(r.ok) await c.put(u,r); }catch(x){} })); })()); });
self.addEventListener('activate',e=>e.waitUntil((async()=>{ for(const k of await caches.keys()) if(k.startsWith('chale-')&&k!==CX) await caches.delete(k); await self.clients.claim(); })()));
async function pagina(req){ const c=await caches.open(CX), g=await c.match(chave); const rede=fetch(req.url,{cache:'no-cache',credentials:'same-origin'}).then(r=>{ if(r.ok) guardaPagina(r.clone()); return r; });
  if(!g) return rede;
  try{ const r=await Promise.race([rede,new Promise((_,x)=>setTimeout(()=>x(new Error('demora')),8000))]); const n=+r.headers.get('content-length')||0; return (r.ok&&!(n&&n<100000))||r.type==='opaqueredirect'?r:g; }catch(e){ rede.catch(()=>{}); return g; } }
async function lib(req){ const c=await caches.open(CX), g=await c.match(req.url); if(g) return g; const r=await fetch(req); if(r.ok) c.put(req.url,r.clone()).catch(()=>{}); return r; }
self.addEventListener('fetch',e=>{ const q=e.request; if(q.method!=='GET') return; const u=new URL(q.url);
  if(q.mode==='navigate'&&u.origin===self.location.origin){ const p=u.href.split(/[?#]/)[0]; if(p===RAIZ||p===RAIZ+'index.html') e.respondWith(pagina(q)); return; }
  if(u.pathname.startsWith('/firebasejs/10.12.2/')||(u.hostname==='cdnjs.cloudflare.com'&&u.pathname.startsWith('/ajax/libs/'))) e.respondWith(lib(q)); });
