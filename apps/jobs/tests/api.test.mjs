import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {createAPI} from '../lib/api.mjs';
import {getConfig} from '../lib/config.mjs';
import {CATALOG,SKILLS,suggestSkills} from '../lib/catalog.mjs';
import {createDB} from '../lib/db.mjs';
const origin='http://127.0.0.1:8791';
const now=()=>new Date('2027-01-05T19:00:00Z');
const key='af'.repeat(32);
const base={CRDP_JOBS_MODE:'local-preview',CRDP_JOBS_DATA_KEY:key,CRDP_JOBS_APP_ORIGIN:origin};
const loc={state:'CA',region:'Los Angeles County',postal:'90210'};
let fixtureCount=0;
async function setup(t){
 const dir=await mkdtemp(path.join(tmpdir(),'crdp-test-'));const c={...getConfig({...base,CRDP_JOBS_SQLITE_PATH:path.join(dir,'db.sqlite')}),now};
 const app=createAPI(c,()=> 'test-'+fixtureCount++);
 t.after(async()=>{await app.close();await rm(dir,{recursive:true,force:true})});
 async function call(path,b,cookie='',originValue=origin){const r=await app.handle(new Request(origin+'/api'+path,{method:b===undefined?'GET':'POST',headers:{origin:originValue,'content-type':'application/json',cookie},...(b===undefined?{}:{body:JSON.stringify(b)})}));return {status:r.status,data:await r.json(),cookie:r.headers.get('set-cookie')?.split(';')[0]??cookie}}
 async function sign(phone){const r=await call('/auth/start',{phone,antiBotToken:'local-preview-only'});assert.equal(r.status,200);const signed=await call('/auth/check',{challenge:r.data.challenge,code:'123456'});assert.equal(signed.status,200);return signed.cookie}
 async function profile(role,cookie,extras={}){const r=await call('/profile',{role,displayName:'Synthetic '+role,language:'en',...loc,availability:'2027-01-05',route:'employee',skills:['cabinet-install','door-repair'],minimum:22,sms:role==='worker',email:false,consent:role==='worker',digest:'daily',...extras},cookie);assert.equal(r.status,200,JSON.stringify(r.data));return r.data.profile}
 async function post(cookie,extras={}){return call('/jobs',{...loc,title:'Synthetic cabinet job',description:'Install kitchen cabinets and repair interior doors.',projectLabel:'Synthetic project',skills:['cabinet-install','door-repair'],route:'employee',payMin:25,payMax:35,payUnit:'hour',startOn:'2027-01-06',endOn:'2027-01-07',responsibility:true,...extras},cookie)}
 return {call,sign,profile,post,c};
}
test('104 stable bilingual skill IDs in 14 groups, alias suggestions, no duplicate IDs',()=>{assert.equal(CATALOG.length,14);assert.equal(SKILLS.size,104);assert.equal(CATALOG.flatMap(x=>x.skills).length,104);for(const s of SKILLS.values()){assert.ok(s.en&&s.es&&s.aliases.length)}assert.equal(suggestSkills('install kitchen cabinets')[0],'cabinet-install');assert.equal(suggestSkills('reparación de puertas')[0],'door-repair');assert.ok(suggestSkills('pintura interior').includes('interior-paint'))})
test('live default fails closed; hosted preview cannot masquerade as live',async()=>{const app=createAPI(getConfig({}));const r=await app.handle(new Request(origin+'/api/me'));assert.equal(r.status,503);assert.throws(()=>getConfig({...base,CRDP_JOBS_APP_ORIGIN:'https://example.com'}));})
test('auth anti-bot, fictional numbers, CSRF, invalid OTP and replay',async t=>{const {call}=await setup(t);assert.equal((await call('/auth/start',{phone:'+13105550100',antiBotToken:'local-preview-only'})).status,400);assert.equal((await call('/auth/start',{phone:'+12025550101',antiBotToken:'x'})).status,400);assert.equal((await call('/auth/start',{phone:'+12025550101',antiBotToken:'local-preview-only'},'','https://attacker.invalid')).status,403);const r=await call('/auth/start',{phone:'+12025550101',antiBotToken:'local-preview-only'});assert.equal(r.status,200);assert.equal((await call('/auth/check',{challenge:r.data.challenge,code:'000000'})).status,400);const ok=await call('/auth/check',{challenge:r.data.challenge,code:'123456'});assert.equal(ok.status,200);assert.equal((await call('/auth/check',{challenge:r.data.challenge,code:'123456'})).status,400);assert.equal((await call('/me',undefined,ok.cookie)).data.signedIn,true);await call('/auth/logout',{},ok.cookie);assert.equal((await call('/me',undefined,ok.cookie)).data.signedIn,false)})
test('full persistence, eligible match, mutual contact, two completion confirmations, blind reviews, notifications',async t=>{
 const {call,sign,profile,post,c}=await setup(t);const worker=await sign('+12025550101'),emp=await sign('+12025550102'),outsider=await sign('+12025550103');
 await profile('worker',worker);await profile('employer',emp);await profile('worker',outsider,{skills:['outdoor-clean']});
 assert.equal((await call('/jobs',undefined,worker)).data.jobs.length,0);
 const created=await post(emp);assert.equal(created.status,201,JSON.stringify(created.data));const job=created.data.job.id;
 const workerList=await call('/matches',undefined,worker);assert.equal(workerList.data.matches.length,1);const m=workerList.data.matches[0];assert.equal(m.contact,null);assert.equal(m.job.id,job);
 assert.equal((await call('/matches',undefined,emp)).data.matches.length,0);assert.equal((await call('/matches',undefined,outsider)).data.matches.length,0);
 assert.equal((await call('/matches/action',{matchId:m.id,action:'interest'},worker)).status,409);
 assert.equal((await call('/matches/action',{matchId:m.id,action:'interest',shareContact:true},worker)).status,200);
 assert.equal((await call('/matches/action',{matchId:m.id,action:'accept',shareContact:true},outsider)).status,404);
 const got=await call('/matches',undefined,emp);assert.equal(got.data.matches[0].contact,null);
 assert.equal((await call('/matches/action',{matchId:m.id,action:'accept',shareContact:true},emp)).status,200);
 assert.equal((await call('/matches',undefined,worker)).data.matches[0].contact,'+12025550102');
 assert.equal((await call('/matches',undefined,emp)).data.matches[0].contact,'+12025550101');
 assert.equal((await call('/reviews',{matchId:m.id,rating:5},worker)).status,409);
 assert.equal((await call('/matches/action',{matchId:m.id,action:'start'},worker)).data.status,'accepted');
 assert.equal((await call('/matches/action',{matchId:m.id,action:'start'},emp)).data.status,'started');
 assert.equal((await call('/matches/action',{matchId:m.id,action:'complete'},emp)).data.status,'started');
 assert.equal((await call('/matches/action',{matchId:m.id,action:'complete'},worker)).data.status,'completed');
 assert.equal((await call('/reviews',{matchId:m.id,rating:4,feedback:'Synthetic feedback'},worker)).status,200);
 assert.equal((await call('/matches',undefined,emp)).data.matches[0].counterReview,null);
 assert.equal((await call('/reviews',{matchId:m.id,rating:2},emp)).status,200);
 assert.equal((await call('/matches',undefined,emp)).data.matches[0].counterReview.rating,4);
 assert.equal((await call('/matches',undefined,worker)).data.matches[0].counterReview.rating,2);
 assert.equal((await call('/reviews',{matchId:m.id,rating:5},worker)).status,409);
 const out=await call('/notifications',undefined,worker);assert.ok(out.data.notifications.some(x=>x.channel==='sms'&&x.status==='preview'));assert.equal(out.data.deliveryEnabled,false);
 assert.equal((await call('/review-progress',undefined,worker)).data.feedbackParticipation,1);
 const db2=await createDB(c);assert.equal(Number((await db2.get("SELECT COUNT(*) AS n FROM jobs")).n),1);assert.equal(Number((await db2.get("SELECT COUNT(*) AS n FROM reviews")).n),2);const a=await db2.get('SELECT phone_key,phone_cipher FROM accounts LIMIT 1');assert.ok(!a.phone_cipher.includes('+1202555'));await db2.close();
})
test('classification, region, pay, dates, moderation and personal info controls',async t=>{const {call,sign,profile,post}=await setup(t);const w=await sign('+12025550104'),e=await sign('+12025550105');await profile('worker',w);await profile('employer',e);
 assert.equal((await post(w)).status,403);assert.equal((await post(e,{state:'TX'})).status,400);assert.equal((await post(e,{payMin:30,payMax:10})).status,400);
 assert.equal((await post(e,{payUnit:'project'})).status,400);assert.equal((await post(e,{startOn:'2027-01-03'})).status,400);
 assert.equal((await post(e,{title:'Install at 455 Fake Lane'})).status,400);assert.equal((await post(e,{description:'Call 202-555-0101 now'})).status,400);
 assert.equal((await post(e,{responsibility:false})).status,400);assert.equal((await post(e,{skills:['invented']})).status,400);
 assert.equal((await call('/admin/approve-job',{jobId:'fake',humanReviewed:true},e)).status,403);
 assert.equal((await post(e,{route:'licensed_subcontractor',payUnit:'project'})).status,201);
 assert.equal((await call('/matches',undefined,w)).data.matches.length,0);
 const b=await call('/draft/suggest',{text:'instalar gabinetes de cocina'},e);assert.equal(b.data.skills[0],'cabinet-install');assert.ok(b.data.unresolved.includes('pay'))
})
test('licensed worker cannot match until human confirmation; consent and blocking',async t=>{const {call,sign,profile,post}=await setup(t);const w=await sign('+12025550106'),e=await sign('+12025550107');await profile('worker',w,{route:'licensed_subcontractor',licenseNumber:'synthetic-test'});await profile('employer',e);assert.equal((await post(e,{route:'licensed_subcontractor',payUnit:'project'})).status,201);assert.equal((await call('/matches',undefined,w)).data.matches.length,0);
 await profile('worker',w,{route:'employee'});assert.equal((await post(e)).status,201);
 const m=(await call('/matches',undefined,w)).data.matches[0];assert.ok(m);
 assert.equal((await call('/report',{matchId:m.id,reason:'Synthetic report',block:true},w)).status,200);assert.equal((await call('/matches',undefined,w)).data.matches.length,0);
 assert.equal((await call('/matches/action',{matchId:m.id,action:'interest',shareContact:true},w)).status,403)
})
test('single-position acceptance uses atomic status and excludes second candidate',async t=>{const {call,sign,profile,post}=await setup(t);const w1=await sign('+12025550108'),w2=await sign('+12025550109'),e=await sign('+12025550110');await profile('worker',w1);await profile('worker',w2);await profile('employer',e);await post(e);
 const m1=(await call('/matches',undefined,w1)).data.matches[0],m2=(await call('/matches',undefined,w2)).data.matches[0];await call('/matches/action',{matchId:m1.id,action:'interest',shareContact:true},w1);await call('/matches/action',{matchId:m2.id,action:'interest',shareContact:true},w2);
 const rs=await Promise.all([call('/matches/action',{matchId:m1.id,action:'accept',shareContact:true},e),call('/matches/action',{matchId:m2.id,action:'accept',shareContact:true},e)]);assert.deepEqual(rs.map(x=>x.status).sort(),[200,409])
})
test('synthetic email verification, opt-out and owner job close',async t=>{
 const {call,sign,profile,post}=await setup(t),w=await sign('+12025550113'),e=await sign('+12025550114');
 await profile('worker',w,{email:true,emailAddress:'worker@example.invalid',consent:true});
 assert.equal((await call('/me',undefined,w)).data.profile.emailVerified,false);
 const x=await call('/email/start',{},w);assert.equal(x.status,200);
 assert.equal((await call('/email/check',{challenge:x.data.challenge,code:'111111'},w)).status,400);
 const v=await call('/email/check',{challenge:x.data.challenge,code:'654321'},w);assert.equal(v.status,200);assert.equal(v.data.profile.emailVerified,true);
 assert.equal((await call('/email/check',{challenge:x.data.challenge,code:'654321'},w)).status,400);
 await profile('employer',e);const j=await post(e);assert.equal(j.status,201);
 let n=await call('/notifications',undefined,w);assert.ok(n.data.notifications.some(x=>x.channel==='email'&&x.status==='preview'));
 assert.equal((await call('/jobs/close',{jobId:j.data.job.id},w)).status,403);
 assert.equal((await call('/jobs/close',{jobId:j.data.job.id},e)).status,200);
 assert.equal((await call('/matches',undefined,w)).data.matches.length,0);
 await profile('worker',w,{sms:false,email:false,consent:false});
 const me=await call('/me',undefined,w);assert.equal(me.data.profile.email,false);assert.equal(me.data.profile.sms,false)
})
