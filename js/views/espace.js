/* VUE ESPACE ÉLÈVE / PARENT : moyenne, rang, notes et situation des paiements de l'enfant.
   Expose : VIEWS.moi
   Utilise : myStudent, paidBy, status, avg, rank, dec (utils), FEE */
VIEWS.moi=()=>{const s=myStudent(),a=avg(s),p=paidBy(s.id),st=status(p),par=S.user.role==="parent",r=rank(s);
return `<div class="card" style="background:linear-gradient(135deg,#1747e6,#6d3df0);color:#fff;border:0"><span style="opacity:.85">${par?"Moyenne générale de mon enfant":"Ma moyenne générale"}</span><div class="big">${dec(a)} / 20</div><span>Rang : ${r}${r===1?"er":"ème"} sur ${s._n||S.students.length}</span></div>
<div class="card"><b>${s.nom} ${s.pre}</b><div class="mute">${s.cls} · ${s.mat}</div></div>
<div class="card"><b>${par?"Notes de mon enfant":"Mes notes"}</b>${Object.entries(s.notes).map(([k,v])=>`<div style="margin-top:10px">${k} <span class="pill">coef. ${COEF[k]}</span><b style="float:right">${dec(v)} / 20</b><div class="bar"><i style="width:${v*5}%"></i></div></div>`).join("")}</div>
<div class="card"><b>Paiements</b> <span class="pill ${pillOf(st)}" style="float:right">${st==="Payé"?"À jour":st}</span><p class="mute">Versé : ${fmt(p)}${st==="Payé"?"":" · Reste à payer : "+fmt(FEE-p)}</p></div>
<button class="btn" data-a="go" data-v="bull">Voir et imprimer le bulletin</button><button class="btn alt" data-a="go" data-v="pay">Voir mes paiements</button>`};
