import fs from "node:fs";
import { randomUUID } from "node:crypto";
const files = fs
  .readdirSync("dist", { recursive: true })
  .filter((f) => fs.statSync("dist/" + f).isFile());
fs.writeFileSync(
  "dist/sw.js",
  `
const prefix='english:'+self.registration.scope+':',name=prefix+'${randomUUID()}'
const urls=${JSON.stringify(["./", ...files])}
self.oninstall=e=>e.waitUntil(caches.open(name).then(async c=>{
try{
 for(let i=0;i<urls.length;i+=24)await c.addAll(urls.slice(i,i+24).map(url=>new Request(url,{cache:"reload"})))
}catch(error){await caches.delete(name);throw error}
}).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil((async()=>{
for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==name)await caches.delete(k)
await clients.claim()
})())
self.onfetch=e=>{
if(e.request.method==='GET')e.respondWith(caches.open(name).then(async c=>(await c.match(e.request,{ignoreSearch:true,ignoreVary:true}))||fetch(e.request)))
}
`,
);
