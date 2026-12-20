/* VUES ÉLÈVES : liste filtrée, fiche détaillée, formulaire d'inscription.
   Expose : eleves(), fiche(), newStudent()
   Utilise : S, CLASSES, COLORS, ini, avg, fmt */
function eleves(){
const list=S.students.filter(s=>(S.cls==="Tous"||s.cls===S.cls)&&(s.nom+" "+s.pre+s.mat).toLowerCase().includes(S.q.toLowerCase()));
return `<input id="q" placeholder="Rechercher par nom ou matricule…" value="${S.q}">
<div class="chips" style="margin-top:10px">${["Tous",...CLASSES].map(c=>`<button class="${S.cls===c?"on":""}" data-a="cls2" data-v="${c}">${c}</button>`).join("")}</div>
<div class="card">${list.length?list.map(s=>`<button class="row" data-a="fiche" data-v="${s.id}"><span class="av" style="background:${COLORS[s.id%6]}">${ini(s)}</span><span class="grow"><b>${s.nom} ${s.pre}</b><span class="mute">${s.cls} · ${s.mat}</span></span>${seesPay()?`<span class="pill ${pillOf(status(paidBy(s.id)))}">${status(paidBy(s.id))}</span>`:""}</button>`).join(""):`<p class="mute">Aucun élève ne correspond. Modifiez la recherche ou la classe.</p>`}</div>
${["admin","sec"].includes(S.user.role)?`<button class="btn" data-a="go" data-v="new">Ajouter un élève</button>`:""}`}

function fiche(){const s=S.students[S.sel];const ps=S.pays.filter(p=>p.eid===s.id);
return `<button class="back" data-a="back">‹ Retour</button>
<div class="card" style="text-align:center"><span class="av" style="background:${COLORS[s.id%6]};width:72px;height:72px;margin:0 auto 8px;font-size:24px">${ini(s)}</span><h2 style="margin:0">${s.nom} ${s.pre}</h2><span class="pill">${s.cls}</span> <span class="pill ok">${s.sexe}</span><p class="mute">Matricule : ${s.mat}</p></div>
<div class="card"><b>Parent / tuteur</b><p class="mute" style="margin:4px 0 0">${s.parent} · ${s.tel}</p></div>${fAct(s)}
${S.user.role==="cmp"?"":`<div class="card"><b>Notes</b>${Object.entries(s.notes).map(([k,v])=>`<div style="margin-top:10px">${k} <b style="float:right">${v.toFixed(2).replace(".",",")}/20</b><div class="bar"><i style="width:${v*5}%"></i></div></div>`).join("")}<p class="mute">Moyenne générale : <b>${avg(s).toFixed(2).replace(".",",")}/20</b></p></div>`}
${!seesPay()?"":`<div class="card"><b>Paiements</b>${ps.length?ps.map(p=>`<div class="row" style="cursor:default"><span class="grow"><b>${fmt(p.montant)}</b><span class="mute">${p.date} · ${p.mode}</span></span><span class="pill ok">Payé</span></div>`).join(""):`<p class="mute">Aucun paiement enregistré pour cet élève.</p>`}</div>`}`+(S.user.role==="admin"?`<div class="card"><b>Mot de passe oublié ?</b><p class="mute">Remet le compte à l’état initial avec un mot de passe provisoire à transmettre.</p><button class="btn alt" data-a="adminreset" data-v="${s.mat}">Réinitialiser le compte de l’élève</button><button class="btn alt" data-a="adminreset" data-v="${s.mat.replace("ELV","PAR")}">Réinitialiser le compte du parent</button></div>`:"")}

function newStudent(){
return `<button class="back" data-a="back">‹ Annuler</button><div class="card"><h3 style="margin:0">Nouvel élève</h3>
<label for="n1">Nom</label><input id="n1" placeholder="Ex : Niyonzima"><label for="n2">Prénom</label><input id="n2" placeholder="Ex : Keza">
<label for="n3">Sexe</label><select id="n3"><option>Fille</option><option>Garçon</option></select>
<label for="n4">Classe</label><select id="n4">${CLASSES.map(c=>`<option>${c}</option>`).join("")}</select>
<label for="n5">Nom du parent</label><input id="n5" placeholder="Ex : Mme Niyonzima"><label for="n6">Téléphone du parent</label><input id="n6" placeholder="+257 79 00 00 00" inputmode="tel"><label for="n7">E-mail du parent (facultatif)</label><input id="n7" type="email" inputmode="email">
<p class="mute">Matricule généré automatiquement : <b>ELV-2026-${String(S.students.length+1).padStart(3,"0")}</b></p><button class="btn" data-a="addstu">Enregistrer l’élève</button></div>`}
