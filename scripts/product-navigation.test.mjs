import test from 'node:test';
import assert from 'node:assert/strict';
import {groupProductsByIndustry,industryIndexOf,swipeDirection} from '../src/lib/productNavigation.js';
import {productIndustries} from '../src/data/productIndustries.js';
import {products} from '../src/data/portfolio.js';
import {readFileSync} from 'node:fs';

test('the industry scroller is the only product navigator, with the preview below it',()=>{
  const source=readFileSync(new URL('../src/components/Portfolio.jsx',import.meta.url),'utf8');
  assert.doesNotMatch(source,/ProjectList/);
  assert.ok(source.indexOf('<IndustryScroller')<source.indexOf('data-product-preview'),'preview sits below the scroller');
  assert.match(source,/usePreviewSwipe\(step\)/);
  const app=readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8');
  assert.doesNotMatch(app,/LogoBar|ProductCarousel/);
});

test('products group by industry in selector order, keeping unassigned products',()=>{
  const groups=groupProductsByIndustry(products,productIndustries);
  assert.deepEqual(groups.map(group=>group.name),['Legal','Academics','Enterprise','Media']);
  assert.deepEqual(groups[0].products.map(product=>product.slug),['lawyerboss','nyayalegal','nyayabox']);
  assert.equal(industryIndexOf(groups,'datamind'),2);
  const extra=groupProductsByIndustry([...products,{slug:'new-thing',name:'New'}],productIndustries);
  assert.equal(extra.at(-1).name,'More');
  assert.deepEqual(extra.at(-1).products.map(product=>product.slug),['new-thing']);
});

test('edited recordings use matching dimensions and rebased chapter timings',()=>{
  const lawyer=products.find(p=>p.slug==='lawyerboss').demo;
  assert.match(lawyer.video,/lawyerboss-trimmed\.mp4$/);
  assert.deepEqual(lawyer.stops.map(stop=>stop.t),[4,26,48]);
  for(const [slug,ratio] of [['instantconfig',1008/720],['datamind',1044/720],['vimarsha',720/1566],['lawyerboss',1206/2622]]){
    assert.equal(products.find(p=>p.slug===slug).demo.aspectRatio,ratio);
  }
  const screen=readFileSync(new URL('../src/components/portfolio/PhoneSimulator.jsx',import.meta.url),'utf8');
  assert.match(screen,/object-contain/);
  assert.doesNotMatch(screen,/object-cover/);
});

test('industry blocks contain the requested products exactly once',()=>{
  assert.deepEqual(productIndustries.map(group=>[group.name,group.slugs]),[
    ['Legal',['lawyerboss','nyayalegal','nyayabox']],
    ['Academics',['khoj-learning','vimarsha','quantumexp']],
    ['Enterprise',['instantconfig','vr-real-estate-tour','customsiq','datamind']],
    ['Media',['satya-social','newstime','tabletennis']],
  ]);
  const slugs=productIndustries.flatMap(group=>group.slugs);
  assert.equal(new Set(slugs).size,products.length);
  assert.deepEqual([...slugs].sort(),products.map(p=>p.slug).sort());
  assert.equal(new Set(productIndustries.map(group=>group.color)).size,4);
});

test('horizontal swipes navigate, without treating scrolls or taps as swipes',()=>{
  const start={x:200,y:200};
  assert.equal(swipeDirection(start,{x:100,y:210}),1);
  assert.equal(swipeDirection(start,{x:300,y:210}),-1);
  for(const end of [{x:205,y:204},{x:180,y:80},{x:260,y:260}]) assert.equal(swipeDirection(start,end),0);
  assert.equal(swipeDirection(null,start),0);
});
test('NyayaBox sits in the Legal industry beside NyayaLegal',()=>{
  const groups=groupProductsByIndustry(products,productIndustries);
  const box=products.find(p=>p.slug==='nyayabox');
  assert.equal(groups[industryIndexOf(groups,'nyayabox')].name,'Legal');
  assert.equal(box.name,'NyayaBox');
  assert.match(box.description,/local-first deployment of NyayaLegal/);
  assert.equal(box.hasRecording,false);
  assert.equal(box.frontendUrl,undefined);
  const legal=products.find(p=>p.slug==='nyayalegal');
  assert.equal(legal.name,'NyayaLegal');
  assert.equal(legal.frontendUrl,'https://yukti.kartar.ai/');
  assert.equal(legal.demo.video,'/media/demos/nyayalegal.mp4');
});
