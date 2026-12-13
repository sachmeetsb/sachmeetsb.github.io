import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {CAL_USERNAME,CAL_EVENT_SLUG,bookCall,buildBookingRequest,fetchAvailableDays,groupSlotsByDay,validateBookingDetails,SlotUnavailableError} from '../src/lib/booking.js';
import {products} from '../src/data/portfolio.js';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('booking form asks only for name, work email and a time, and books on this page',()=>{
  const form=read('src/components/ContactForm.jsx');
  assert.match(form,/htmlFor="booking-name"/);assert.match(form,/>Work email</);
  assert.equal((form.match(/<input /g)||[]).length,2);
  assert.doesNotMatch(form,/<textarea|<select|calendly|target="_blank"/i);
  assert.match(form,/Your call is booked\./);
});

test('public catalogue includes Khoj and TT Coach and excludes withdrawn projects',()=>{
  for(const slug of ['speko','rezt','artrenamer','wingmen','prodvton']) assert.ok(!products.some(p=>p.slug===slug));
  assert.equal(products.find(p=>p.slug==='khoj-learning')?.name,'Khoj Learning');
  const tt=products.find(p=>p.slug==='tabletennis');
  assert.equal(tt.name,'TT Coach');
  assert.equal(tt.stage,'In development');
  assert.equal(tt.frontendUrl,undefined);
  assert.equal(tt.demo.video,'/media/demos/tt-coach.mp4');
  assert.equal(products.length,13);
  assert.equal(products.filter(p=>p.hasRecording).length,11);
  assert.equal(products.find(p=>p.slug==='newstime').name,'Kartar Media');
});

test('every recorded demo has a real local video, poster and ordered chapter times',()=>{
  for(const p of products.filter(p=>p.hasRecording)){
    assert.ok(statSync(new URL('../public'+p.demo.video,import.meta.url)).size>10000,p.name);
    assert.ok(statSync(new URL('../public'+p.demo.poster,import.meta.url)).size>1000,p.name);
    let previous=0;
    for(const stop of p.demo.stops){ assert.ok(Number.isFinite(stop.t)&&stop.t>previous,p.name); previous=stop.t; }
  }
  for(const slug of ['khoj-learning','quantumexp','nyayalegal','newstime']){
    const p=products.find(p=>p.slug===slug);
    assert.equal(p.stage,'In development');
    assert.ok(p.frontendUrl?.startsWith('https://'));
    assert.ok(p.hasRecording);
  }
});

test('Vimarsha Open app uses the verified public web reader and preserves its recording',()=>{
  const vimarsha=products.find(p=>p.slug==='vimarsha');
  assert.equal(vimarsha.frontendUrl,'https://kartar-vimarsha.exe.xyz/');
  assert.equal(vimarsha.demo.video,'/media/demos/vimarsha.mp4');
  assert.equal(products.find(p=>p.slug==='satya-social').frontendUrl,'https://pds.kartar.ai/');
});

const jsonResponse=(status,body)=>({ok:status<300,status,json:async()=>body});

test('available slots are grouped by day in order, accepting both documented slot shapes',()=>{
  assert.deepEqual(groupSlotsByDay({'2026-12-05':['2026-12-05T10:00:00+05:30'],'2026-12-04':[{start:'2026-12-04T15:00:00+05:30'}],'2026-12-06':[]}),
    [{date:'2026-12-04',slots:['2026-12-04T15:00:00+05:30']},{date:'2026-12-05',slots:['2026-12-05T10:00:00+05:30']}]);
});

test('slots request names the public event type, the window and the visitor time zone',async()=>{
  let requested;
  const days=await fetchAvailableDays({timeZone:'Asia/Kolkata',now:new Date('2026-12-02T06:00:00Z'),fetchImpl:async(url,init)=>{requested={url:new URL(url),init};return jsonResponse(200,{status:'success',data:{'2026-12-04':[{start:'2026-12-04T15:00:00+05:30'}]}});}});
  assert.equal(requested.url.searchParams.get('username'),CAL_USERNAME);
  assert.equal(requested.url.searchParams.get('eventTypeSlug'),CAL_EVENT_SLUG);
  assert.equal(requested.url.searchParams.get('start'),'2026-12-02');
  assert.equal(requested.url.searchParams.get('timeZone'),'Asia/Kolkata');
  assert.equal(requested.init.headers['cal-api-version'],'2024-09-04');
  assert.equal(days.length,1);
  await assert.rejects(fetchAvailableDays({fetchImpl:async()=>jsonResponse(404,{status:'error',error:{message:'Event Type not found'}})}),/Event Type not found/);
});

test('booking sends trimmed attendee details in UTC with the product as metadata, and never an API key',async()=>{
  const request=buildBookingRequest({name:' Test & Review ',email:' t@example.com ',start:'2026-12-04T15:00:00+05:30',timeZone:'Asia/Kolkata',project:'DataMind'});
  assert.deepEqual(request,{start:'2026-12-04T09:30:00.000Z',username:CAL_USERNAME,eventTypeSlug:CAL_EVENT_SLUG,attendee:{name:'Test & Review',email:'t@example.com',timeZone:'Asia/Kolkata'},metadata:{project:'DataMind'}});
  let headers;
  await bookCall({name:'A',email:'a@b.co',start:'2026-12-04T09:30:00Z',timeZone:'UTC'},{fetchImpl:async(_url,init)=>{headers=init.headers;return jsonResponse(201,{status:'success',data:{uid:'x'}});}});
  assert.equal(headers.Authorization,undefined);
  assert.doesNotMatch(read('src/lib/booking.js'),/cal_live_|cal_test_|Bearer/);
});

test('a taken slot is reported distinctly so the picker can refresh',async()=>{
  await assert.rejects(bookCall({name:'A',email:'a@b.co',start:'2026-12-04T09:30:00Z',timeZone:'UTC'},{fetchImpl:async()=>jsonResponse(400,{status:'error',error:{message:'User either already has booking at this time or is not available'}})}),SlotUnavailableError);
});

test('name and a valid email are required before booking',()=>{
  assert.match(validateBookingDetails({name:'',email:'a@b.co'}),/name/);
  assert.match(validateBookingDetails({name:'A',email:'not-an-email'}),/email/);
  assert.equal(validateBookingDetails({name:'A',email:'a@company.com'}),'');
});

test('original app is active, without testimonials, newsletter or forced process pinning',()=>{
  assert.match(read('src/main.jsx'),/from '\.\/App.jsx'/);
  assert.doesNotMatch(read('src/App.jsx'),/Testimonials/);
  assert.doesNotMatch(read('src/components/Footer.jsx'),/newsletter|sender-form/i);
  assert.doesNotMatch(read('index.html'),/cdn.sender.net/);
  assert.doesNotMatch(read('src/components/WorkingProcess.jsx'),/ScrollTrigger|pin: true/);
  assert.match(read('src/components/Footer.jsx'),/grid-cols-2/);
  assert.match(read('src/components/Footer.jsx'),/footer-wordmark/);
});
test('industry copy contains no fabricated quantitative proof or absolute automation promises',()=>{
  assert.doesNotMatch(read('src/components/IndustrySolutions.jsx'),/98%|87%|99.3%|zero human intervention|10x throughput|94%|240%|74%|80%/);
});

test('project partners list only current partners, in a two-column grid',()=>{
  const team=read('src/components/Team.jsx');
  assert.doesNotMatch(team,/Bhupendra|Bhatore/);
  assert.match(team,/Swetank Vaidya/);assert.match(team,/md:grid-cols-2/);
});

test('Verticals (services) sit below Consulting, and the navbar follows the page order',()=>{
  const app=read('src/App.jsx');
  const order=['<Portfolio','<Labs','<WorkingProcess','<Services','<Team','<Contact'].map(tag=>app.indexOf(tag));
  assert.ok(order.every((position,index)=>position>0&&(index===0||position>order[index-1])),`section order ${order}`);
  const nav=read('src/components/Navbar.jsx');
  const links=['"portfolio"','"labs"','"process"','"services"','"team"','"contact"'].map(id=>nav.indexOf(`to: ${id}`));
  assert.ok(links.every((position,index)=>position>0&&(index===0||position>links[index-1])),`navbar order ${links}`);
});

test('hero leads with one headline, and the footer opens with the quote instead of the small logo',()=>{
  const hero=read('src/components/Hero.jsx');
  assert.doesNotMatch(hero,/just in time|Stay up front/);
  assert.equal((hero.match(/<h1\b/g)||[]).length,1);assert.match(hero,/Leapfrog to the Frontier with <span[^>]*>Kartar AI Labs<\/span>/);
  const footer=read('src/components/Footer.jsx');
  assert.doesNotMatch(footer,/<Logo\b/);
  assert.doesNotMatch(footer,/Sachmeet/);
  assert.match(footer,/<blockquote[\s\S]*The only way is[\s\S]*forward/);
});

test('hero trust bar names outcome agents and adds research to what we build',()=>{
  const hero=read('src/components/Hero.jsx');
  assert.match(hero,/value: "Outcome agents for all business sizes"/);
  assert.match(hero,/label: "What we build", value: "Research \+ Services \+ Products"/);
});

test('footer wordmark runs full bleed from the left edge to an arrow at the right edge',()=>{
  const footer=read('src/components/Footer.jsx');
  assert.match(footer,/kartar<span className="autonomous-gradient">AI<\/span>Labs<\/span>/);
  assert.match(footer,/<svg className="footer-wordmark-arrow"[\s\S]*points="0,0 100,50 0,100"/);
  // The wordmark sits outside the padded max-width container, so nothing insets it.
  assert.match(footer,/<\/div>\s*\{\/\*[\s\S]*?\*\/\}\s*<a href="#hero"[^>]*className="footer-wordmark /);
  const css=read('src/index.css');
  assert.match(css,/\.footer-wordmark-text \{[^}]*margin-left: -0\.055em;/);
  assert.match(css,/\.footer-wordmark-arrow \{[^}]*flex: 1 1 auto;[^}]*height: 1cap;/);
  assert.doesNotMatch(css,/\.footer-wordmark-arrow \{[^}]*margin-right/);
});
