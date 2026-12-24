import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const schema=readFileSync(fileURLToPath(new URL('./schema.sql',import.meta.url)),'utf8');
export async function createDB(config){
 if(config.preview){
  const {DatabaseSync}=await import('node:sqlite');
  const db=new DatabaseSync(config.sqlitePath);
  db.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL;');
  db.exec(schema);
  const wrap={all:async(sql,...a)=>db.prepare(sql).all(...a),get:async(sql,...a)=>db.prepare(sql).get(...a),run:async(sql,...a)=>db.prepare(sql).run(...a)};
  let queue=Promise.resolve();
  const serial=async f=>{let release;const prev=queue;queue=new Promise(r=>release=r);await prev;try{return await f()}finally{release()}};
  return {all:(...a)=>serial(()=>wrap.all(...a)),get:(...a)=>serial(()=>wrap.get(...a)),run:(...a)=>serial(()=>wrap.run(...a)),
   transaction:f=>serial(async()=>{db.exec('BEGIN IMMEDIATE');try{const r=await f(wrap);db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}}),close:()=>db.close(),dialect:'sqlite'};
 }
 // Production is PostgreSQL only; application role has privileges on private crdp_jobs only.
 // No schema changes at runtime. Dedicated migration and role are a launch gate.
 const {Pool}=await import('pg');
 const pool=new Pool({connectionString:config.databaseUrl,ssl:{rejectUnauthorized:true},options:'-c search_path=crdp_jobs',max:4});
 function query(sql){let n=0;return sql.replace(/\?/g,()=>'$'+(++n))}
 const wrap=c=>({all:async(sql,...args)=>(await c.query(query(sql),args)).rows,
 get:async(sql,...args)=>(await c.query(query(sql),args)).rows[0],run:async(sql,...args)=>(await c.query(query(sql),args)).rowCount});
 return {...wrap(pool),transaction:async f=>{const c=await pool.connect();try{await c.query('BEGIN');const x=await f(wrap(c));await c.query('COMMIT');return x}catch(e){await c.query('ROLLBACK');throw e}finally{c.release()}},close:()=>pool.end(),dialect:'postgres'};
}
