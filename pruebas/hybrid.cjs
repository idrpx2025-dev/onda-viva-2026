const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const source=fs.readFileSync(require('path').join(__dirname,'../app.html'),'utf8').match(/<script id="evolution-web-engine">([\s\S]*?)<\/script>/)[1];
const window={};const ctx={window,location:{origin:'https://idrpx2025-dev.github.io'},navigator:{onLine:true},AbortController,DOMException,setTimeout,clearTimeout,console};vm.runInNewContext(source.split('const frames=[document.getElementById')[0].replace(/\(\(\)=>\{\s*$/, ''),ctx);
let sent=[],ready=false,fail=false,localCalls=0;
const local={status:()=>({ready,state:ready?'ready':'idle',message:'local'}),activate:async()=>{ready=true},chat:async()=>{localCalls++;return {mode:'chat',answer:'Local OK'}}};
const api=window.EvolutionHybridFactory(local,{enabled:true,request:async(url,opts)=>{sent.push(JSON.parse(opts.body));return {ok:!fail,status:fail?429:200,json:async()=>({response:'Cloud OK',engine:'Evolution Cloud'})}}});
(async()=>{
const q={question:'Hola',history:[{role:'user',content:'private history'}],context:{personas:['private name']},domain:false};
assert.equal((await api.chat(q)).answer,'Cloud OK');assert.equal(api.status().cloudState,'online');console.log('PASS cloud without local activation');
assert.equal(sent[0].message,'Hola');assert.equal(sent[0].history.length,0);assert.equal(sent[0].context,undefined);console.log('PASS no automatic history or domain data transmission');
assert.match((await api.chat({question:'quiten te creo'})).answer,/Sofía Lozano/);assert.equal(sent.length,1);console.log('PASS deterministic identity');
await api.activate();await assert.rejects(api.chat({...q,domain:true}));assert.equal(sent.length,1);assert.equal(localCalls,0);console.log('PASS domain stays in rules, no local model');
fail=true;assert.match((await api.chat(q)).answer,/no está disponible/);assert.equal(api.status().cloudState,'offline');console.log('PASS rate-limit fallback without model');
await api.chat(q);assert.equal(sent.length,2);console.log('PASS cooldown avoids repeated remote calls');
ready=false;assert.match((await api.chat(q)).answer,/no está disponible/);console.log('PASS usable fallback without model');
const abort=new AbortController();abort.abort();await assert.rejects(api.chat(q,abort.signal),{name:'AbortError'});console.log('PASS cancellation');
const off=window.EvolutionHybridFactory(local,{enabled:false,request:async()=>{throw Error('must not call')}});assert.equal(off.cloudEnabled,false);assert.match((await off.chat(q)).answer,/no está disponible/);console.log('PASS non-approved origin uses local only');
})().catch(e=>{console.error(e);process.exitCode=1});
