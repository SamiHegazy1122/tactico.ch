// Verbindung zur Datenbank (Postgres)
const {Pool}=require('pg'), {randomBytes}=require('crypto'), SCHEMA=require('./schema');
let pool, start;
const adresse=()=>process.env.POSTGRES_URL||process.env.DATABASE_URL||'';
function verbindung(){
 if(pool) return pool;
 const u=new URL(adresse()); u.search='';
 // Immer verschlüsselt. Supabase hat ein eigenes Zertifikat: Mit DB_CA (Text vom Zertifikat) wird auch das geprüft
 const ssl=['localhost','127.0.0.1'].includes(u.hostname)?false:process.env.DB_CA?{ca:process.env.DB_CA}:{rejectUnauthorized:!/\.supabase\.(com|co)$/.test(u.hostname)};
 pool=new Pool({connectionString:u.href,ssl,max:4,idleTimeoutMillis:5000,connectionTimeoutMillis:8000});
 pool.on('error',e=>console.error('Datenbank',e.message));
 return pool;
}
async function gemeinsam(tun){ // alles oder nichts
 const c=await verbindung().connect();
 try{ await c.query('begin'); const r=await tun((t,w)=>c.query(t,w).then(x=>x.rows)); await c.query('commit'); return r; }
 catch(e){ await c.query('rollback').catch(()=>{}); throw e; } finally{ c.release(); }
}
// Beim ersten Aufruf: Tabellen anlegen oder erweitern
const bereit=()=>start??=gemeinsam(async q=>{
 await q('select pg_advisory_xact_lock(727401)');
 const da=(await q("select to_regclass('tactico.einstellungen') t"))[0].t;
 const n=da?+(await q("select wert from tactico.einstellungen where name='schema'"))[0]?.wert||0:0;
 for(const s of SCHEMA.slice(n)) await q(s);
 if(n<SCHEMA.length) await q("insert into tactico.einstellungen values('schema',$1) on conflict(name) do update set wert=excluded.wert",[String(SCHEMA.length)]);
 await q("insert into tactico.einstellungen values('geheimnis',$1) on conflict do nothing",[randomBytes(32).toString('hex')]);
 return (await q("select wert from tactico.einstellungen where name='geheimnis'"))[0].wert;
}).catch(e=>{start=null;throw e;});
const sql=(t,w)=>verbindung().query(t,w).then(x=>x.rows);
module.exports={sql,gemeinsam,bereit,adresse,ende:()=>{const p=pool;pool=start=null;return p?.end();}};
