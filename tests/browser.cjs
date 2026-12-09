'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try {
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const base=process.env.TEST_URL||'http://127.0.0.1:8000/';
 await page.goto(base);
 const click=async(a,scope=page)=>{await scope.locator('button[data-act="'+a+'"]').first().click()};
 const close=async()=>{if(await page.locator('#dialog').evaluate(d=>d.open))await click('close',page.locator('#dialog'))};
 const read=async(id)=>{await click('go:evidence');await click('filter:all');await click('evidence:'+id);await close()};
 const ask=async(person,q)=>{await click('go:suspects');await click('suspect:'+person);await click('ask:'+person+':'+q,page.locator('#dialog'));await close()};
 const checkLayout=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'horizontal overflow');
 const plans=[
 {id:'last-dinner',first:['e1','e2','e3','e4'],questions:[['ines','i1'],['miguel','m1'],['clara','c1']],next:['e8','e9','e10','e11'],confront:['miguel','m2'],final:['e12','e13','e14'],answers:['miguel','fraud','bronze'],proofs:['e10','e12','e13']},
 {id:'room-309',first:['e1','e2','e3'],questions:[['sofia','s1'],['andre','a1'],['beatriz','b1']],next:['e5','e6','e7'],confront:['sofia','s2'],final:['e8','e9','e10'],answers:['sofia','cover','meeting'],proofs:['e8','e9','e10']},
 {id:'last-seen-online',first:['e1','e2','e3'],questions:[['luis','l1'],['mara','m1'],['tomas','t1']],next:['e6','e8','e9'],confront:['luis','l2'],final:['e10','e11','e12'],answers:['luis','money','false'],proofs:['e6','e11','e12']}
 ];
 for(const p of plans){
  await click('start:'+p.id);
  if(p.id==='last-seen-online'){await page.locator('#dialog img.portrait-photo').evaluate(img=>img.decode());assert(await page.locator('#dialog img.portrait-photo').evaluate(img=>img.naturalWidth>0));}
  await click('brief',page.locator('#dialog'));await checkLayout();
  await click('go:suspects');
  const expected=p.id==='last-dinner'?5:4;
  assert.equal(await page.locator('#main img.portrait-photo').count(),expected);
  for(const img of await page.locator('#main img.portrait-photo').all())assert(await img.evaluate(async el=>{await el.decode();return el.naturalWidth>0}));
  if(expected){await click('suspect:'+p.questions[0][0]);await click('photo:'+p.questions[0][0],page.locator('#dialog'));assert(await page.locator('.photo-view img').evaluate(async el=>{await el.decode();return el.naturalWidth>0}));await close();}
  await checkLayout();
  for(const img of await page.locator('#main img.room-photo').all())assert(await img.evaluate(async el=>{await el.decode();return el.naturalWidth>0}));
  await click('go:accuse');assert.equal(await page.locator('#accusation').count(),0);
  for(const id of p.first)await read(id);
  for(const q of p.questions)await ask(...q);
  if(p.id==='last-seen-online'){
   await click('go:evidence');await click('evidence:e5');await page.locator('[name=code]').fill('00000000');await page.locator('#puzzleform button[type=submit]').click();assert((await page.locator('#dialog').innerText()).includes('Código incorreto'));
   for(const n of '17042024')await click('key:'+n,page.locator('#dialog'));assert.equal(await page.locator('[name=code]').inputValue(),'17042024');await page.locator('#puzzleform button[type=submit]').click();assert((await page.locator('#dialog').innerText()).includes('ARQUIVO DESBLOQUEADO'));await close();
  }
  for(const id of p.next)await read(id);
  await ask(...p.confront);
  for(const id of p.final)await read(id);
  const arcs=p.id==='last-dinner'?[['ines','family',['e16','e5'],'e17'],['teresa','staff',['e18','e11'],'e19']]:p.id==='room-309'?[['andre','credit',['e11','e4'],'e12'],['nuno','keys',['e13','e7'],'e14']]:[['mara','portfolio',['e13','e7'],'e14'],['diana','schedule',['e15','e9'],'e16']];
  for(const [person,arc,sources,follow] of arcs){
   for(const id of sources)await read(id);
   await click('go:suspects');await click('suspect:'+person);
   const q='cross-'+arc,modal=page.locator('#dialog');
   await click('cross-open:'+person+':'+q,modal);
   await click('cross-pick:'+person+':'+q+'|e1',modal);
   await click('cross-pick:'+person+':'+q+'|'+sources[0],modal);
   await click('cross-check:'+person+':'+q,modal);
   assert((await modal.innerText()).includes('As fontes ainda não sustentam'));
   await click('cross-pick:'+person+':'+q+'|e1',modal);
   await click('cross-pick:'+person+':'+q+'|'+sources[1],modal);
   await click('cross-check:'+person+':'+q,modal);
   await click('evidence:'+follow,modal);await close();
  }
  await click('go:case');await click('go:leads',page.locator('#main'));
  assert.equal(await page.locator('.lead-card').filter({hasText:'ESCLARECIDA'}).count(),2);await checkLayout();
  if(p.id==='room-309')await read('e4');
  await click('go:case');await click('go:lab',page.locator('#main'));
  const exercises=p.id==='last-dinner'?[['fragments',[2,3,0,1]],['patterns',[1]]]:p.id==='room-309'?[['sequence',[1,3,2,0]]]:[['sequence',[1,2,0]]];
  for(const [id,order] of exercises){await click('lab-open:'+id,page.locator('#main'));for(const n of order)await click('lab-pick:'+id+':'+n,page.locator('#dialog'));await click('lab-check:'+id,page.locator('#dialog'));assert.equal(await page.locator('#dialog .lab-success').count(),1);await close();}
  await click('go:case');await click('go:compare',page.locator('#main'));await click('compare-pick:'+p.first[0]);await click('compare-pick:'+p.first[1]);assert.equal(await page.locator('.compare-grid article').count(),2);await checkLayout();
  await click('go:notes');await page.locator('#notes').fill('Browser regression note');
  await click('go:case');await click('go:map');await checkLayout();
  await click('go:accuse');
  for(const [i,name] of ['suspect','motive','method'].entries())await page.locator('select[name='+name+']').selectOption(p.answers[i]);
  for(const id of p.proofs)await page.locator('input[name=proof][value='+id+']').check();
  await page.locator('#accusation button[type=submit]').click();await click('close',page.locator('#dialog'));assert.equal(await page.locator('#accusation').count(),1);
  await page.locator('#accusation button[type=submit]').click();await click('confirmaccuse',page.locator('#dialog'));assert((await page.locator('#main').innerText()).includes('100/100'));
  await checkLayout();await click('home');console.log('PASS mobile browser: '+p.id);
 }
 const advanced=[
 {id:'buried-truth',code:'18092006',person:'artur',q:'b-cross',sources:['e10','e12'],initial:[['vasco','vasco-1'],['irene','irene-1'],['artur','artur-1']],answers:['celso','contract','false'],proofs:['e14','e15','e16'],lab:[1,3,2,0]},
 {id:'behind-the-mask',code:'26102026',person:'alice',q:'m-cross',sources:['e9','e10'],initial:[['matilde','matilde-1'],['henrique','henrique-1'],['alice','alice-1']],answers:['bernardo','commission','swap'],proofs:['e13','e14','e15'],lab:[2,3,0,1]}];
 for(const p of advanced){
  await click('start:'+p.id);await click('brief',page.locator('#dialog'));await checkLayout();
  for(const id of ['e1','e2','e3','e4','e5'])await read(id);
  for(const q of p.initial)await ask(...q);
  await click('go:evidence');await click('filter:all');await click('evidence:e7');const modal=page.locator('#dialog');
  await modal.locator('[name=code]').fill('00000000');await modal.locator('#puzzleform button[type=submit]').click();assert((await modal.innerText()).includes('Código incorreto'));
  for(const n of p.code)await click('key:'+n,modal);
  await modal.locator('#puzzleform button[type=submit]').click();assert((await modal.innerText()).includes('ARQUIVO DESBLOQUEADO'));await close();
  for(const id of ['e8','e9','e10','e11','e12'])await read(id);
  await click('go:suspects');await click('suspect:'+p.person);await click('cross-open:'+p.person+':'+p.q,modal);
  await click('cross-pick:'+p.person+':'+p.q+'|e1',modal);await click('cross-pick:'+p.person+':'+p.q+'|'+p.sources[0],modal);await click('cross-check:'+p.person+':'+p.q,modal);assert((await modal.innerText()).includes('As fontes ainda não sustentam'));
  await click('cross-pick:'+p.person+':'+p.q+'|e1',modal);await click('cross-pick:'+p.person+':'+p.q+'|'+p.sources[1],modal);await click('cross-check:'+p.person+':'+p.q,modal);await close();
  for(const id of ['e13','e14','e15','e16'])await read(id);
  await click('go:case');await click('go:lab',page.locator('#main'));await click('lab-open:sequence',page.locator('#main'));for(const n of p.lab)await click('lab-pick:sequence:'+n,modal);await click('lab-check:sequence',modal);assert.equal(await modal.locator('.lab-success').count(),1);await close();
  await click('go:accuse');for(const [i,name] of ['suspect','motive','method'].entries())await page.locator('select[name='+name+']').selectOption(p.answers[i]);
  for(const id of p.proofs)await page.locator('input[name=proof][value='+id+']').check();
  await page.locator('#accusation button[type=submit]').click();await click('confirmaccuse',modal);assert((await page.locator('#main').innerText()).includes('100/100'));await checkLayout();await click('home');console.log('PASS mobile browser: '+p.id);
 }
 await click('go:career',page.locator('#main'));assert((await page.locator('#main').innerText()).includes('650 XP'));assert.equal(await page.locator('.award.earned').count(),7);await click('home');
 await page.reload();await click('start:last-dinner');assert((await page.locator('#main').innerText()).includes('100/100'));await click('home');
 await page.evaluate(()=>navigator.serviceWorker.ready);await page.reload();await context.setOffline(true);await page.reload();assert((await page.locator('#main').innerText()).includes('Room 309'));await context.setOffline(false);console.log('PASS offline reload');
 assert.deepEqual(errors,[]);console.log('PASS no page errors');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
