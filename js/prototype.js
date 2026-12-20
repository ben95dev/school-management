/* MODE PROTOTYPE : simule le serveur directement dans le navigateur (données gardées dans localStorage).
   Actif seulement si PROTOTYPE=true dans js/settings.js. Avec PROTOTYPE=false, ce fichier ne fait rien
   et l'application parle au vrai serveur (version finale).
   Remplace : api() de api.js. Les écrans et les règles (rôles, messages d'erreur) restent identiques. */
if(typeof PROTOTYPE!=="undefined"&&PROTOTYPE){(function(){
const KEY="sm.proto.v1",SUPER_ID="IBI686057",SUPER_PW="Ir68605786#";
const roleOf=m=>{m=String(m||"").toUpperCase();return m===SUPER_ID||m.startsWith("SUP")?"super":m.startsWith("PAR")?"parent":m.startsWith("ELV")?"eleve":m.startsWith("ENS")?"ens":m.startsWith("SEC")?"sec":m.startsWith("CMP")?"cmp":"admin"}; /* le préfixe du matricule détermine le rôle */
const rnd=(n=10)=>{const c="ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";let s="";crypto.getRandomValues(new Uint8Array(n)).forEach(x=>s+=c[x%c.length]);return s};
const clone=x=>x===undefined?x:JSON.parse(JSON.stringify(x));
const E=m=>new Error(m);
const EMPTY=()=>({students:[],pays:[],trim:[{n:"Trimestre 1",d:"01 oct. – 20 déc.",s:"Ouvert"},{n:"Trimestre 2",d:"08 janv. – 28 mars",s:"À venir"},{n:"Trimestre 3",d:"14 avr. – 20 juin",s:"À venir"}],staff:[],grades:{},classes:[{nom:"6ème A",niv:"Collège",an:"2026 - 2027",tit:"—"}],locked:{},fee:150000,due:"2026-12-31",log:[],creds:[]});
const phoneOf=v=>{let d=String(v||"").replace(/[^\d+]/g,"");if(d.startsWith("00"))d="+"+d.slice(2);if(d.startsWith("+"))return/^\+\d{9,15}$/.test(d)?d:"";if(/^\d{8}$/.test(d))return"+257"+d;if(/^257\d{8}$/.test(d))return"+"+d;return""};
const mailOf=v=>{v=String(v||"").trim();return v.length<=120&&/^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/.test(v)?v:""};
const okPw=(p,m)=>typeof p==="string"&&p.length>=8&&p.length<=100&&p.toUpperCase()!==m;

/* base locale : 1 super admin, 4 écoles (la 1re utilise les données de démonstration de l'application) */
function seed(){const d={schools:[],users:[],data:{},resets:[]};
 const U=(school,mat,name,role,pw)=>d.users.push({id:rnd(10),school,mat,name,role,pw,must:false,ver:0});
 U("*",SUPER_ID,"Super Administrateur","super",SUPER_PW);
 [["École Les Hirondelles Rohero","Rohero, Bujumbura","Primaire"],["Lycée Municipal de Ngagara","Ngagara, Bujumbura","Lycée"],["École Sainte Famille Kamenge","Kamenge, Bujumbura","Collège"],["École La Colombe Kinindo","Kinindo, Bujumbura","Primaire"]].forEach((s,i)=>{
  const id="ecole"+(i+1);d.schools.push({id,n:s[0],l:s[1],cur:"BIF",type:s[2],st:"Actif",eleves:i?0:8,demo:i===0});if(i)d.data[id]=EMPTY();U(id,"ADM-001","Admin","admin","Admin2026#")});
 U("ecole1","ENS-2024-001","Amine Benali","ens","Demo2026#");U("ecole1","SEC-2024-003","Sara Khelifi","sec","Demo2026#");U("ecole1","CMP-2024-002","Yacine Merabet","cmp","Demo2026#");
 ["Keza","Jean","Aline","Kevin","Diane","Éric","Grâce","Prosper"].forEach((pre,i)=>{const n=String(128+i);U("ecole1","ELV-2024-"+n,pre,"eleve","Demo2026#");U("ecole1","PAR-2024-"+n,"parent de "+pre,"parent","Demo2026#")});
 return d}
let db;try{db=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!db||!db.users)db=seed();
const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){}};
/* le super administrateur est toujours celui demandé */
db.users=db.users.filter(u=>u.role!=="super"||u.mat===SUPER_ID);
let sup=db.users.find(u=>u.role==="super");if(!sup){db.users.push({id:rnd(10),school:"*",mat:SUPER_ID,name:"Super Administrateur",role:"super",pw:SUPER_PW,must:false,ver:0})}else if(sup.pw!==SUPER_PW){sup.pw=SUPER_PW;sup.must=false;sup.ver=(sup.ver||0)+1}
persist();

const tok=u=>"proto."+u.id+"."+(u.ver||0);
const who=()=>{const[,id,v]=String(API.tok||"").split(".");return db.users.find(u=>u.id===id&&String(u.ver||0)===v)};
const avg=s=>{let t=0,c=0;for(const k in COEF){t+=(s.notes&&s.notes[k]||0)*COEF[k];c+=COEF[k]}return t/c};
function viewFor(u){if(u.role==="super")return null;const sc=db.schools.find(s=>s.id===u.school),d=db.data[u.school];if(!d)return sc&&sc.demo?null:EMPTY();
 if(u.role==="eleve"||u.role==="parent"){const m=u.role==="parent"?u.mat.replace(/^PAR/,"ELV"):u.mat,own=d.students.find(s=>s.mat===m);
  const rk=[...d.students].sort((a,b)=>avg(b)-avg(a)).findIndex(s=>s.mat===m)+1;
  return{students:own?[{...own,_rank:rk,_n:d.students.length}]:[],pays:own?d.pays.filter(p=>p.eid===own.id):[],trim:d.trim,classes:d.classes,staff:[],grades:{},locked:d.locked,fee:d.fee}}
 const{creds,...rest}=d;if(u.role==="admin")return{...rest,creds};
 if(u.role==="cmp")return{...rest,students:rest.students.map(s=>({...s,notes:{}})),grades:{},locked:{},staff:[]};
 return{...rest,pays:[],staff:[],log:(rest.log||[]).filter(l=>!/^Paiement/.test(l.t))}}
const session=u=>({token:tok(u),user:{nom:u.name,role:u.role,mat:u.mat,must:u.must,school:u.school,phone:u.phone||"",email:u.email||""},data:viewFor(u)});
function sync(sid,d){const cr=d.creds=d.creds||[];
 const add=(mat,name,role,ph,em)=>{let u=db.users.find(x=>x.school===sid&&x.mat===mat);const P=phoneOf(ph),M=mailOf(em);
  if(!u){const pw=rnd(10);u={id:rnd(10),school:sid,mat,name,role,pw,must:true,ver:0};db.users.push(u);cr.push({mat,name,pw})}if(P)u.phone=P;if(M)u.email=M};
 d.students.forEach(s=>{add(s.mat,s.pre,"eleve",s.tel,s.email);add(s.mat.replace(/^ELV/,"PAR"),"parent de "+s.pre,"parent",s.tel,s.email)});
 d.staff.forEach(p=>{const r={ENS:"ens",SEC:"sec",CMP:"cmp"}[String(p[2]).slice(0,3)];if(r)add(p[2],p[0],r,p[3],p[4])});
 const sc=db.schools.find(s=>s.id===sid);if(sc&&d.students.length)sc.eleves=d.students.length}
const ALLOW={admin:["students","pays","trim","staff","grades","classes","locked","fee","due","log"],sec:["students","classes","log"],cmp:["pays","log"],ens:["students","grades","locked","log"]};
function mkAdmin(sid,a){a=a||{};const n=db.users.filter(x=>x.school===sid&&x.role==="admin").length+1,pw=rnd(12);
 const u={id:rnd(10),school:sid,mat:"ADM-"+String(n).padStart(3,"0"),name:String(a.name||"").trim().slice(0,80)||"Responsable",role:"admin",pw,must:true,ver:0};
 const P=phoneOf(a.phone),M=mailOf(a.email);if(P)u.phone=P;if(M)u.email=M;db.users.push(u);return{u,pw}}

function route(p,m,b){
 const mat=String(b.mat||"").trim().toUpperCase();
 if(m==="GET"&&p==="/api/schools")return db.schools.map(({id,n,l,cur,type,st,eleves})=>({id,n,l,cur,type,st,eleves}));
 if(m==="POST"&&p==="/api/login"){const u=db.users.find(x=>x.mat===mat&&(x.school===b.school||x.role==="super"));
  if(!u||u.pw!==String(b.password||""))throw E("Matricule ou mot de passe incorrect.");
  if(roleOf(u.mat)!==u.role)throw E("Ce compte ne respecte pas la règle des matricules (préfixe et rôle). Contactez l’administrateur.");
  return session(u)}
 if(m==="POST"&&(p==="/api/login-device"||p==="/api/device"))throw E("La biométrie nécessite le serveur (version finale). Connectez-vous avec votre mot de passe.");
 if(m==="POST"&&p==="/api/forgot"){const u=db.users.find(x=>x.mat===mat&&x.school===b.school),out={message:"Mode prototype : aucun SMS ni e-mail n’est envoyé, le code s’affiche ici."};
  if(u){const code=String(Math.floor(Math.random()*1e6)).padStart(6,"0");db.resets=db.resets.filter(r=>r.uid!==u.id);db.resets.push({uid:u.id,code,exp:Date.now()+9e5});persist();out.code=code}return out}
 if(m==="POST"&&p==="/api/reset"){const u=db.users.find(x=>x.mat===mat&&x.school===b.school),r=u&&db.resets.find(x=>x.uid===u.id);
  if(!r||r.exp<Date.now()||String(b.code||"")!==r.code)throw E("Code invalide ou expiré.");
  if(!okPw(b.password,u.mat))throw E("Le mot de passe doit contenir au moins 8 caractères.");
  u.pw=b.password;u.must=false;u.ver=(u.ver||0)+1;db.resets=db.resets.filter(x=>x!==r);persist();return{ok:true}}
 const u=who();if(!u)throw E("Session expirée. Reconnectez-vous.");
 if(m==="GET"&&p==="/api/me")return session(u);
 if(m==="POST"&&p==="/api/password"){if(String(b.old||"")!==u.pw)throw E("Mot de passe actuel incorrect.");
  if(!okPw(b.password,u.mat))throw E("Le nouveau mot de passe doit contenir au moins 8 caractères.");
  u.pw=b.password;u.must=false;u.ver=(u.ver||0)+1;const d=db.data[u.school];if(d&&d.creds)d.creds=d.creds.filter(c=>c.mat!==u.mat);persist();return{ok:true,token:tok(u)}}
 if(m==="POST"&&p==="/api/contact"){if(String(b.password||"")!==u.pw)throw E("Mot de passe incorrect.");const P=phoneOf(b.phone),M=mailOf(b.email);
  if(b.phone&&!P)throw E("Numéro invalide. Exemple : +257 79 12 34 56.");if(b.email&&!M)throw E("Adresse e-mail invalide.");
  u.phone=P||undefined;u.email=M||undefined;persist();return{phone:P,email:M}}
 if(m==="POST"&&p==="/api/admin-reset"&&["admin","super"].includes(u.role)){const isS=u.role==="super",sid=isS?String(b.school||""):u.school,t=db.users.find(x=>x.school===sid&&x.mat===mat);
  if(!t||(isS?t.role!=="admin":t.role==="admin"))throw E(isS?"Administrateur introuvable pour cette école.":"Matricule introuvable dans votre école.");
  const pw=rnd(10);t.pw=pw;t.must=true;t.ver=(t.ver||0)+1;db.resets=db.resets.filter(x=>x.uid!==t.id);const d=db.data[sid];
  if(d&&!isS){d.creds=(d.creds||[]).filter(c=>c.mat!==t.mat);d.creds.push({mat:t.mat,name:t.name,pw})}persist();
  return{mat:t.mat,name:t.name,password:pw,creds:!isS&&d?d.creds:undefined}}
 if(m==="GET"&&p==="/api/data")return{data:viewFor(u)};
 if(m==="PUT"&&p==="/api/data"){const keys=ALLOW[u.role];if(!keys||u.must)throw E("Modification non autorisée pour votre rôle.");
  const d=db.data[u.school]=db.data[u.school]||EMPTY();
  for(const k of keys){if(b[k]===undefined)continue;const v=b[k],bad=k==="fee"?!(typeof v==="number"&&v>=0):k==="due"?!(typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)):["grades","locked"].includes(k)?(typeof v!=="object"||Array.isArray(v)||!v):!Array.isArray(v);if(bad)throw E("Données invalides : "+k);
   if(k==="log"){const old=d.log||[];d.log=[...v.filter(e=>e&&typeof e.t==="string"&&typeof e.d==="string"&&!old.some(o=>o.d===e.d&&o.t===e.t)).map(e=>({d:e.d.slice(0,40),t:e.t.slice(0,200)})),...old].slice(0,30);continue}
   d[k]=v}
  sync(u.school,d);persist();return{ok:true,creds:u.role==="admin"?d.creds:undefined}}
 if(u.role==="super"&&m==="POST"&&p==="/api/schools"){const n=String(b.n||"").trim(),l=String(b.l||"").trim();if(!n||!l||b.cur!=="BIF")throw E("Renseignez le nom et la localisation (devise : BIF).");
  const id="ecole"+rnd(6).toLowerCase();db.schools.push({id,n,l,cur:b.cur,type:String(b.type||"Primaire"),st:"Actif",eleves:0});db.data[id]=EMPTY();const a=mkAdmin(id,b.admin);persist();return{id,mat:a.u.mat,password:a.pw}}
 if(u.role==="super"&&m==="POST"&&p==="/api/admins"){const s=db.schools.find(x=>x.id===b.school);if(!s)throw E("École introuvable.");const a=mkAdmin(s.id,b);persist();return{mat:a.u.mat,password:a.pw,school:s.n}}
 if(u.role==="super"&&m==="PATCH"&&p.startsWith("/api/schools/")){const s=db.schools.find(x=>x.id===p.split("/").pop());if(!s)throw E("École introuvable.");if(["Actif","En pause"].includes(b.st))s.st=b.st;persist();return{ok:true}}
 throw E("Route inconnue.")}

api=async function(p,m="GET",b){return clone(route(p,m,clone(b)||{}))};
/* pas de serveur : les QR codes de reçu sont masqués */
document.addEventListener("error",e=>{if(e.target&&e.target.tagName==="IMG"&&/\/api\/qr/.test(e.target.src))e.target.style.display="none"},true);
const bd=document.createElement("div");bd.textContent="Mode prototype · données locales";
bd.style.cssText="position:fixed;top:calc(4px + env(safe-area-inset-top,0px));right:6px;z-index:99;font:600 11px system-ui,sans-serif;background:#f59e0b;color:#1b1b1b;padding:3px 9px;border-radius:999px;opacity:.9;pointer-events:none";
document.body.appendChild(bd);
})()}
