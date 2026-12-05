'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const view=read('hero-preferences-view.js'),css=read('styles.css');
const data=JSON.parse(read('data/hero-preferences.json'));
const w={};vm.runInNewContext(read('hero-proof-of-bond.js'),{window:w});
const proofYes=new Set(w.DFCHHeroProofOfBond.yes),proofNo=new Set(w.DFCHHeroProofOfBond.no);
function node(tag,value,cls){return {tag,cls:cls||'',textContent:value||'',children:[],attrs:{},append(...nodes){this.children.push(...nodes)},setAttribute(k,v){this.attrs[k]=v}}}
const start=view.indexOf('  const acquisitionUI='),end=view.indexOf('  /* Public notes',start);
function build(lang){return new Function('node','lang','proofYes','proofNo',view.slice(start,end)+'\nreturn acquisitionInfo;')(node,lang,proofYes,proofNo)}
test('B2 keeps metadata and proof separate for all heroes and all four languages',()=>{
  assert.ok(start>=0&&end>start);
  for(const lang of ['zh_tw','ja','en','ko']){
    const acquire=build(lang);
    for(const hero of data.heroes){
      const {metadata,proof}=acquire(hero),info=hero.acquisition,pools=info?.pools||[];
      assert.equal(metadata.cls,'hero-acquisition');
      assert.equal(metadata.children.length,1+Number(Boolean(info?.version))+Number(Boolean(pools.length)));
      assert.equal(proof.cls,'hero-proof');
      assert.equal(proof.children.length,1);
      assert.equal(proof.children[0].cls,'hero-proof-row');
      assert.match(proof.children[0].children[1].cls,new RegExp(proofYes.has(hero.index)?'hero-proof-yes':proofNo.has(hero.index)?'hero-proof-no':'hero-proof-unknown'));
      assert.equal(metadata.children.filter(x=>x.cls==='hero-pool-row').length,Number(Boolean(pools.length)));
      if(pools.length>1){
        const details=metadata.children.at(-1).children[1].children[0];
        assert.equal(details.tag,'details');
        assert.equal(details.children[0].tag,'summary');
        assert.equal(details.children[1].children.length,pools.length);
      }
      if(info?.paidPack&&!info?.version&&!pools.length)assert.equal(metadata.children.length,1);
    }
  }
});
test('B2 is responsive and retains existing avatar and gift layout',()=>{
  assert.match(view,/header\.append\(trigger,identity,proof,metadata\)/);
  assert.match(view,/DFCHSixstarAbilityModal\?\.open/);
  assert.match(css,/grid-template-areas:"portrait identity proof" "metadata metadata metadata"/);
  assert.match(css,/@container\(max-width:400px\)/);
  assert.match(css,/grid-template-areas:"portrait identity" "portrait proof" "metadata metadata"/);
  assert.match(css,/\.hero-acquisition\{[\s\S]*?flex-wrap:wrap/);
  for(const page of ['heroes.html','index.html']){
    assert.match(read(page),/styles\.css\?v=2\.4\.14/);
    assert.match(read(page),/hero-preferences-view\.js\?v=2\.9\.8/);
  }
});
