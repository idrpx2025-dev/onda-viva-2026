const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
// Run: node pruebas/reglas.cjs (Node.js is optional; not needed by the website).
const path=require('node:path');
const app=fs.readFileSync(path.join(__dirname,'..','app.html'),'utf8');
function extract(side){
  const match=app.match(new RegExp('<textarea\\b[^>]*id="ov-source-'+side+'"[^>]*>([\\s\\S]*?)</textarea>'));
  if(!match)throw Error('No se encontro '+side);
  const inner=match[1].replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
  return inner.match(/<script\b[^>]*>([\s\S]*?)<\/script>/i)[1];
}
const source=extract('desktop');
assert.equal(source,extract('mobile'),'Las dos interfaces deben usar las mismas reglas.');
const ctx=vm.createContext({console,crypto:globalThis.crypto});
vm.runInContext(source+'\nthis.Radio=Radio;',ctx);
const R=ctx.Radio;let pass=0;function test(n,f){try{f();console.log('PASS '+n);pass++}catch(e){console.log('FAIL '+n+': '+e.message);process.exitCode=1}}
const db=()=>({...R.vacia(),personas:['a','b','c','d'].map(id=>({id,nombre:id,activo:true})),programas:['x','y','z'].map(id=>({id,nombre:id,activo:true,inicio:'10:00',fin:'11:00'}))});
const turn=(over={})=>({id:'r',fecha:'2026-11-30',programa:'x',inicio:'10:00',fin:'11:00',titular:'a',relevo:'b',estado:'Cubierto',motivo:'Otro',notas:'',...over});
test('required fields and invalid date',()=>{for(const k of ['fecha','programa','titular','estado'])assert(R.validarRelevo(db(),turn({[k]:''})));assert(R.validarRelevo(db(),turn({fecha:'2026-02-30'})))});
test('different titular/relevo, valid times, valid status',()=>{assert(R.validarRelevo(db(),turn({relevo:'a'})));assert(R.validarRelevo(db(),turn({fin:'10:00'})));assert(R.validarRelevo(db(),turn({fin:'09:00'})));assert(R.validarRelevo(db(),turn({relevo:''})));assert.equal(R.validarRelevo(db(),turn()),'')});
test('three per week; edit existing and next week permitted',()=>{const d=db();for(let i=0;i<3;i++)R.guardarRelevo(d,turn({id:'r'+i,fecha:R.sumarDias('2026-11-30',i)}));assert.throws(()=>R.guardarRelevo(d,turn({id:'r4',fecha:'2026-12-03'})),/tres/);R.guardarRelevo(d,turn({id:'r1',fecha:'2026-12-01',notas:'edit'}));R.guardarRelevo(d,turn({id:'r5',fecha:'2026-12-07'}));assert.equal(d.relevos.length,4)});
test('overlap blocked; adjacent permitted',()=>{const d=db();R.guardarRelevo(d,turn());assert.throws(()=>R.guardarRelevo(d,turn({id:'s',programa:'y',inicio:'10:30',fin:'11:30'})),/choque/);R.guardarRelevo(d,turn({id:'s',programa:'y',inicio:'11:00',fin:'12:00'}));assert.equal(d.relevos.length,2)});
test('candidates exclude titular, current and overlap',()=>{const d=db();R.guardarRelevo(d,turn());const c=R.candidatosRelevo(d,turn({id:'s',programa:'y',relevo:'',estado:'Pendiente'}));assert.deepEqual(Array.from(c,x=>x.id),['c','d'])});
test('descending order',()=>{assert.deepEqual(Array.from(R.ordenar([turn(),turn({id:'s',fecha:'2026-12-01'})]),r=>r.id),['s','r'])});
test('counts hours equity',()=>{const d=db();R.guardarRelevo(d,turn());const s=R.resumen(d.relevos,d.personas);assert.equal(s.minutos,60);assert.equal(s.personas.find(x=>x.id==='b').hechos,1);assert.equal(s.personas.find(x=>x.id==='a').recibidos,1);assert.equal(s.cubiertos,1)});
test('backup round-trip; rejects invalid reference',()=>{const d=db();R.guardarRelevo(d,turn());const c=R.comprobarCopia(JSON.parse(JSON.stringify(d)));assert.deepEqual(JSON.parse(JSON.stringify(c)),JSON.parse(JSON.stringify(d)));assert.throws(()=>R.comprobarCopia({...d,relevos:[turn({titular:'none'})]}))});
test('CSV data, formula safety, quoting',()=>{const d=db();R.guardarRelevo(d,turn({notas:'=1+1; "hola"'}));const csv=R.csv(d,d.relevos);assert(csv.startsWith('\uFEFF'));assert(csv.includes('Observaciones'));assert(csv.includes("'=1+1; \"\"hola\"\""))});
test('catalog duplicate names and invalid hours rejected',()=>{const d=db();assert.throws(()=>R.validarCatalogo(d.personas,{id:'e',nombre:' A ',activo:true},false));assert.throws(()=>R.validarCatalogo(d.programas,{id:'w',nombre:'nuevo',inicio:'12:00',fin:'11:00'},true))});
test('sample valid 34 people 8 programs 13 shifts',()=>{const d=R.ejemplos('2026-11-29');assert.equal(d.personas.length,34);assert.equal(d.programas.length,8);assert.equal(d.relevos.length,13);R.comprobarCopia(d)});
test('empty data clears all collections',()=>{const d=R.vacia();assert.equal(d.personas.length+d.programas.length+d.relevos.length,0)});
console.log('PASSED '+pass+'/12');
