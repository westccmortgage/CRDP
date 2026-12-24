import {createCipheriv,createDecipheriv,createHmac,randomBytes,randomUUID,timingSafeEqual} from 'node:crypto';
export const id=()=>randomUUID();
export const randomToken=()=>randomBytes(32).toString('hex');
export const nowISO=c=>c.now().toISOString();
export const expire=(c,ms)=>new Date(c.now().getTime()+ms).toISOString();
export function hash(c,x){return createHmac('sha256',c.dataKey).update(String(x)).digest('hex')}
export function encrypt(c,value){const iv=randomBytes(12), cipher=createCipheriv('aes-256-gcm',c.dataKey,iv); const data=Buffer.concat([cipher.update(String(value),'utf8'),cipher.final()]);return Buffer.concat([iv,cipher.getAuthTag(),data]).toString('base64url')}
export function decrypt(c,value){const b=Buffer.from(value,'base64url');const d=createDecipheriv('aes-256-gcm',c.dataKey,b.subarray(0,12));d.setAuthTag(b.subarray(12,28));return Buffer.concat([d.update(b.subarray(28)),d.final()]).toString('utf8')}
export function safeEqual(a,b){a=Buffer.from(String(a??''));b=Buffer.from(String(b??''));return a.length===b.length&&timingSafeEqual(a,b)}
export const fail=(status,code)=>Object.assign(new Error(code),{status,code});
export function phone(raw,preview){const d=String(raw??'').replace(/[\s.()\-]/g,'');const p=d.startsWith('+1')?d:d.length===10?'+1'+d:d.length===11&&d.startsWith('1')?'+'+d:'';if(!/^\+1[2-9]\d{2}[2-9]\d{6}$/.test(p))throw fail(400,'phone_invalid');if(preview&&!/^\+120255501\d\d$/.test(p))throw fail(400,'preview_fictional_phone_only');return p}
export function clipped(v,max,min=1){if(typeof v!=='string')throw fail(400,'invalid_field');const s=v.trim();if(s.length<min||s.length>max||/[\u0000-\u001F]/.test(s))throw fail(400,'invalid_field');return s}
export function csrf(request,c){if(request.headers.get('origin')!==c.origin)throw fail(403,'origin_invalid');if(!request.headers.get('content-type')?.startsWith('application/json'))throw fail(415,'json_required')}
export async function throttle(db,c,key,limit,windowMs){
 const current=nowISO(c),bucket=hash(c,'rate:'+key),until=expire(c,windowMs);
 // Single statement atomic across serverless invocations. Preserve prior expiration inside time window.
 return db.transaction(async t=>{
 await t.run(`INSERT INTO throttles(bucket,n,expires_at) VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET n=CASE WHEN throttles.expires_at<=? THEN 1 ELSE throttles.n+1 END,expires_at=CASE WHEN throttles.expires_at<=? THEN excluded.expires_at ELSE throttles.expires_at END`,bucket,until,current,current);
 const state=await t.get('SELECT n FROM throttles WHERE bucket=?',bucket);return Number(state.n)<=limit;
 });
}
