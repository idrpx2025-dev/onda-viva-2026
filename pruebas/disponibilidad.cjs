const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(require('node:path').join(__dirname,'../app.html'),'utf8');
for(const side of ['desktop','mobile']){
 const inner=source.match(new RegExp('<textarea\\b[^>]*id="ov-source-'+side+'"[^>]*>([\\s\\S]*?)</textarea>'))[1].replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
 const scripts=[...inner.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
 const ctx=vm.createContext({console,crypto:globalThis.crypto});
 vm.runInContext(scripts[0]+'\n'+scripts.find(x=>x.includes('const CoreAnswer ='))+'\nthis.R=Radio;this.C=CoreAnswer;',ctx);
 const R=ctx.R,C=ctx.C,day=R.hoy(),mon=R.sumarDias(day,-((new Date(day+'T12:00:00Z').getUTCDay()+6)%7));
 const d={...R.vacia(),personas:[{id:'a',nombre:'Ana Ruiz',activo:true},{id:'b',nombre:'Beto Diaz',activo:true},{id:'c',nombre:'Carla Sol',activo:true},{id:'d',nombre:'Diego Paz',activo:true},{id:'e',nombre:'Elena Mar',activo:false}],programas:[{id:'p',nombre:'Radio Uno',activo:true}],relevos:[{id:'r',fecha:day,inicio:'10:00',fin:'11:00',titular:'a',relevo:'b',estado:'Cubierto',programa:'p'},...Array.from({length:3},(_,i)=>({id:'x'+i,fecha:R.sumarDias(mon,i),inicio:'12:00',fin:'13:00',titular:'a',relevo:'d',estado:'Cubierto',programa:'p'}))]};
 const original=JSON.stringify(d), domain=scripts.find(x=>x.includes('function domain(text,d)')).match(/function domain\(text,d\)\{[^\n]+\}/)[0];
 vm.runInContext(domain+'\nthis.domain=domain;',ctx);
 assert(ctx.domain('que eprosan esta libre hoy?',d));
 for(const q of ['quien est alibre hoy','quien est a libre hoy','que eprosan esta libre hoy?','quien esta alibre hoy','quien esta disponible hoy','quien esta livre hoy']){assert(ctx.domain(q,d),q);assert.match(C.answer(d,q).text,/Disponibilidad según la bitácora/,q);assert.match(C.answer(d,q).text,/Carla Sol/,q);}
 const ans=C.answer(d,'que eprosan esta libre hoy?').text;
 assert.match(ans,/Carla Sol \(0\/3/);assert.match(ans,/Con registros en la franja.*Ana Ruiz/);assert.match(ans,/Beto Diaz/);assert(!ans.includes('Elena Mar'));assert.match(ans,/Confirma la disponibilidad real/);
 const slot=C.answer(d,'quienes estan libres hoy de 08:00 a 09:00').text;assert.match(slot,/Sin cupo semanal \(1\): Diego Paz/);assert.match(slot,/Ana Ruiz \(0\/3/);assert.match(slot,/Beto Diaz \(1\/3/);
 assert.match(C.answer(d,'quienes estan libres hoy de 14:00 a 13:00').text,/franja válida/);
 assert.match(C.answer({...d,personas:[],relevos:[]},'quienes estan libres hoy').text,/No hay personas activas/);
 assert.equal(JSON.stringify(d),original);
 console.log('PASS '+side+': typo, routing, actual records, inactive people, time window, weekly limit, invalid time, empty data, read-only');
}
