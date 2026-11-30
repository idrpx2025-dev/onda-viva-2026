from playwright.sync_api import sync_playwright
from pathlib import Path
import html,re,json,os,shutil
P=Path(__file__).resolve().parent.parent if Path(__file__).parent.name=='pruebas' else Path('/mnt/data/Onda_Viva_Evolution_Web')
s=(P/'app.html').read_text()
# The sandbox blocks HTTP and file navigations. In this test only, substitute shared storage.
shim='''<script>Object.defineProperty(window,'localStorage',{configurable:true,get:()=>parent.testStorage});</script>'''
for side in ['desktop','mobile']:
 m=re.search(r'(<textarea\b[^>]*id="ov-source-'+side+r'"[^>]*>)([\s\S]*?)(</textarea>)',s)
 t=html.unescape(m[2]);t=t.replace('<head>','<head>'+shim,1);s=s[:m.start(2)]+html.escape(t,quote=False)+s[m.end(2):]
s=s.replace('<head>','''<head><script>const testMap=new Map();window.testStorage={getItem:k=>testMap.has(k)?testMap.get(k):null,setItem:(k,v)=>{testMap.set(k,String(v));},removeItem:k=>testMap.delete(k),clear:()=>testMap.clear()};Object.defineProperty(window,'localStorage',{configurable:true,get:()=>testStorage});</script>''',1)
# Mock only the external WebLLM API; test the real factory, UI and rules.
mock='''<script>window.mockRequests=[];window.mockFailure=false;window.mockAdapter=true;window.EvolutionAI=window.EvolutionWebFactory({secure:()=>true,getAdapter:async()=>window.mockAdapter?{features:new Set(['shader-f16'])}:null,loadRuntime:async()=>{if(window.mockFailure)throw Error('Descarga no disponible');return {prebuiltAppConfig:{model_list:[{model_id:'Qwen2.5-0.5B-Instruct-q4f16_1-MLC'},{model_id:'Qwen2.5-1.5B-Instruct-q4f16_1-MLC'}]},CreateMLCEngine:async(id,options)=>{options.initProgressCallback({progress:0.25,text:'Simulación de descarga'});await new Promise(r=>setTimeout(r,150));options.initProgressCallback({progress:1,text:'Simulación lista'});return {interruptGenerate(){},chat:{completions:{create:async req=>{window.mockRequests.push(req);return {choices:[{message:{content:/interpreta la intención/i.test(req.messages[0].content)?'Elige un relevo':'La respuesta de prueba es 4.'}}]}}}}}}}}});</script>'''
s=s.replace('<script id="ov-unified-loader">',mock+'<script id="ov-unified-loader">',1)
results=[]
def passed(name):results.append(name);print('PASS',name,flush=True)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 c=b.new_context(viewport={'width':1366,'height':900},reduced_motion='reduce');pg=c.new_page();pg.set_default_timeout(4000);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
 pg.set_content(s,wait_until='domcontentloaded',timeout=15000);pg.wait_for_timeout(550)
 f=pg.frame_locator('#ov-desktop');frame=pg.frames[1];print('frame',frame.url,'errors',errors,flush=True)
 print('intro',[(x.get('id'),x.get('text')) for x in frame.evaluate('Array.from(document.querySelectorAll("button")).slice(0,18).map(b=>({id:b.id,text:b.textContent.trim().slice(0,70)}))')],flush=True)
 # Reduced-motion still shows intro; explicitly use its skip button if visible.
 skip=f.get_by_role('button',name=re.compile('Saltar',re.I));
 if skip.count() and skip.first.is_visible():skip.first.click();pg.wait_for_timeout(350)
 # Prepare legitimate test fixture using the original Radio module, not a fake business implementation.
 frame.evaluate('''() => { const d=Radio.ejemplos(Radio.hoy()); localStorage.setItem(Radio.CLAVE,JSON.stringify(d)); window.dispatchEvent(new StorageEvent('storage',{key:Radio.CLAVE})); }''')
 pg.wait_for_timeout(250)
 f.locator('[data-ai-open]').click();f.locator('#ai-core').wait_for(state='visible');passed('Desktop assistant opens')
 assert pg.evaluate('EvolutionAI.status().state')=='idle';passed('No automatic model download')
 def ask(loc,text):
  loc.locator('#ai-input').fill(text);loc.locator('#ai-send').click();loc.locator('#ai-send').wait_for(state='visible');pg.wait_for_function('''()=>[...document.querySelectorAll('iframe')].filter(x=>!x.hidden).every(f=>!f.contentDocument?.querySelector('#ai-send')?.disabled)''',timeout=5000)
 def last(loc):return loc.locator('.ai-message.assistant .ai-text').last.inner_text()
 ask(f,'¿Qué relevos están pendientes?');assert 'pendientes' in last(f);assert f.locator('.ai-choices button').count()>=1;passed('Rules work before model activation')
 before=pg.evaluate('JSON.parse(testStorage.getItem("ondaviva.bitacora.v1")).relevos.filter(r=>r.estado==="Cubierto").length')
 f.locator('.ai-choices button').first.click();pg.wait_for_timeout(300);assert f.locator('.ai-proposal').count()>=1;assert pg.evaluate('JSON.parse(testStorage.getItem("ondaviva.bitacora.v1")).relevos.filter(r=>r.estado==="Cubierto").length')==before;passed('Proposal does not modify data')
 f.locator('.ai-proposal .ai-confirm').last.click();pg.wait_for_timeout(500);assert pg.evaluate('JSON.parse(testStorage.getItem("ondaviva.bitacora.v1")).relevos.filter(r=>r.estado==="Cubierto").length')==before+1;passed('Explicit authorization changes real rule state')
 ask(f,'¿Qué relevos están pendientes?');f.locator('.ai-choices button').last.click();pg.wait_for_timeout(250);f.locator('.ai-proposal').last.get_by_role('button',name='Cancelar').click();assert pg.evaluate('JSON.parse(testStorage.getItem("ondaviva.bitacora.v1")).relevos.filter(r=>r.estado==="Cubierto").length')==before+1;passed('Cancel preserves data')
 # Negative GPU and download tests run through the same UI and factory.
 f.locator('#ai-model-controls summary').click();pg.evaluate('window.mockAdapter=false');f.locator('#ai-activate').click();pg.wait_for_timeout(300);assert pg.evaluate('EvolutionAI.status().state')=='unsupported';passed('Unsupported WebGPU fallback')
 pg.evaluate('window.mockAdapter=true;window.mockFailure=true');f.locator('#ai-activate').click();pg.wait_for_timeout(300);assert pg.evaluate('EvolutionAI.status().state')=='error';passed('Download failure fallback')
 pg.evaluate('window.mockFailure=false');f.locator('#ai-activate').click();pg.wait_for_timeout(650);assert pg.evaluate('EvolutionAI.status().ready');passed('Model load API and progress (mock)')
 ask(f,'¿Cuánto es 2 más 2?');assert 'respuesta de prueba es 4' in last(f);assert pg.evaluate('mockRequests.length')==1;passed('Generative bridge routes free question (mock response)')
 f.locator('#ai-menu').click();assert f.locator('#ai-chat-list .ai-history-row').count()==1;f.locator('#ai-new-chat').click();assert f.locator('.ai-intro').is_visible();passed('New conversation and history')
 ask(f,'Hola, segunda conversación');f.locator('#ai-menu').click();f.locator('#ai-search').fill('relevos');assert f.locator('.ai-history-row').count()==1;f.locator('.ai-history-select').click();assert f.locator('.ai-message').count()>1;passed('Search and restore history')
 f.locator('#ai-close').click();pg.evaluate('OVUnified.activate("mobile")');pg.wait_for_timeout(500)
 mob=pg.frame_locator('#ov-mobile');mob.locator('[data-mobile-tab="core"]').click();mob.locator('#ai-core').wait_for(state='visible');assert mob.locator('.ai-message').count()>1;passed('Mobile button and shared conversation')
 pg.set_viewport_size({'width':390,'height':844});pg.wait_for_timeout(400);mob.locator('#ai-menu').click();assert mob.locator('#ai-chat-list .ai-history-row').count()>=2;passed('390px mobile history')
 assert not pg.locator('#ov-wow-launch').is_visible();passed('Jury launcher does not cover AI chat');pg.screenshot(path=str(P.parent/'Evolution_Web_Historial.png'));mob.locator('#ai-history-close').click();pg.screenshot(path=str(P.parent/'Evolution_Web_Chat_prueba_simulada.png'));mob.locator('#ai-close').click()
 pg.evaluate('OVWow.open()');pg.wait_for_timeout(200);assert pg.locator('body').evaluate("e=>e.className.includes('ov-wow')");passed('Jury mode preserved')
 # Use a fresh page to recheck the base interface; simulated storage, real UI and rules.
 pg.close();pg=c.new_page();pg.set_viewport_size({'width':1366,'height':900});pg.set_default_timeout(4000);pg.on('pageerror',lambda e:errors.append(str(e)))
 pg.set_content(s,wait_until='domcontentloaded',timeout=15000);pg.wait_for_timeout(500)
 f=pg.frame_locator('#ov-desktop');frame=pg.frames[1]
 skip=f.get_by_role('button',name=re.compile('Saltar',re.I))
 if skip.count() and skip.first.is_visible():skip.first.click();pg.wait_for_timeout(350)
 def route(name):
  frame.evaluate('(name)=>location.hash=name',name);pg.wait_for_timeout(180)
 def snapshot():return pg.evaluate('JSON.parse(testStorage.getItem("ondaviva.bitacora.v1"))')
 frame.evaluate('''() => {const d=Radio.ejemplos(Radio.hoy());localStorage.setItem(Radio.CLAVE,JSON.stringify(d));window.dispatchEvent(new StorageEvent('storage',{key:Radio.CLAVE}));}''');pg.wait_for_timeout(250)
 assert len(snapshot()['relevos'])==13
 assert f.locator('.alerta-fila').count()==2;passed('Original dashboard today/tomorrow alerts')
 route('bitacora');f.locator('[data-accion="nuevo"]').first.click();form=f.locator('#form-relevo');form.locator('[name="fecha"]').fill('2026-12-05');form.locator('[name="programa"]').select_option('g0');form.locator('[name="titular"]').select_option('p0');form.locator('[name="notas"]').fill('Prueba registro nuevo');form.locator('[name="inicio"]').fill('07:00');form.locator('[name="fin"]').fill('08:00');form.locator('[type="submit"]').click();pg.wait_for_timeout(350)
 created=next(r for r in snapshot()['relevos'] if r['notas']=='Prueba registro nuevo');assert len(snapshot()['relevos'])==14;passed('Original form creates new shift')
 frame.evaluate('(id)=>formularioRelevo(id)',created['id']);form.locator('[name="notas"]').fill('Prueba edición');form.locator('[type="submit"]').click();pg.wait_for_timeout(300);assert any(r['notas']=='Prueba edición' for r in snapshot()['relevos']);passed('Original form edits shift')
 frame.evaluate('(id)=>borrarRelevo(id)',created['id']);f.locator('#dialogo').get_by_role('button',name='Cancelar').click();assert len(snapshot()['relevos'])==14;frame.evaluate('(id)=>borrarRelevo(id)',created['id']);f.locator('#dialogo [data-accion="confirmar"]').click();pg.wait_for_timeout(300);assert len(snapshot()['relevos'])==13;passed('Original delete cancel and confirm')
 f.locator('[data-accion="filtros"]').click();f.locator('[data-filtro="persona"]').select_option('p0');pg.wait_for_timeout(150);assert 0<int(f.locator('.barra-listado').inner_text().split()[0])<13;f.locator('[data-filtro="persona"]').select_option('');f.locator('[data-filtro="programa"]').select_option('g0');pg.wait_for_timeout(150);assert 0<int(f.locator('.barra-listado').inner_text().split()[0])<13;f.locator('[data-filtro="programa"]').select_option('');f.locator('[data-filtro="estado"]').select_option('Pendiente');pg.wait_for_timeout(150);assert f.locator('.barra-listado').inner_text().startswith('2 de');f.locator('[data-filtro="estado"]').select_option('');f.locator('[data-filtro="desde"]').fill('2099-01-01');pg.wait_for_timeout(150);assert f.locator('.barra-listado').inner_text().startswith('0 de');f.locator('[data-accion="limpiar-filtros"]').click();f.locator('[data-filtro="q"]').fill('NO EXISTE XYZ');pg.wait_for_timeout(250);assert f.locator('.barra-listado').inner_text().startswith('0 de');f.locator('[data-accion="limpiar-filtros"]').click();passed('Original search and all filter groups')
 with pg.expect_download(timeout=5000) as dl:f.locator('[data-accion="csv"]').click()
 csv=Path(dl.value.path()).read_text(encoding='utf-8-sig');assert 'Observaciones' in csv and 'Ruta Alterna' in csv;passed('Original CSV file download')
 route('programas');f.locator('[data-accion="nuevo-catalogo"]').click();cat=f.locator('#form-catalogo');cat.locator('[name="nombre"]').fill('Programa de prueba');cat.locator('[name="inicio"]').fill('10:00');cat.locator('[name="fin"]').fill('11:00');cat.locator('[type="submit"]').click();pg.wait_for_timeout(300);pr=next(x for x in snapshot()['programas'] if x['nombre']=='Programa de prueba');frame.evaluate('(id)=>formularioCatalogo(id)',pr['id']);cat.locator('[name="nombre"]').fill('Programa editado');cat.locator('[type="submit"]').click();pg.wait_for_timeout(300);assert any(x['nombre']=='Programa editado' for x in snapshot()['programas']);frame.evaluate('(id)=>quitarCatalogo(id)',pr['id']);f.locator('#dialogo [data-accion="confirmar"]').click();pg.wait_for_timeout(300);assert len(snapshot()['programas'])==8;passed('Original program catalog create/edit/delete')
 route('personas');f.locator('[data-accion="nuevo-catalogo"]').click();cat.locator('[name="nombre"]').fill('Persona de prueba');cat.locator('[type="submit"]').click();pg.wait_for_timeout(300);pr=next(x for x in snapshot()['personas'] if x['nombre']=='Persona de prueba');frame.evaluate('(id)=>formularioCatalogo(id)',pr['id']);cat.locator('[name="nombre"]').fill('Persona editada');cat.locator('[type="submit"]').click();pg.wait_for_timeout(300);assert any(x['nombre']=='Persona editada' for x in snapshot()['personas']);frame.evaluate('(id)=>quitarCatalogo(id)',pr['id']);f.locator('#dialogo [data-accion="confirmar"]').click();pg.wait_for_timeout(300);assert len(snapshot()['personas'])==34;passed('Original person catalog create/edit/delete')
 route('reportes');assert f.locator('#mes-reporte').count()==1;frame.evaluate('window.print=()=>{window.printCalled=true}');f.locator('[data-accion="imprimir"]').click();pg.wait_for_timeout(250);assert frame.evaluate('window.printCalled===true');passed('Original monthly report and print invocation')
 pg.evaluate('OVUnified.activate("mobile")');pg.wait_for_timeout(300);assert pg.frames[-1].evaluate('db.relevos.length')==13;passed('Original cross-mode bitacora state (simulated storage)')

 print('ERRORS',errors,flush=True);assert not errors,errors
 b.close()
(P/'pruebas'/'resultados_interfaz.json').write_text(json.dumps({'passed':results,'total':len(results),'limitations':['Shared storage simulated','Model runtime simulated','No physical WebGPU','No real HTTPS navigation']},ensure_ascii=False,indent=2))
