import {fail,safeEqual} from './security.mjs';
function authorization(c){return 'Basic '+Buffer.from(c.twilioAccount+':'+c.twilioToken).toString('base64')}
async function formRequest(url,body,auth){
 const response=await fetch(url,{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded',...(auth?{authorization:auth}:{})},body:new URLSearchParams(body),signal:AbortSignal.timeout(10000)});
 const out=await response.json().catch(()=>({}));return {ok:response.ok,status:response.status,data:out};
}
export async function verifyAntiBot(c,token){
 if(c.preview)return token==='local-preview-only';
 if(!token)return false;
 const r=await formRequest('https://challenges.cloudflare.com/turnstile/v0/siteverify',{secret:c.turnstileSecret,response:token});
 return r.ok&&r.data.success===true&&r.data.hostname===new URL(c.origin).hostname&&r.data.action==='phone-auth';
}
export async function sendOTP(c,to){
 if(c.preview)return true;
 const r=await formRequest(`https://verify.twilio.com/v2/Services/${c.verifyService}/Verifications`,{To:to,Channel:'sms'},authorization(c));
 return r.ok&&r.data.status==='pending';
}
export async function checkOTP(c,to,code){
 if(c.preview)return safeEqual(code,'123456');
 const r=await formRequest(`https://verify.twilio.com/v2/Services/${c.verifyService}/VerificationCheck`,{To:to,Code:code},authorization(c));
 return r.ok&&r.data.status==='approved';
}
// These adapters are intentionally not called by Preview and not automatically drained in live.
// Outbox delivery requires separate A2P approval/consent lifecycle and an audited queue runner.
export async function sendConsentedSMS(c,to,message){
 if(!c.live||!c.notificationsLive||!c.messagingService)throw fail(503,'sms_delivery_not_enabled');
 const r=await formRequest(`https://api.twilio.com/2010-04-01/Accounts/${c.twilioAccount}/Messages.json`,
 {To:to,MessagingServiceSid:c.messagingService,Body:message},authorization(c));
 if(!r.ok)throw fail(502,'sms_delivery_failed');return {sid:r.data.sid,status:r.data.status};
}
export async function sendConsentedEmail(c,to,subject,body){
 if(!c.live||!c.notificationsLive||!c.emailKey||!c.emailFrom)throw fail(503,'email_delivery_not_enabled');
 const r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{authorization:'Bearer '+c.emailKey,'content-type':'application/json'},
 body:JSON.stringify({from:c.emailFrom,to:[to],subject,text:body}),signal:AbortSignal.timeout(10000)});
 if(!r.ok)throw fail(502,'email_delivery_failed');return {id:(await r.json()).id};
}

export async function sendEmailCode(c,to,code){
 if(c.preview)return true;
 if(!c.live||!c.emailVerifyLive||!c.emailKey||!c.emailFrom)throw fail(503,'email_verification_not_enabled');
 const r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{authorization:'Bearer '+c.emailKey,'content-type':'application/json'},
 body:JSON.stringify({from:c.emailFrom,to:[to],subject:'CRDP Jobs verification',text:'Your CRDP Jobs email verification code: '+code+' (expires in 10 minutes).'}),signal:AbortSignal.timeout(10000)});
 if(!r.ok)throw fail(502,'email_verification_failed');return true;
}
