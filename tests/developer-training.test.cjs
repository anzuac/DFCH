'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const ctx={window:{}};vm.runInNewContext(read('training/engine.js'),ctx);vm.runInNewContext(read('training/presets.js'),ctx);
const E=ctx.window.DFCHTrainingEngine,heroes=ctx.window.DFCHTrainingPresets;
test('31 distinct six-star templates with complete raw 11-status levels',()=>{
 assert.equal(heroes.length,31);
 assert.equal(new Set(heroes.map(x=>x.id)).size,31);
 assert.equal(new Set(heroes.map(x=>x.key)).size,31);
 for(const h of heroes){assert.equal(h.levels.length,11,h.key);assert.equal(typeof h.name,'string');assert.ok(h.levels.every(v=>Number.isFinite(v)&&v>=0&&v<=99.9));}
 assert.equal(heroes.find(x=>x.key==='freya').id,59);
 assert.equal(heroes.find(x=>x.key==='freya').levels[1],88);
});
test('Fruit channel grows separately from SP and preserves actual panel speed',()=>{
 assert.ok(Math.abs(E.totalLevel(60,60,23,'GOD')-64.139809)<.0001);
 assert.equal(E.show(2,E.valueFromLevel(2,E.totalLevel(60,60,23,'GOD'))),'0.611 km/s');
 assert.equal(E.RANKS[E.rankOf(E.totalLevel(60,60,23,'GOD'))],'A');
});
test('11/11 Freya GOD MAX costs reproduce the APK screenshot',()=>{
 const f=heroes.find(x=>x.key==='freya');
 const fruit=[100,100,23,100,83,100,100,100,61,3,0];
 const costs=[859,827,859,859,452,859,859,859,859,859,859];
 for(let i=0;i<11;i++)assert.equal(E.simulate(f.levels[i],f.levels[i],fruit[i],859,'MAX','GOD').cost,costs[i],E.NAMES[i]);
});
test('X1 X10 RANK MAX, affordability, and caps remain separate',()=>{
 assert.deepEqual(['X1','X10','RANK','MAX'].map(m=>E.simulate(88,88,100,859,m,'GOD').cost).join(','),'1,10,230,827');
 assert.equal(E.simulate(88,88,100,5,'RANK','GOD').affordable,false);
 assert.equal(E.simulate(88,88,100,859,'MAX','SSS').cost,226);
 assert.equal(E.simulate(95,95,83,859,'MAX','SSS').cost,49);
});
test('Developer root has exactly nine tabs, an isolated iframe, and resize mapping',()=>{
 const index=read('index.html');
 assert.equal((index.match(/class="tab(?: active)?"/g)||[]).length,9);
 assert.match(index,/data-tab="training">⑨ 英靈養成/);
 assert.match(index,/id="tab-training"/);
 assert.match(index,/id="trainingEmbeddedFrame"/);
 assert.match(index,/src="\.\/training\/index\.html\?v=1\.1\.0"/);
 assert.match(read('bond30-embed.js'),/'dfch-training-height':'trainingEmbeddedFrame'/);
 const page=read('training/index.html'),app=read('training/app.js');
 for(const value of ['preset','custom','X1','X10','MAX','RANK','availableSp','rankCap','statusList'])
  assert.ok(page.includes(value)||app.includes(value),value);
 assert.match(app,/const refund=r\.used\.reduce/);
 assert.match(app,/r\.points=Math\.min\(100000,r\.points\+refund\)/);
 for(const src of ['training/engine.js','training/presets.js','training/app.js'])
  assert.doesNotThrow(()=>new Function(read(src)));
});

test('Official-style progress uses one grade at a time with inherited previous color',()=>{
 const page=read('training/app.js'),css=read('training/style.css');
 assert.match(page,/const stageValue=skip\?0:clamp\(L-rank\*10,0,9\.9\)/);
 assert.match(page,/const percent=skip\?0:clamp\(stageValue\/10\*100,0,100\)/);
 assert.match(page,/ability-track tier-/);
 assert.match(page,/ability-fill tier-fill-/);
 assert.match(page,/aria-valuetext/);
 for(let i=0;i<12;i++)assert.ok(css.includes('.ability-track.tier-'+i+'{'),'missing tier '+i);
 assert.match(css,/\.ability-track\.tier-10,\.ability-track\.tier-11/);
 assert.match(css,/@keyframes dfch-rainbow-flow/);
 assert.match(css,/@keyframes dfch-gold-sparkle/);
 assert.match(css,/@media\(prefers-reduced-motion:reduce\)/);
 assert.ok(!page.includes('L/119.9*100'));
});

test('3.19.0 preset data matches all 31 official raw rows and eight collaboration IDs',()=>{
 const source=JSON.parse(read('docs/evidence/training-presets-319.json'));
 assert.equal(source.rowsValidated,76);
 assert.equal(source.heroes.length,31);
 for(const raw of source.heroes){
  const hero=heroes.find(h=>h.id===raw.id);
  assert.equal(hero.key,raw.key);
  assert.equal(JSON.stringify(hero.levels),JSON.stringify(raw.levels));
  assert.equal(JSON.stringify(hero.ignored),JSON.stringify(raw.levels.flatMap((v,i)=>v===0?[i]:[])));
 }
 const ids=[70,71,72,73,74,75,80,81];
 assert.equal(heroes.slice(23).map(h=>h.id).join(','),ids.join(','));
 for(const hero of heroes.slice(23)){
  assert.ok(fs.statSync(path.join(root,'assets/heroes',hero.key+'.webp')).size>0);
  for(let i=0;i<11;i++){
   if(hero.ignored.includes(i))continue;
   const initial=hero.levels[i];
   for(const cap of Object.keys(E.CAPS))for(const mode of ['X1','X10','MAX','RANK']){
    const r=E.simulate(initial,initial,10,1000,mode,cap);
    assert.ok(Number.isFinite(r.total)&&r.total<=Math.fround(E.CAPS[cap]));
    assert.ok(r.cost>=0&&Number.isFinite(r.cost));
   }
  }
 }
 const app=read('training/app.js');
 assert.match(app,/PRESETS\.length!==31/);
 assert.match(app,/optgroup label="迷宮飯聯動（8 位）"/);
 assert.match(app,/SKEY='dfch-developer-training-v1'/);
 assert.match(app,/recordKey=\(\)=>state\.source==='custom'\?'custom':'hero-'\+hero\(\)\.id/);
});
