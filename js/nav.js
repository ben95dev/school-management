/* NAVIGATION : relie toutes les pages entre elles.
   - pile de pages : le bouton « Retour » revient à la page précédente (et le bouton retour du navigateur aussi)
   - liens profonds : #pay, #hist… s'ouvrent directement après connexion
   - actions contextuelles : depuis une fiche élève on peut encaisser, voir le bulletin, saisir des notes, générer une attestation
   Expose : goto(tab, contexte), deepLink(), fAct(s) et les ACTIONS go, back, fiche, cls, payfor, bullof, notesof, attof, hf2, allbull
   Utilise : S, TABS, MENU, render() */
const NAV={stack:[]},roots=()=>TABS[S.user.role].map(t=>t[0]);
function goto(tab,ctx){if(!S.user)return;
 if(roots().includes(tab)&&!ctx){NAV.stack=[];Object.assign(S,{bullFor:undefined,payFor:undefined,attPre:undefined})}else if(S.tab!==tab)NAV.stack.push(S.tab);
 S.tab=tab;S.receipt=null;if(ctx)Object.assign(S,ctx);try{history.pushState({sm:1},"","#"+tab);NAV.h=true}catch(e){}
 render();const m=document.querySelector("main");if(m)m.scrollTop=0}
function popTab(){S.tab=NAV.stack.pop()||roots()[0];S.receipt=null;render()}
function deepLink(){const h=location.hash.slice(1);return[...roots(),...(MENU[S.user.role]||[]).map(x=>x[0]),"compte"].includes(h)?h:null}
window.addEventListener("popstate",()=>{if(S.user&&!S.user.must)popTab()});
document.addEventListener("keydown",e=>{const t=e.target;if((e.key==="Enter"||e.key===" ")&&t.getAttribute&&t.getAttribute("role")==="button"&&t.dataset.a){e.preventDefault();t.click()}});
ACTIONS.go=v=>goto(v);
ACTIONS.back=()=>popTab();
ACTIONS.fiche=v=>goto("fiche",{sel:+v});
ACTIONS.cls=v=>{S.cls=v;goto("eleves",{})};
ACTIONS.payfor=v=>goto("pay",{payFor:+v});
ACTIONS.bullof=v=>goto("bull",{bullFor:+v});
ACTIONS.allbull=()=>{S.bullFor=undefined;render()};
ACTIONS.notesof=v=>goto("notes",{cls:S.students[+v].cls});
ACTIONS.attof=v=>goto("attest",{attPre:+v,att:null});
ACTIONS.hf2=v=>goto("hist",{hf:v});
function fAct(s){const R=S.user.role,b=(a,t)=>`<button class="btn alt" data-a="${a}" data-v="${s.id}">${t}</button>`;
return `<div class="card"><b>Actions rapides</b>${["admin","cmp"].includes(R)?b("payfor","Enregistrer un paiement"):""}${["admin","ens","sec"].includes(R)?b("bullof","Voir le bulletin"):""}${["admin","ens"].includes(R)?b("notesof","Saisir ses notes"):""}${["admin","sec"].includes(R)?b("attof","Générer une attestation"):""}<a class="btn alt" style="display:block;text-align:center;text-decoration:none" href="tel:${String(s.tel||"").replace(/\s/g,"")}">Appeler le parent</a></div>`}
