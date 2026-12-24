import {randomInt} from 'node:crypto';
import {createDB} from './db.mjs';
import {getConfig} from './config.mjs';
import {CATALOG,SKILLS,STATES,suggestSkills} from './catalog.mjs';
import {id,randomToken,nowISO,expire,hash,encrypt,decrypt,safeEqual,fail,phone,clipped,csrf,throttle} from './security.mjs';
import {verifyAntiBot,sendOTP,checkOTP,sendEmailCode} from './providers.mjs';
const CONSENT='jobs-alerts-v0.1-draft';
const DAY=86400000;
const parseArray=x=>{try{return JSON.parse(x)}catch{return []}};
const safeText=(x,max,min=1)=>clipped(x,max,min);
const bool=x=>x===true?1:0;
const route=x=>{if(!['employee','licensed_subcontractor'].includes(x))throw fail(400,'route_required');return x};
const selected=x=>{if(!Array.isArray(x)||!x.length||x.length>12||x.some(i=>!SKILLS.has(i)))throw fail(400,'skills_invalid');return [...new Set(x)]};
const money=x=>{if(typeof x!=='number'||!Number.isFinite(x)||x<1||x>10000000||Math.round(x*100)/100!==x)throw fail(400,'pay_invalid');return Math.round(x*100)};
const date=x=>{if(typeof x!=='string'||!/^\d{4}-\d\d-\d\d$/.test(x)||Number.isNaN(Date.parse(x+'T00:00Z'))||new Date(x+'T00:00Z').toISOString().slice(0,10)!==x)throw fail(400,'date_invalid');return x};
const json=(body,status=200,extra={})=>new Response(JSON.stringify(body),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer',...extra}});
function location(b,c){
 if(!STATES.includes(b.state))throw fail(400,'state_invalid');
 // Country-ready schema; policy launch currently only LA County, CA.
 if(b.state!=='CA'||b.region!==c.approvedRegion)throw fail(400,'region_not_launched');
 if(!/^\d{5}$/.test(b.postal??''))throw fail(400,'postal_invalid');
 return [b.state,b.region,b.postal];
}
function validEmail(s){return typeof s==='string'&&s.length<=200&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)}
function publicJob(j){
 return {id:j.id,title:j.title,description:j.description,state:j.state,region:j.region,postal:j.postal,skills:parseArray(j.skills_json),
 customSkillPending:Boolean(j.custom_skill),startOn:j.start_on,endOn:j.end_on,payMin:j.pay_min/100,payMax:j.pay_max/100,
 payUnit:j.pay_unit,route:j.route,licenseRequired:Boolean(j.license_required),status:j.status};
}
function profileOut(p){return p?{role:p.role,displayName:p.display_name,language:p.language,state:p.state,region:p.region,postal:p.postal,
 availability:p.availability,skills:parseArray(p.skills_json),customSkill:p.custom_skill,route:p.classification,
 minimum:p.minimum_cents==null?null:p.minimum_cents/100,licenseNumber:p.license_number,licenseStatus:p.license_status,
 sms:Boolean(p.preference_sms),email:Boolean(p.preference_email),emailVerified:Boolean(p.email_verified),digest:p.digest}:null}
async function currentAccount(db,c,request){const token=request.headers.get('cookie')?.split(';').map(x=>x.trim()).find(x=>x.startsWith('crdp_session='))?.slice('crdp_session='.length);
 if(!/^[0-9a-f]{64}$/.test(token??''))return null;return db.get('SELECT a.* FROM accounts a JOIN sessions s ON s.account_id=a.id WHERE s.token_hash=? AND s.expires_at>?',hash(c,'session:'+token),nowISO(c));}
async function requireAccount(db,c,r){const a=await currentAccount(db,c,r);if(!a)throw fail(401,'signin_required');return a}
async function requireProfile(db,a,r){const p=await db.get('SELECT * FROM profiles WHERE account_id=? AND enabled=1',a.id);if(!p)throw fail(409,'profile_required');if(r&&p.role!==r)throw fail(403,'role_invalid');return p}
function admin(c,r){return Boolean(c.adminKey&&safeEqual(r.headers.get('authorization'),'Bearer '+c.adminKey))}
function eligible(w,j,now){
 if(w.role!=='worker'||!w.enabled||Date.parse(w.updated_at)+7*DAY<Date.parse(now)||w.state!==j.state||w.region!==j.region||w.classification!==j.route||!w.availability||w.availability>j.start_on||j.start_on<now.slice(0,10)||j.status!=='open')return false;
 if(j.route==='licensed_subcontractor'&&(w.license_status!=='confirmed'||!w.license_number))return false;
 if(w.minimum_cents&&j.pay_max<w.minimum_cents)return false;
 // All required skills must be self-declared; no ranking by names, age, gender, ZIP or language.
 const have=new Set(parseArray(w.skills_json));return parseArray(j.skills_json).every(s=>have.has(s));
}
async function blocked(db,a,b){return Boolean(await db.get('SELECT 1 FROM blocks WHERE (blocker_id=? AND blocked_id=?) OR (blocker_id=? AND blocked_id=?)',a,b,b,a))}
async function notify(db,c,account,event,subject){
 const p=await db.get('SELECT * FROM profiles WHERE account_id=?',account);if(!p)return;
 const channels=['in_app'];if(p.preference_sms&&p.consent_at&&p.consent_version===CONSENT)channels.push('sms');
 if(p.preference_email&&p.email_verified&&p.consent_at&&p.consent_version===CONSENT)channels.push('email');
 for(const ch of channels){const status=ch==='in_app'?'queued':c.preview?'preview':'queued';
  await db.run('INSERT INTO notifications(id,account_id,event_type,subject_id,channel,status,created_at) VALUES(?,?,?,?,?,?,?) ON CONFLICT(account_id,event_type,subject_id,channel) DO NOTHING',id(),account,event,subject,ch,status,nowISO(c))}
}
async function discover(db,c,filter={}){
 const workers=await db.all('SELECT * FROM profiles WHERE role=? AND enabled=1'+(filter.worker?' AND account_id=?':''),'worker',...(filter.worker?[filter.worker]:[]));
 const jobs=await db.all('SELECT * FROM jobs WHERE status=? AND start_on>=?'+(filter.job?' AND id=?':''),'open',nowISO(c).slice(0,10),...(filter.job?[filter.job]:[]));
 for(const w of workers)for(const j of jobs){
  if(!eligible(w,j,nowISO(c))||w.account_id===j.employer_id||await blocked(db,w.account_id,j.employer_id))continue;
  const m=id(),now=nowISO(c);await db.run('INSERT INTO matches(id,job_id,worker_id,employer_id,status,created_at,updated_at) VALUES(?,?,?,?,?,?,?) ON CONFLICT(job_id,worker_id) DO NOTHING',m,j.id,w.account_id,j.employer_id,'suggested',now,now);
  const stored=await db.get('SELECT id,status FROM matches WHERE job_id=? AND worker_id=?',j.id,w.account_id);
  if(stored.status==='suggested')await notify(db,c,w.account_id,'job_match',stored.id);
 }
}
async function listMatches(db,c,a,p){
 const key=p.role==='worker'?'worker_id':'employer_id';
 const rows=await db.all('SELECT * FROM matches WHERE '+key+'=? ORDER BY created_at DESC',a.id);
 const results=[];
 for(const m of rows){
  if(await blocked(db,m.worker_id,m.employer_id))continue;
  const job=await db.get('SELECT * FROM jobs WHERE id=?',m.job_id);
  // hide stale suggestions and employer-side identities until interested.
  if(m.status==='suggested'&&(p.role==='employer'||!eligible(p,job,nowISO(c))))continue;
  const otherId=p.role==='worker'?m.employer_id:m.worker_id, other=await db.get('SELECT display_name,license_status FROM profiles WHERE account_id=?',otherId);
  let contact=null;if(['accepted','started','completed'].includes(m.status)&&m.worker_share&&m.employer_share){
   const o=await db.get('SELECT phone_cipher FROM accounts WHERE id=?',otherId);contact=decrypt(c,o.phone_cipher);
  }
  const ownReview=await db.get('SELECT rating,feedback,skipped FROM reviews WHERE match_id=? AND author_id=?',m.id,a.id);
  const counterReview=await db.get('SELECT rating,feedback,skipped FROM reviews WHERE match_id=? AND author_id=?',m.id,otherId);
  const reveal=Boolean(ownReview&&counterReview)||Boolean(m.completed_at&&Date.parse(m.completed_at)+7*DAY<=c.now().getTime());
  results.push({id:m.id,status:m.status,job:publicJob(job),counterpart:{displayName:other?.display_name,licenseStatus:other?.license_status},contact,
   myStarted:Boolean(p.role==='worker'?m.worker_started:m.employer_started),myDone:Boolean(p.role==='worker'?m.worker_done:m.employer_done),
   ownReview:ownReview??null,counterReview:reveal?counterReview??null:null,reviewsReleased:reveal});
 }
 return results;
}
async function parseBody(request){const t=await request.text();if(t.length>16000)throw fail(413,'payload_too_large');try{const b=JSON.parse(t);if(!b||typeof b!=='object'||Array.isArray(b))throw new Error();return b}catch{throw fail(400,'json_invalid')}}
export function createAPI(config=getConfig(),ipOf=()=> 'untrusted'){
 let dbPromise;
 const db=()=>dbPromise??=(createDB(config));
 async function handle(request){
 const url=new URL(request.url),path=url.pathname.replace(/^\/\.netlify\/functions\/jobs/,'').replace(/^\/api/,'').replace(/\/$/,'')||'/';
 try {
 if(path==='/config'&&request.method==='GET')return json({preview:config.preview,enabled:Boolean(config.preview||config.live),turnstileSite:config.live?config.turnstileSite:null,region:config.approvedRegion??'Los Angeles County',state:'CA',consentVersion:CONSENT});
 if(path==='/catalog'&&request.method==='GET')return json({groups:CATALOG});
 if(!config.preview&&!config.live)throw fail(503,'launch_not_enabled');
 const d=await db(),method=request.method;
 if(method!=='GET'&&method!=='POST')throw fail(405,'method_invalid');
 let b={};if(method==='POST'){csrf(request,config);b=await parseBody(request)}
 const n=nowISO(config);
 if(path==='/auth/start'&&method==='POST'){
  const p=phone(b.phone,config.preview),k=hash(config,'phone:'+p),ip=ipOf(request);
  if(!await throttle(d,config,'otp-ip:'+ip,12,60*60*1000)||!await throttle(d,config,'otp-phone:'+k,3,15*60*1000))throw fail(429,'rate_limited');
  if(!await verifyAntiBot(config,b.antiBotToken))throw fail(400,'bot_check_failed');
  if(!await sendOTP(config,p))throw fail(502,'otp_unavailable');
  const challenge=id();await d.run('INSERT INTO auth_challenges(id,phone_key,phone_cipher,expires_at) VALUES(?,?,?,?)',challenge,k,encrypt(config,p),expire(config,10*60*1000));return json({challenge,preview:config.preview});
 }
 if(path==='/auth/check'&&method==='POST'){
  const cid=safeText(b.challenge,64),code=safeText(b.code,10);
  if(!/^\d{4,10}$/.test(code))throw fail(400,'code_invalid');
  if(!await throttle(d,config,'verify-ip:'+ipOf(request),30,60*60*1000))throw fail(429,'rate_limited');
  const challenge=await d.transaction(async tx=>{const x=await tx.get('SELECT * FROM auth_challenges WHERE id=?',cid);
   if(!x||x.consumed||x.expires_at<=n||x.attempts>=5)return null;await tx.run('UPDATE auth_challenges SET attempts=attempts+1 WHERE id=?',cid);return x});
  if(!challenge||!await checkOTP(config,decrypt(config,challenge.phone_cipher),code))throw fail(400,'code_invalid');
  const token=randomToken(),account=await d.transaction(async tx=>{
   // Atomic invalidation: only the request that claims the challenge may make a session.
   const result=await tx.run('UPDATE auth_challenges SET consumed=1 WHERE id=? AND consumed=0 AND expires_at>?',cid,n);
   if(!Number(typeof result==='object'?result.changes:result))throw fail(400,'code_invalid');
   await tx.run('INSERT INTO accounts(id,phone_key,phone_cipher,created_at) VALUES(?,?,?,?) ON CONFLICT(phone_key) DO NOTHING',id(),challenge.phone_key,challenge.phone_cipher,n);
   const a=await tx.get('SELECT id FROM accounts WHERE phone_key=?',challenge.phone_key);
   await tx.run('INSERT INTO sessions(token_hash,account_id,expires_at) VALUES(?,?,?)',hash(config,'session:'+token),a.id,expire(config,7*DAY));return a;
  });
  const p=await d.get('SELECT * FROM profiles WHERE account_id=?',account.id);
  return json({signedIn:true,profile:profileOut(p)},200,{'set-cookie':'crdp_session='+token+'; HttpOnly; SameSite=Strict; Path=/; Max-Age=604800'+(config.live?'; Secure':'')});
 }
 if(path==='/auth/logout'&&method==='POST'){
  const token=request.headers.get('cookie')?.split(';').map(x=>x.trim()).find(x=>x.startsWith('crdp_session='))?.slice('crdp_session='.length);
  if(token)await d.run('DELETE FROM sessions WHERE token_hash=?',hash(config,'session:'+token));return json({ok:true},200,{'set-cookie':'crdp_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0'+(config.live?'; Secure':'')});
 }
 if(path==='/me'&&method==='GET'){const a=await currentAccount(d,config,request);return json({signedIn:Boolean(a),profile:a?profileOut(await d.get('SELECT * FROM profiles WHERE account_id=?',a.id)):null})}
 if(path==='/draft/suggest'&&method==='POST'){
  await requireAccount(d,config,request);const statement=safeText(b.text,1000);return json({skills:suggestSkills(statement),description:statement,unresolved:['title','route','pay','date','location','license'],mode:'rule_based_draft_only'});
 }
 if(path==='/admin/approve-job'&&method==='POST'){
  if(!admin(config,request))throw fail(403,'admin_required');const j=await d.get('SELECT * FROM jobs WHERE id=?',safeText(b.jobId,64));if(!j||j.status!=='pending_review'||b.humanReviewed!==true)throw fail(409,'review_required');
  await d.run('UPDATE jobs SET status=?,updated_at=? WHERE id=? AND status=?','open',n,j.id,'pending_review');await discover(d,config,{job:j.id});return json({ok:true});
 }
 if(path==='/admin/confirm-license'&&method==='POST'){
  if(!admin(config,request)||b.humanReviewed!==true)throw fail(403,'admin_required');
  const w=await d.get('SELECT * FROM profiles WHERE account_id=?',safeText(b.accountId,64));if(!w?.license_number)throw fail(404,'profile_invalid');
  await d.run('UPDATE profiles SET license_status=? WHERE account_id=?','confirmed',w.account_id);await discover(d,config,{worker:w.account_id});return json({ok:true});
 }
 const a=await requireAccount(d,config,request);
 if(path==='/profile'&&method==='POST'){
  const old=await d.get('SELECT * FROM profiles WHERE account_id=?',a.id);
  if(!['worker','employer'].includes(b.role)||old&&old.role!==b.role)throw fail(400,'role_invalid');
  if(!['en','es'].includes(b.language))throw fail(400,'language_invalid');
  const [state,region,postal]=location(b,config),name=safeText(b.displayName,70),lang=b.language;
  const worker=b.role==='worker';const skills=worker?selected(b.skills):[];const cls=worker?route(b.route):null;
  const available=worker?date(b.availability):null,min=worker&&b.minimum!=null?money(b.minimum):null;
  const license=worker&&cls==='licensed_subcontractor'?safeText(b.licenseNumber,30):null;
  const custom=b.customSkill?safeText(b.customSkill,100):null;
  const sms=bool(b.sms),email=bool(b.email);if((sms||email)&&b.consent!==true)throw fail(400,'consent_required');
  if(email&&!validEmail(b.emailAddress))throw fail(400,'email_invalid');if(config.preview&&email&&!b.emailAddress.toLowerCase().endsWith('@example.invalid'))throw fail(400,'preview_fictional_email_only');const emailAddress=email?b.emailAddress.toLowerCase().trim():null;
  const emailUnchanged=Boolean(emailAddress&&old?.email_cipher&&decrypt(config,old.email_cipher)===emailAddress);
  const emailVerified=bool(emailUnchanged&&old.email_verified===1);
  const licenseStatus=old?.license_number===license?old.license_status:'unverified';
  const chosenDigest=b.digest==='daily'?'daily':'immediate';
  await d.transaction(async tx=>{
   await tx.run(`INSERT INTO profiles(account_id,role,display_name,language,state,region,postal,availability,skills_json,custom_skill,classification,minimum_cents,license_number,license_status,preference_sms,preference_email,email_cipher,email_verified,consent_at,consent_version,digest,updated_at)
     VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(account_id) DO UPDATE SET display_name=excluded.display_name,language=excluded.language,state=excluded.state,region=excluded.region,postal=excluded.postal,availability=excluded.availability,skills_json=excluded.skills_json,custom_skill=excluded.custom_skill,classification=excluded.classification,minimum_cents=excluded.minimum_cents,license_number=excluded.license_number,license_status=excluded.license_status,preference_sms=excluded.preference_sms,preference_email=excluded.preference_email,email_cipher=excluded.email_cipher,email_verified=excluded.email_verified,consent_at=excluded.consent_at,consent_version=excluded.consent_version,digest=excluded.digest,updated_at=excluded.updated_at`,
   a.id,b.role,name,lang,state,region,postal,available,JSON.stringify(skills),custom,cls,min,license,licenseStatus,sms,email,emailAddress?encrypt(config,emailAddress):null,emailVerified,b.consent===true?n:null,b.consent===true?CONSENT:null,chosenDigest,n);
   for(const [ch,v] of [['sms',sms],['email',email]])await tx.run('INSERT INTO consent_events(id,account_id,channel,choice,version,created_at) VALUES(?,?,?,?,?,?)',id(),a.id,ch,v,CONSENT,n);
   if(!sms)await tx.run("UPDATE notifications SET status='suppressed' WHERE account_id=? AND channel='sms' AND status='queued'",a.id);
   if(!email||!emailVerified)await tx.run("UPDATE notifications SET status='suppressed' WHERE account_id=? AND channel='email' AND status='queued'",a.id);
  });
  if(worker)await discover(d,config,{worker:a.id});return json({profile:profileOut(await d.get('SELECT * FROM profiles WHERE account_id=?',a.id))});
 }
 const p=await requireProfile(d,a);
 
 if(path==='/email/start'&&method==='POST'){
  if(!p.preference_email||!p.email_cipher)throw fail(409,'email_consent_required');
  const addr=decrypt(config,p.email_cipher),ek=hash(config,'email:'+addr);
  if(!await throttle(d,config,'email-verify:'+a.id,3,15*60*1000))throw fail(429,'rate_limited');
  const challenge=id(),code=config.preview?'654321':String(randomInt(100000,1000000));
  await sendEmailCode(config,addr,code);
  await d.run('INSERT INTO email_challenges(id,account_id,email_key,code_hash,expires_at) VALUES(?,?,?,?,?)',challenge,a.id,ek,hash(config,'email-code:'+challenge+':'+code),expire(config,10*60*1000));
  return json({challenge,preview:config.preview});
 }
 if(path==='/email/check'&&method==='POST'){
  if(!p.preference_email||!p.email_cipher)throw fail(409,'email_consent_required');
  const cid=safeText(b.challenge,64),code=safeText(b.code,10),ek=hash(config,'email:'+decrypt(config,p.email_cipher));
  const ok=await d.transaction(async tx=>{
   const x=await tx.get('SELECT * FROM email_challenges WHERE id=? AND account_id=?',cid,a.id);
   if(!x||x.consumed||x.expires_at<=n||x.attempts>=5||x.email_key!==ek)return false;
   await tx.run('UPDATE email_challenges SET attempts=attempts+1 WHERE id=?',cid);
   if(!safeEqual(x.code_hash,hash(config,'email-code:'+cid+':'+code)))return false;
   const r=await tx.run('UPDATE email_challenges SET consumed=1 WHERE id=? AND consumed=0',cid);
   if(!Number(typeof r==='object'?r.changes:r))return false;
   await tx.run('UPDATE profiles SET email_verified=1 WHERE account_id=? AND email_cipher=? AND preference_email=1',a.id,p.email_cipher);return true;
  });
  if(!ok)throw fail(400,'code_invalid');return json({profile:profileOut(await d.get('SELECT * FROM profiles WHERE account_id=?',a.id))});
 }
 if(path==='/jobs'&&method==='GET'){
  const own=p.role==='employer';const rows=own?await d.all('SELECT * FROM jobs WHERE employer_id=? ORDER BY created_at DESC',a.id):
   await d.all('SELECT * FROM jobs WHERE state=? AND region=? AND status=? AND start_on>=? ORDER BY start_on',p.state,p.region,'open',n.slice(0,10));
  const out=[];for(const j of rows){if(!own&&await blocked(d,a.id,j.employer_id))continue;out.push({...publicJob(j),...(own?{projectLabel:(await d.get('SELECT private_label FROM projects WHERE id=?',j.project_id))?.private_label}:{}),eligible:!own&&eligible(p,j,n)})}return json({jobs:out});
 }
 if(path==='/jobs'&&method==='POST'){
  if(p.role!=='employer')throw fail(403,'role_invalid');
  const [state,region,postal]=location(b,config),title=safeText(b.title,90),description=safeText(b.description,1000,8);
  // Prevent address/phone/email contact details in a public job listing. Full addresses belong off-list only after mutual consent.
  if(/\b\d{1,6}\s+[A-Za-z][\w -]{1,40}\s+(?:st|ave|blvd|dr|road|rd|ln|lane|place|pl|court|ct|way|street|avenue|drive)\b/i.test(title+' '+description)||/@|\b\d{3}[- .]?\d{3}[- .]?\d{4}\b/.test(title+' '+description))throw fail(400,'public_contact_not_allowed');
  const cls=route(b.route),min=money(b.payMin),max=money(b.payMax);if(max<min)throw fail(400,'pay_invalid');
  const unit=b.payUnit;if(cls==='employee'&&unit!=='hour'||cls==='licensed_subcontractor'&&!['hour','project'].includes(unit))throw fail(400,'pay_unit_invalid');
  const start=date(b.startOn),end=date(b.endOn);if(start<n.slice(0,10)||start>end)throw fail(400,'date_invalid');
  if(b.responsibility!==true)throw fail(400,'responsibility_required');
  const skills=selected(b.skills),custom=b.customSkill?safeText(b.customSkill,100):null,label=safeText(b.projectLabel,70);
  const status=config.preview?'open':'pending_review',jobId=id(),pid=id();
  await d.transaction(async tx=>{
   await tx.run('INSERT INTO projects(id,employer_id,private_label,state,region,created_at) VALUES(?,?,?,?,?,?)',pid,a.id,label,state,region,n);
   await tx.run('INSERT INTO jobs(id,employer_id,project_id,title,description,state,region,postal,skills_json,custom_skill,route,start_on,end_on,pay_min,pay_max,pay_unit,license_required,responsibility,status,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
   jobId,a.id,pid,title,description,state,region,postal,JSON.stringify(skills),custom,cls,start,end,min,max,unit,cls==='licensed_subcontractor'?1:bool(b.licenseRequired),'owner_attested_review_required',status,n,n);
  });
  if(status==='open')await discover(d,config,{job:jobId});return json({job:publicJob(await d.get('SELECT * FROM jobs WHERE id=?',jobId))},201);
 }
 
 if(path==='/jobs/close'&&method==='POST'){
  if(p.role!=='employer')throw fail(403,'role_invalid');
  const jobId=safeText(b.jobId,64);
  const r=await d.run("UPDATE jobs SET status='closed',updated_at=? WHERE id=? AND employer_id=? AND status IN ('open','pending_review')",n,jobId,a.id);
  if(!Number(typeof r==='object'?r.changes:r))throw fail(409,'job_close_not_available');
  return json({ok:true});
 }
 if(path==='/matches'&&method==='GET')return json({matches:await listMatches(d,config,a,p)});
 if(path==='/matches/action'&&method==='POST'){
  const mid=safeText(b.matchId,64),action=b.action;
  const outcome=await d.transaction(async tx=>{
   let m=await tx.get('SELECT * FROM matches WHERE id=?',mid);if(!m||![m.worker_id,m.employer_id].includes(a.id))throw fail(404,'match_not_found');
   const worker=a.id===m.worker_id,other=worker?m.employer_id:m.worker_id;
   if(await blocked(tx,a.id,other))throw fail(403,'blocked');
   const j=await tx.get('SELECT * FROM jobs WHERE id=?',m.job_id);
   let changes={};let event=null;
   if(action==='interest'&&worker&&m.status==='suggested'&&eligible(p,j,n)&&b.shareContact===true){
    changes={status:'interested',worker_share:1};event='worker_interested';
   }else if(action==='accept'&&!worker&&m.status==='interested'&&j.status==='open'&&b.shareContact===true){
    const wp=await tx.get('SELECT * FROM profiles WHERE account_id=?',m.worker_id);if(!wp||!eligible(wp,j,n))throw fail(409,'eligibility_changed');
    changes={status:'accepted',employer_share:1};event='match_accepted';
    // One job = one position for MVP; atomic guard avoids two hires winning a race.
    const updated=await tx.run("UPDATE jobs SET status='filled',updated_at=? WHERE id=? AND status='open'",n,j.id);
    if(!Number(typeof updated==='object'?updated.changes:updated))throw fail(409,'job_filled');
   }else if(action==='start'&&['accepted','started'].includes(m.status)){
    changes[worker?'worker_started':'employer_started']=1;const merged={...m,...changes};if(merged.worker_started&&merged.employer_started){changes.status='started';event='work_started'}
   }else if(action==='complete'&&m.status==='started'){
    changes[worker?'worker_done':'employer_done']=1;
    const merged={...m,...changes};if(merged.worker_done&&merged.employer_done){changes.status='completed';changes.completed_at=n;event='review_ready';}
   }else if(action==='decline'&&((worker&&['suggested','interested'].includes(m.status))||(!worker&&m.status==='interested'))){changes.status='declined';event='match_declined'}
   else if(action==='cancel'&&m.status==='accepted'){changes.status='cancelled';event='match_cancelled';await tx.run("UPDATE jobs SET status='open',updated_at=? WHERE id=? AND status='filled'",n,j.id)}
   else throw fail(409,'transition_invalid');
   const entries=Object.entries(changes),r=await tx.run('UPDATE matches SET '+entries.map(([k])=>k+'=?').join(',')+',updated_at=? WHERE id=? AND status=? AND updated_at=?',...entries.map(([,v])=>v),n,m.id,m.status,m.updated_at);
   if(!Number(typeof r==='object'?r.changes:r))throw fail(409,'retry_transition');
   if(event){await notify(tx,config,other,event,m.id);if(event==='review_ready')await notify(tx,config,a.id,event,m.id)}
   return {jobId:j.id,status:changes.status??m.status};
  });
  if(outcome.status==='cancelled')await discover(d,config,{job:outcome.jobId});
  return json({ok:true,status:outcome.status});
 }
 if(path==='/reviews'&&method==='POST'){
  const m=await d.get('SELECT * FROM matches WHERE id=?',safeText(b.matchId,64));if(!m||![m.worker_id,m.employer_id].includes(a.id))throw fail(404,'match_not_found');
  if(m.status!=='completed')throw fail(409,'completion_required');
  const skip=bool(b.skip),rating=skip?null:b.rating;
  if(!skip&&(!Number.isInteger(rating)||rating<1||rating>5))throw fail(400,'rating_invalid');
  const other=a.id===m.worker_id?m.employer_id:m.worker_id,feedback=skip?null:b.feedback?safeText(b.feedback,500):null;
  const res=await d.run('INSERT INTO reviews(id,match_id,author_id,subject_id,rating,feedback,skipped,created_at) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(match_id,author_id) DO NOTHING',id(),m.id,a.id,other,rating,feedback,skip,n);
  if(!Number(typeof res==='object'?res.changes:res))throw fail(409,'review_already_submitted');
  return json({ok:true});
 }
 if(path==='/report'&&method==='POST'){
  const m=await d.get('SELECT * FROM matches WHERE id=?',safeText(b.matchId,64));if(!m||![m.worker_id,m.employer_id].includes(a.id))throw fail(404,'match_not_found');
  await d.run('INSERT INTO reports(id,reporter_id,match_id,reason,created_at) VALUES(?,?,?,?,?)',id(),a.id,m.id,safeText(b.reason,500,4),n);
  if(b.block===true)await d.run('INSERT INTO blocks(blocker_id,blocked_id,created_at) VALUES(?,?,?) ON CONFLICT(blocker_id,blocked_id) DO NOTHING',a.id,a.id===m.worker_id?m.employer_id:m.worker_id,n);
  return json({ok:true});
 }
 if(path==='/notifications'&&method==='GET')return json({notifications:await d.all('SELECT id,event_type,subject_id,channel,status,created_at FROM notifications WHERE account_id=? ORDER BY created_at DESC LIMIT 100',a.id),deliveryEnabled:false,reason:'only_in_app_until_a2p_email_verified_and_outbox_review'});
 if(path==='/review-progress'&&method==='GET'){
  const row=await d.get('SELECT COUNT(*) AS count FROM reviews WHERE author_id=?',a.id);return json({feedbackParticipation:Number(row.count),badge:Number(row.count)>0?'feedback_participant':null});
 }
 throw fail(404,'not_found');
 }catch(e){if(!e.status)console.error('API internal error:',e.name);return json({error:e.code??'server_error'},e.status??500)}
 }
 return {handle,close:async()=>{if(dbPromise)await(await dbPromise).close()}};
}
