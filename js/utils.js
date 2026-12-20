/* OUTILS : formatage et calculs réutilisés par les vues.
   Expose : fmt, today, ini, app, toast, role, avg, rank, total
   Utilise : S (state.js), COEF (config.js), render (app.js) */
const fmtN=n=>new Intl.NumberFormat("fr-FR").format(n);
const fmt=n=>fmtN(n)+" "+S.school.cur;
const today=()=>new Date().toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"});
const ini=s=>s.nom[0]+s.pre[0];
const $=h=>h;const app=document.getElementById("app");
function toast(t){S.toast=t;render();setTimeout(()=>{S.toast="";render()},2200)}
/* RÈGLE DES MATRICULES : le préfixe détermine le rôle.
   ENS enseignant · SEC secrétariat · CMP comptable · ELV élève · PAR parent · SUP super administrateur · autre = administrateur.
   (Le serveur applique la même règle ; l'identifiant du super administrateur défini dans SUPER_ID est reconnu aussi.) */
const ROLE_RULE="ENS enseignant · SEC secrétariat · CMP comptable · ELV élève · PAR parent · SUP super administrateur · autre = administrateur";
const tabOf=(m,cur)=>{const r=role(m);return r==="super"?"sup":r==="eleve"||r==="parent"?"el":["ens","sec","cmp"].includes(r)?"pers":cur==="sup"?"sup":"pers"};
function role(m){m=(m||"").toUpperCase();return m.startsWith("SUP")?"super":m.startsWith("PAR")?"parent":m.startsWith("ELV")?"eleve":m.startsWith("ENS")?"ens":m.startsWith("SEC")?"sec":m.startsWith("CMP")?"cmp":"admin"}
function avg(s){let t=0,c=0;for(const k in COEF){t+=((s.notes&&s.notes[k])||0)*COEF[k];c+=COEF[k]}return t/c}
function rank(s){if(s._rank)return s._rank;return [...S.students].sort((a,b)=>avg(b)-avg(a)).findIndex(x=>x.id===s.id)+1}
function total(){return S.pays.reduce((a,p)=>a+p.montant,0)}

/* Aides partagées par les nouvelles vues */
const paidBy=id=>S.pays.filter(p=>p.eid===id).reduce((a,p)=>a+p.montant,0);
const status=p=>p>=FEE?"Payé":(p>0||new Date()<=new Date(S.due+"T23:59:59"))?"En attente":"En retard";
const pillOf=st=>st==="Payé"?"ok":st==="En attente"?"warn":"bad";
const dec=n=>n.toFixed(2).replace(".",",");
function myStudent(){const m=S.user.mat||"";const t=S.user.role==="parent"?m.replace(/^PAR/,"ELV"):m;return S.students.find(s=>s.mat===t)||S.students[0]}
function myPays(){return ["eleve","parent"].includes(S.user.role)?S.pays.filter(p=>p.eid===myStudent().id):S.pays}
function backBtn(){const T=TABS[S.user.role];if(T.some(t=>t[0]===S.tab)&&!NAV.stack.length)return"";return `<button class="back" data-a="back">‹ Retour</button>`}
function menuCard(){const m=MENU[S.user.role];if(!m)return"";return `<div class="card"><b>Raccourcis</b>${m.map(x=>`<button class="row" data-a="go" data-v="${x[0]}"><span class="grow"><b>${x[1]}</b><span class="mute">${x[2]}</span></span>›</button>`).join("")}</div>`}
ACTIONS.print=()=>window.print();
function logAct(t){S.log=[{d:new Date().toLocaleString("fr-FR",{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"}),t},...(S.log||[])].slice(0,30)}
ACTIONS.share=async()=>{const r=S.receipt,t=`Reçu ${r.no} — ${S.school.n}\n${r.nom} · ${fmt(r.montant)} · ${r.mode} · ${r.date}\n${API_BASE||location.origin}/verify/${S.school.id}/${r.no}`;
 try{if(navigator.share){await navigator.share({title:"Reçu de paiement",text:t});return}await navigator.clipboard.writeText(t);toast("Reçu copié : collez-le dans WhatsApp ou un SMS.")}catch(e){if(e.name!=="AbortError")toast("Partage impossible sur cet appareil.")}};
const seesPay=()=>["admin","cmp","eleve","parent"].includes(S.user.role);
