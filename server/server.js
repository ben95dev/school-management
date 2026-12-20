"use strict";
/* SERVEUR : API JSON + fichiers statiques. Stockage : data/db.json (écriture atomique).
   Sécurité : mots de passe hachés (scrypt), sessions signées (HMAC), limitation des essais,
   données séparées par école, élèves et parents limités à leurs propres données. */
const http=require("http"),fs=require("fs"),path=require("path"),crypto=require("crypto"),QRCode=require("qrcode");
try{for(const l of fs.readFileSync(path.join(__dirname,"..",".env"),"utf8").split("\n")){const m=l.match(/^\s*([A-Z_0-9]+)\s*=\s*(.*?)\s*$/);if(m&&!l.trim().startsWith("#")&&!(m[1] in process.env))process.env[m[1]]=m[2].replace(/^["']|["']$/g,"")}}catch(e){}
process.env.SUPER_ID=process.env.SUPER_ID||"IBI686057";process.env.SUPER_PASSWORD=process.env.SUPER_PASSWORD||"Ir68605786#";
const PORT=+process.env.PORT||3000,PROD=process.env.NODE_ENV==="production";
/* RÈGLE DES MATRICULES : le préfixe détermine le rôle (ENS, SEC, CMP, ELV, PAR, SUP ; autre = administrateur).
   L'identifiant SUPER_ID est le super administrateur. */
const SUPER=String(process.env.SUPER_ID||"").trim().toUpperCase();
const roleOf=m=>{m=String(m||"").toUpperCase();return m===SUPER||m.startsWith("SUP")?"super":m.startsWith("PAR")?"parent":m.startsWith("ELV")?"eleve":m.startsWith("ENS")?"ens":m.startsWith("SEC")?"sec":m.startsWith("CMP")?"cmp":"admin"};
const ROOT=path.join(__dirname,".."),DIR=process.env.DATA_DIR||path.join(__dirname,"..","data"),DBF=path.join(DIR,"db.json");
fs.mkdirSync(DIR,{recursive:true});
const rnd=(n=10)=>crypto.randomBytes(n+4).toString("base64url").replace(/[-_]/g,"x").slice(0,n);
const hp=(pw,salt)=>crypto.scryptSync(pw,salt,32).toString("hex");
const sha=s=>crypto.createHash("sha256").update(s).digest("hex");
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const mkUser=(school,mat,name,role,pw)=>{const salt=rnd(12);return{id:rnd(10),school,mat,name,role,salt,hash:hp(pw,salt),must:true,dev:[]}};
const EMPTY=()=>({students:[],pays:[],trim:[{n:"Trimestre 1",d:"01 oct. – 20 déc.",s:"Ouvert"},{n:"Trimestre 2",d:"08 janv. – 28 mars",s:"À venir"},{n:"Trimestre 3",d:"14 avr. – 20 juin",s:"À venir"}],staff:[],grades:{},classes:[{nom:"6ème A",niv:"Collège",an:"2026 - 2027",tit:"—"}],locked:{},fee:150000,due:"2026-12-31",log:[],creds:[]});
let db;
const persist=()=>{const t=DBF+".tmp";fs.writeFileSync(t,JSON.stringify(db));fs.renameSync(t,DBF)};
function init(){
 if(fs.existsSync(DBF)){db=JSON.parse(fs.readFileSync(DBF,"utf8"));return}
 const S=[["École Les Hirondelles Rohero","Rohero, Bujumbura","BIF","Primaire"],["Lycée Municipal de Ngagara","Ngagara, Bujumbura","BIF","Lycée"],["École Sainte Famille Kamenge","Kamenge, Bujumbura","BIF","Collège"],["École La Colombe Kinindo","Kinindo, Bujumbura","BIF","Primaire"]];
 db={secret:crypto.randomBytes(32).toString("hex"),schools:[],users:[],data:{},resets:[]};
 let txt="COMPTES INITIAUX (provisoires : à changer à la première connexion)\n";
 if(process.env.SUPER_ID&&process.env.SUPER_PASSWORD)txt+=`Super admin : ${String(process.env.SUPER_ID).toUpperCase()} (mot de passe défini dans .env)\n`;else{const sp=rnd(12);db.users.push(mkUser("*","SUP-001","Super Admin","super",sp));txt+=`Super admin : SUP-001 / ${sp}\n`}
 S.forEach((s,i)=>{const id="ecole"+(i+1);db.schools.push({id,n:s[0],l:s[1],cur:s[2],type:s[3],st:"Actif",eleves:0,demo:i===0});
  if(i)db.data[id]=EMPTY();const p=rnd(12);db.users.push(mkUser(id,"ADM-001","Admin","admin",p));txt+=`${s[0]} : ADM-001 / ${p}\n`});
 fs.writeFileSync(path.join(DIR,"INITIAL_ACCOUNTS.txt"),txt);persist();console.log("\n"+txt);
}
init();
/* Super administrateur : le fichier .env (SUPER_ID / SUPER_PASSWORD) fait foi à chaque démarrage.
   - le compte est créé s'il n'existe pas ;
   - son mot de passe est remis à celui du .env s'il est différent ;
   - les autres comptes super (ex. SUP-001 généré au premier lancement) sont supprimés. */
(function ensureSuper(){const id=String(process.env.SUPER_ID||"").trim().toUpperCase(),pw=process.env.SUPER_PASSWORD;if(!id||!pw)return;
 let ch=false;const n0=db.users.length;db.users=db.users.filter(u=>u.role!=="super"||u.mat===id);if(db.users.length!==n0)ch=true;
 const ex=db.users.find(u=>u.role==="super"&&u.mat===id);
 if(!ex){const u=mkUser("*",id,process.env.SUPER_NAME||"Super Administrateur","super",pw);u.must=false;db.users.push(u);ch=true;console.log("Super administrateur créé :",id)}
 else if(hp(pw,ex.salt)!==ex.hash){ex.salt=rnd(12);ex.hash=hp(pw,ex.salt);ex.must=false;ex.dev=[];ex.ver=(ex.ver||0)+1;ch=true;console.log("Super administrateur mis à jour :",id)}
 if(ch)persist()})();
/* sessions */
const sign=o=>{const b=Buffer.from(JSON.stringify(o)).toString("base64url");return b+"."+crypto.createHmac("sha256",db.secret).update(b).digest("base64url")};
function who(req){const t=(req.headers.authorization||"").replace(/^Bearer /,"");const[b,s]=t.split(".");if(!b||!s)return;const e=crypto.createHmac("sha256",db.secret).update(b).digest("base64url");
 if(e.length!==s.length||!crypto.timingSafeEqual(Buffer.from(e),Buffer.from(s)))return;let o;try{o=JSON.parse(Buffer.from(b,"base64url"))}catch(x){return}
 const u=db.users.find(x=>x.id===o.uid);return u&&o.exp>Date.now()&&(o.ver||0)===(u.ver||0)?u:undefined}
const fails=new Map();
const blocked=(k,n=5)=>{const f=(fails.get(k)||[]).filter(t=>t>Date.now()-6e5);fails.set(k,f);return f.length>=n};
const fail=k=>fails.set(k,[...(fails.get(k)||[]),Date.now()]);
/* données */
const COEF={Mathématiques:4,Français:3,Sciences:2},avg=s=>{let t=0,c=0;for(const k in COEF){t+=(s.notes&&s.notes[k]||0)*COEF[k];c+=COEF[k]}return t/c};
function viewFor(u){
 if(u.role==="super")return null;const sc=db.schools.find(s=>s.id===u.school),d=db.data[u.school];if(!d)return sc&&sc.demo?null:EMPTY();
 if(u.role==="eleve"||u.role==="parent"){const m=u.role==="parent"?u.mat.replace(/^PAR/,"ELV"):u.mat,own=d.students.find(s=>s.mat===m);
  const rk=[...d.students].sort((a,b)=>avg(b)-avg(a)).findIndex(s=>s.mat===m)+1;
  return{students:own?[{...own,_rank:rk,_n:d.students.length}]:[],pays:own?d.pays.filter(p=>p.eid===own.id):[],trim:d.trim,classes:d.classes,staff:[],grades:{},locked:d.locked,fee:d.fee}}
 const{creds,...rest}=d;if(u.role==="admin")return{...rest,creds};
 if(u.role==="cmp")return{...rest,students:rest.students.map(s=>({...s,notes:{}})),grades:{},locked:{},staff:[]};
 return{...rest,pays:[],staff:[],log:(rest.log||[]).filter(l=>!/^Paiement/.test(l.t))}}
function session(u){return{token:sign({uid:u.id,exp:Date.now()+12*36e5,ver:u.ver||0}),user:{nom:u.name,role:u.role,mat:u.mat,must:u.must,school:u.school,phone:u.phone||"",email:u.email||""},data:viewFor(u)}}
function sync(sid,d){const cr=d.creds=d.creds||[];
 const add=(mat,name,role,ph,em)=>{let u=db.users.find(x=>x.school===sid&&x.mat===mat);const P=phoneOf(ph),E=mailOf(em);
  if(!u){const pw=rnd(10);u=mkUser(sid,mat,name,role,pw);db.users.push(u);cr.push({mat,name,pw})}if(P)u.phone=P;if(E)u.email=E};
 d.students.forEach(s=>{add(s.mat,s.pre,"eleve",s.tel,s.email);add(s.mat.replace(/^ELV/,"PAR"),"parent de "+s.pre,"parent",s.tel,s.email)});
 d.staff.forEach(p=>{const r={ENS:"ens",SEC:"sec",CMP:"cmp"}[String(p[2]).slice(0,3)];if(r)add(p[2],p[0],r,p[3],p[4])});
 const sc=db.schools.find(s=>s.id===sid);if(sc&&d.students.length)sc.eleves=d.students.length}
const ALLOW={admin:["students","pays","trim","staff","grades","classes","locked","fee","due","log"],sec:["students","classes","log"],cmp:["pays","log"],ens:["students","grades","locked","log"]};
const okPw=(p,m)=>typeof p==="string"&&p.length>=8&&p.length<=100&&p.toUpperCase()!==m;
function mkAdmin(sid,a,pw){a=a||{};const n=db.users.filter(x=>x.school===sid&&x.role==="admin").length+1,u=mkUser(sid,"ADM-"+String(n).padStart(3,"0"),String(a.name||"").trim().slice(0,80)||"Responsable","admin",pw);
 const P=phoneOf(a.phone),E=mailOf(a.email);if(P)u.phone=P;if(E)u.email=E;db.users.push(u);return u}
/* ENVOI DES CODES : SMS (Twilio ou Africa's Talking), puis e-mail (SMTP), sinon journal local data/outbox.log */
const ENV=process.env;
const SMS=ENV.SMS_PROVIDER==="twilio"&&ENV.TWILIO_SID&&ENV.TWILIO_TOKEN&&ENV.TWILIO_FROM?"twilio":ENV.SMS_PROVIDER==="africastalking"&&ENV.AT_USERNAME&&ENV.AT_API_KEY?"at":"";
let mailer=null;
if(ENV.MAIL_TRANSPORT==="json"||ENV.SMTP_HOST){try{mailer=require("nodemailer").createTransport(ENV.MAIL_TRANSPORT==="json"?{jsonTransport:true}:{host:ENV.SMTP_HOST,port:+ENV.SMTP_PORT||587,secure:ENV.SMTP_SECURE==="true",auth:ENV.SMTP_USER?{user:ENV.SMTP_USER,pass:ENV.SMTP_PASS}:undefined})}catch(e){console.log("E-mail désactivé : lancez npm install")}}
const phoneOf=v=>{let d=String(v||"").replace(/[^\d+]/g,"");if(d.startsWith("00"))d="+"+d.slice(2);if(d.startsWith("+"))return/^\+\d{9,15}$/.test(d)?d:"";if(/^\d{8}$/.test(d))return"+257"+d;if(/^257\d{8}$/.test(d))return"+"+d;return""};
const mailOf=v=>{v=String(v||"").trim();return v.length<=120&&/^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/.test(v)?v:""};
const logOut=t=>fs.appendFileSync(path.join(DIR,"outbox.log"),new Date().toISOString()+" "+t+"\n");
async function sendSms(to,text){
 if(SMS==="twilio"){const r=await fetch((ENV.TWILIO_BASE||"https://api.twilio.com")+`/2010-04-01/Accounts/${ENV.TWILIO_SID}/Messages.json`,{method:"POST",headers:{Authorization:"Basic "+Buffer.from(ENV.TWILIO_SID+":"+ENV.TWILIO_TOKEN).toString("base64"),"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({To:to,From:ENV.TWILIO_FROM,Body:text})});if(!r.ok)throw new Error("SMS refusé ("+r.status+")")}
 else{const q=new URLSearchParams({username:ENV.AT_USERNAME,to,message:text});if(ENV.AT_SENDER)q.set("from",ENV.AT_SENDER);const r=await fetch((ENV.AT_BASE||"https://api.africastalking.com")+"/version1/messaging",{method:"POST",headers:{apiKey:ENV.AT_API_KEY,Accept:"application/json","Content-Type":"application/x-www-form-urlencoded"},body:q});if(!r.ok)throw new Error("SMS refusé ("+r.status+")")}}
async function deliver(u,code){const text=`School Management : votre code de réinitialisation est ${code}. Il expire dans 15 minutes. Ne le communiquez à personne.`;
 if(u.phone&&SMS){try{await sendSms(u.phone,text);return"sms"}catch(e){console.log("Échec SMS :",e.message)}}
 if(u.email&&mailer){try{const i=await mailer.sendMail({from:ENV.SMTP_FROM||"no-reply@localhost",to:u.email,subject:"Code de réinitialisation",text});if(ENV.MAIL_TRANSPORT==="json")logOut("email "+i.message);return"email"}catch(e){console.log("Échec e-mail :",e.message)}}
 logOut(`code ${u.mat} (${u.school}) : ${code}`);return"outbox"}
/* HTTP */
const send=(res,c,o,h={})=>{res.writeHead(c,{"Content-Type":"application/json","Cache-Control":"no-store","X-Content-Type-Options":"nosniff",...h});res.end(JSON.stringify(o))};
const body=req=>new Promise((ok,ko)=>{let b="";req.on("data",c=>{b+=c;if(b.length>2e6){ko(new Error("Requête trop volumineuse."));req.destroy()}});req.on("end",()=>{try{ok(b?JSON.parse(b):{})}catch(e){ko(new Error("JSON invalide."))}})});
const MIME={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".svg":"image/svg+xml",".png":"image/png",".ico":"image/x-icon"};
async function api(req,res,p,q){
 const m=req.method,b=["POST","PUT","PATCH"].includes(m)?await body(req):{},ip=req.socket.remoteAddress;
 if(m==="GET"&&p==="/api/schools")return send(res,200,db.schools.map(({id,n,l,cur,type,st,eleves})=>({id,n,l,cur,type,st,eleves})));
 if(m==="POST"&&p==="/api/login"){const mat=String(b.mat||"").trim().toUpperCase(),k=mat+"|"+ip;if(blocked(k))return send(res,429,{error:"Trop d’essais. Réessayez dans 10 minutes."});
  const u=db.users.find(x=>x.mat===mat&&(x.school===b.school||x.role==="super"));
  if(!u||hp(String(b.password||""),u.salt)!==u.hash){fail(k);return send(res,401,{error:"Matricule ou mot de passe incorrect."})}
  if(roleOf(u.mat)!==u.role){fail(k);return send(res,403,{error:"Ce compte ne respecte pas la règle des matricules (préfixe et rôle). Contactez l’administrateur."})}
  fails.delete(k);return send(res,200,session(u))}
 if(m==="POST"&&p==="/api/login-device"){const h=sha(String(b.deviceToken||"")),u=db.users.find(x=>(x.school===b.school||x.school==="*")&&x.dev.includes(h));if(!u)return send(res,401,{error:"Appareil non reconnu. Connectez-vous avec votre mot de passe."});return send(res,200,session(u))}
 if(m==="POST"&&p==="/api/forgot"){const mat=String(b.mat||"").trim().toUpperCase(),u=db.users.find(x=>x.mat===mat&&x.school===b.school),out={message:"Si ce matricule existe et possède un numéro de téléphone ou un e-mail, un code à 6 chiffres vient d’être envoyé. Sinon, demandez un mot de passe provisoire à l’administrateur."};
  if(u&&!blocked("f"+mat)&&!blocked("fi"+ip,20)){fail("f"+mat);fail("fi"+ip);const code=String(crypto.randomInt(0,1e6)).padStart(6,"0");db.resets=db.resets.filter(r=>r.uid!==u.id);db.resets.push({uid:u.id,h:sha(code+u.id),exp:Date.now()+9e5,tries:0});persist();
   const ch=await deliver(u,code);if(ch==="outbox"&&!PROD)out.code=code}
  return send(res,200,out)}
 if(m==="POST"&&p==="/api/reset"){const mat=String(b.mat||"").trim().toUpperCase(),u=db.users.find(x=>x.mat===mat&&x.school===b.school),r=u&&db.resets.find(x=>x.uid===u.id);
  if(!r||r.exp<Date.now()||r.tries>=5||sha(String(b.code||"")+u.id)!==r.h){if(r)r.tries++;persist();return send(res,400,{error:"Code invalide ou expiré."})}
  if(!okPw(b.password,u.mat))return send(res,400,{error:"Le mot de passe doit contenir au moins 8 caractères."});
  u.salt=rnd(12);u.hash=hp(b.password,u.salt);u.must=false;u.dev=[];u.ver=(u.ver||0)+1;db.resets=db.resets.filter(x=>x!==r);persist();return send(res,200,{ok:true})}
 if(m==="GET"&&p==="/api/qr"){const t=String(q.get("text")||"").slice(0,300);if(!t)return send(res,400,{error:"Texte manquant."});
  const svg=await QRCode.toString(t,{type:"svg",margin:1,width:160});res.writeHead(200,{"Content-Type":"image/svg+xml","Cache-Control":"public, max-age=86400"});return res.end(svg)}
 const u=who(req);if(!u)return send(res,401,{error:"Session expirée. Reconnectez-vous."});
 if(m==="GET"&&p==="/api/me")return send(res,200,session(u));
 if(m==="POST"&&p==="/api/password"){if(hp(String(b.old||""),u.salt)!==u.hash)return send(res,400,{error:"Mot de passe actuel incorrect."});
  if(!okPw(b.password,u.mat))return send(res,400,{error:"Le nouveau mot de passe doit contenir au moins 8 caractères."});
  u.salt=rnd(12);u.hash=hp(b.password,u.salt);u.must=false;u.ver=(u.ver||0)+1;const d=db.data[u.school];if(d&&d.creds)d.creds=d.creds.filter(c=>c.mat!==u.mat);persist();return send(res,200,{ok:true,token:sign({uid:u.id,exp:Date.now()+12*36e5,ver:u.ver})})}
 if(m==="POST"&&p==="/api/device"){const t=rnd(40);u.dev=[...u.dev.slice(-4),sha(t)];persist();return send(res,200,{deviceToken:t})}
 if(m==="POST"&&p==="/api/contact"){if(hp(String(b.password||""),u.salt)!==u.hash)return send(res,400,{error:"Mot de passe incorrect."});const P=phoneOf(b.phone),E=mailOf(b.email);
  if(b.phone&&!P)return send(res,400,{error:"Numéro invalide. Exemple : +257 79 12 34 56."});if(b.email&&!E)return send(res,400,{error:"Adresse e-mail invalide."});
  u.phone=P||undefined;u.email=E||undefined;persist();return send(res,200,{phone:P,email:E})}
 if(m==="POST"&&p==="/api/admin-reset"&&["admin","super"].includes(u.role)){const sup=u.role==="super",sid=sup?String(b.school||""):u.school,t=db.users.find(x=>x.school===sid&&x.mat===String(b.mat||"").trim().toUpperCase());
  if(!t||(sup?t.role!=="admin":t.role==="admin"))return send(res,404,{error:sup?"Administrateur introuvable pour cette école.":"Matricule introuvable dans votre école."});
  const pw=rnd(10);t.salt=rnd(12);t.hash=hp(pw,t.salt);t.must=true;t.dev=[];t.ver=(t.ver||0)+1;db.resets=db.resets.filter(x=>x.uid!==t.id);const d=db.data[sid];
  if(d&&!sup){d.creds=(d.creds||[]).filter(c=>c.mat!==t.mat);d.creds.push({mat:t.mat,name:t.name,pw})}persist();
  return send(res,200,{mat:t.mat,name:t.name,password:pw,creds:!sup&&d?d.creds:undefined})}
 if(m==="GET"&&p==="/api/data")return send(res,200,{data:viewFor(u)});
 if(m==="PUT"&&p==="/api/data"){const keys=ALLOW[u.role];if(!keys||u.must)return send(res,403,{error:"Modification non autorisée pour votre rôle."});
  const d=db.data[u.school]=db.data[u.school]||EMPTY();
  for(const k of keys){if(b[k]===undefined)continue;const v=b[k],bad=k==="fee"?!(typeof v==="number"&&v>=0):k==="due"?!(typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)):["grades","locked"].includes(k)?(typeof v!=="object"||Array.isArray(v)||!v):!Array.isArray(v);if(bad)return send(res,400,{error:"Données invalides : "+k});
  if(k==="log"){const old=d.log||[];d.log=[...v.filter(e=>e&&typeof e.t==="string"&&typeof e.d==="string"&&!old.some(o=>o.d===e.d&&o.t===e.t)).map(e=>({d:e.d.slice(0,40),t:e.t.slice(0,200)})),...old].slice(0,30);continue}
  d[k]=v}
  sync(u.school,d);persist();return send(res,200,{ok:true,creds:u.role==="admin"?d.creds:undefined})}
 if(u.role==="super"&&m==="POST"&&p==="/api/schools"){const n=String(b.n||"").trim(),l=String(b.l||"").trim();if(!n||!l||b.cur!=="BIF")return send(res,400,{error:"Renseignez le nom et la localisation (devise : BIF)."});
  const id="ecole"+rnd(6).toLowerCase(),pw=rnd(12);db.schools.push({id,n,l,cur:b.cur,type:String(b.type||"Primaire"),st:"Actif",eleves:0});db.data[id]=EMPTY();const a=mkAdmin(id,b.admin,pw);persist();return send(res,200,{id,mat:a.mat,password:pw})}
 if(u.role==="super"&&m==="POST"&&p==="/api/admins"){const s=db.schools.find(x=>x.id===b.school);if(!s)return send(res,404,{error:"École introuvable."});const pw=rnd(12),a=mkAdmin(s.id,b,pw);persist();return send(res,200,{mat:a.mat,password:pw,school:s.n})}
 if(u.role==="super"&&m==="PATCH"&&p.startsWith("/api/schools/")){const s=db.schools.find(x=>x.id===p.split("/").pop());if(!s)return send(res,404,{error:"École introuvable."});if(["Actif","En pause"].includes(b.st))s.st=b.st;persist();return send(res,200,{ok:true})}
 return send(res,404,{error:"Route inconnue."})}
function verify(res,p){const[,,sid,no]=p.split("/"),d=db.data[sid],sc=db.schools.find(s=>s.id===sid),r=d&&d.pays.find(x=>x.no===no);
 const page=r?`<h1 style="color:#12a36b">✓ Reçu authentique</h1><p><b>${esc(sc.n)}</b><br>${esc(sc.l)}</p><p>N° ${esc(r.no)}<br>Élève : ${esc(r.nom)}<br>Montant : ${esc(r.montant)} ${esc(sc.cur)}<br>Mode : ${esc(r.mode)}<br>Date : ${esc(r.date)}</p>`:`<h1 style="color:#d6334b">✗ Reçu introuvable</h1><p>Ce numéro ne correspond à aucun paiement enregistré.</p>`;
 res.writeHead(200,{"Content-Type":"text/html; charset=utf-8","X-Content-Type-Options":"nosniff"});res.end(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Vérification du reçu</title><body style="font-family:system-ui;max-width:420px;margin:30px auto;padding:0 16px">${page}`)}
const ALLOWED=String(ENV.ALLOWED_ORIGINS||"").split(",").map(x=>x.trim().replace(/\/$/,"")).filter(Boolean);
http.createServer(async(req,res)=>{try{
 const o=req.headers.origin;if(o&&ALLOWED.includes(o)){res.setHeader("Access-Control-Allow-Origin",o);res.setHeader("Vary","Origin");res.setHeader("Access-Control-Allow-Headers","Authorization, Content-Type");res.setHeader("Access-Control-Allow-Methods","GET,POST,PUT,PATCH,OPTIONS")}
 if(req.method==="OPTIONS"){res.writeHead(204);return res.end()}
 const url=new URL(req.url,"http://x"),p=decodeURIComponent(url.pathname);
 if(p.startsWith("/api/"))return await api(req,res,p,url.searchParams);
 if(p.startsWith("/verify/"))return verify(res,p);
 const f=path.join(ROOT,p==="/"?"index.html":p),rel="/"+path.relative(ROOT,f).split(path.sep).join("/");
 if(!/^\/(index\.html|css\/|js\/)/.test(rel)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.writeHead(404);return res.end("Introuvable")}
 res.writeHead(200,{"Content-Type":MIME[path.extname(f)]||"application/octet-stream","X-Content-Type-Options":"nosniff","Cache-Control":"no-cache"});fs.createReadStream(f).pipe(res);
}catch(e){send(res,e.message&&e.message.includes("volumineuse")?413:400,{error:e.message||"Erreur."})}}).listen(PORT,()=>console.log("Serveur : http://localhost:"+PORT));
