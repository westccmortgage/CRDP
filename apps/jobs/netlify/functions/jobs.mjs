// Deploy only in a dedicated Jobs Netlify project. Never use the existing portfolio production site.
// Origin must be the final Jobs domain. Preview environment defaults to fail closed.
import {createAPI} from '../../lib/api.mjs';
import {getConfig} from '../../lib/config.mjs';
const config=getConfig();
if(config.preview)throw Error('Synthetic local OTP is forbidden on hosted Netlify');
export default async function handler(request,context){
 const app=createAPI(config,()=>context.ip??'unknown'); // Use Netlify-provided source IP, not client header.
 try{return await app.handle(request)}finally{await app.close()}
}
