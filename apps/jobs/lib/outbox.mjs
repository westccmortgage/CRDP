// Production-only operator-drained queue; no schedule or live provider calls in preview.
// Requires final A2P/email approvals and STOP lifecycle test. Unknown outcome is not auto retried.
import {id,nowISO,decrypt} from './security.mjs';
import {sendConsentedSMS,sendConsentedEmail} from './providers.mjs';
function affected(r){return Number(typeof r==='object'?r.changes:r)}
function localDay(d){return new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).format(d)}
export async function drain(db,c,{limit=50,sms=sendConsentedSMS,email=sendConsentedEmail}={}){
 if(!c.live||!c.notificationsLive||c.preview)return {enabled:false,sent:0,failed:0,suppressed:0};
 let sent=0,failed=0,suppressed=0;
 const all=await db.all("SELECT * FROM notifications WHERE status='queued' AND channel IN ('sms','email') ORDER BY created_at LIMIT ?",Math.min(100,Math.max(1,limit)));
 const done=new Set();
 for(const row of all){
  if(done.has(row.id))continue;
  const p=await db.get('SELECT * FROM profiles WHERE account_id=?',row.account_id),a=await db.get('SELECT phone_cipher FROM accounts WHERE id=?',row.account_id);
  const allowed=p?.enabled&&p.consent_version==='jobs-alerts-v0.1-draft'&&p.consent_at&&
   (row.channel==='sms'?p.preference_sms&&c.messagingService:p.preference_email&&p.email_verified&&p.email_cipher&&c.emailKey&&c.emailFrom);
  if(!allowed){await db.run("UPDATE notifications SET status='suppressed' WHERE id=? AND status='queued'",row.id);suppressed++;continue}
  const localHour=Number(new Intl.DateTimeFormat('en-US',{hour:'numeric',hourCycle:'h23',timeZone:'America/Los_Angeles'}).format(c.now()));
  if(localHour<8||localHour>=20)continue;
  // Daily digest: one external message per channel/account/day, at 9am local or later.
  let batch=[row];if(p.digest==='daily'){
   if(localHour<9)continue;
   batch=all.filter(n=>n.account_id===row.account_id&&n.channel===row.channel&&!done.has(n.id));
  }
  const claim=await db.transaction(async tx=>{
   if(p.digest==='daily'){
    const r=await tx.run("INSERT INTO delivery_batches(id,account_id,channel,batch_day,state,created_at) VALUES(?,?,?,?,?,?) ON CONFLICT(account_id,channel,batch_day) DO NOTHING",id(),row.account_id,row.channel,localDay(c.now()),'claimed',nowISO(c));
    if(!affected(r))return [];
   }
   const selected=[];for(const n of batch){const r=await tx.run("UPDATE notifications SET status='sending',attempted_at=? WHERE id=? AND status='queued'",nowISO(c),n.id);if(affected(r))selected.push(n)}return selected;
  });
  if(!claim.length)continue;
  claim.forEach(x=>done.add(x.id));const fresh=await db.get('SELECT * FROM profiles WHERE account_id=?',row.account_id);
  // Recheck preference just before sending; do not send when consent changed.
  if(!fresh||!fresh.enabled||(row.channel==='sms'?!fresh.preference_sms:!fresh.preference_email||!fresh.email_verified)||fresh.consent_at!==p.consent_at){
   for(const x of claim)await db.run("UPDATE notifications SET status='suppressed' WHERE id=? AND status='sending'",x.id);suppressed+=claim.length;continue;
  }
  const message=fresh.language==='es'?('CRDP Jobs: tienes '+claim.length+' aviso(s). Accede: '+c.origin+' Responde STOP para cancelar SMS.'):('CRDP Jobs: you have '+claim.length+' update(s). Sign in: '+c.origin+' Reply STOP to stop SMS.');
  try{
   const result=row.channel==='sms'?await sms(c,decrypt(c,a.phone_cipher),message):await email(c,decrypt(c,fresh.email_cipher),'CRDP Jobs',message);
   const ref=result.sid||result.id||'provider-accepted';for(const x of claim)await db.run("UPDATE notifications SET status='sent',delivery_ref=? WHERE id=? AND status='sending'",ref,x.id);sent++;
  }catch{
   // Do not resend an ambiguous provider outcome. Staff reconcile provider logs.
   for(const x of claim)await db.run("UPDATE notifications SET status='failed' WHERE id=? AND status='sending'",x.id);failed++;
  }
 }
 return {enabled:true,sent,failed,suppressed};
}
