/* VUES GESTION : finances, trimestres, personnel.
   Expose : fin(), plus()
   Utilise : S, fmt, total */
function fin(){const by={};S.pays.forEach(p=>by[p.mode]=(by[p.mode]||0)+p.montant);
return `<div class="card"><span class="mute">Total encaissé</span><div class="big">${fmt(total())}</div></div><div class="card"><b>Par mode de paiement</b>${Object.keys(by).length?Object.entries(by).map(([k,v])=>`<div style="margin-top:10px">${k}<b style="float:right">${fmt(v)}</b><div class="bar"><i style="width:${v/total()*100}%"></i></div></div>`).join(""):`<p class="mute">Enregistrez un paiement pour voir la répartition.</p>`}</div>`}

function plus(){
return `${menuCard()}<div class="card"><b>Trimestres</b>${S.trim.map((t,i)=>`<div class="row" style="cursor:default"><span class="grow"><b>${t.n}</b><span class="mute">${t.d}</span></span><span class="pill ${t.s==="Ouvert"?"ok":t.s==="Clôturé"?"":"warn"}">${t.s}</span>${S.user.role==="admin"&&t.s!=="Clôturé"?`<button class="pill" style="border:0;cursor:pointer" data-a="trim" data-v="${i}">${t.s==="Ouvert"?"Clôturer":"Ouvrir"}</button>`:""}</div>`).join("")}</div>
${S.user.role==="admin"?`<div class="card"><b>Personnel</b>${S.staff.map(p=>`<div class="row" style="cursor:default"><span class="grow"><b>${p[0]}</b><span class="mute">${p[2]}</span></span><span class="pill">${p[1]}</span><button class="pill" style="border:0;cursor:pointer" data-a="adminreset" data-v="${p[2]}">Réinitialiser</button></div>`).join("")}
<label for="sn">Nom complet</label><input id="sn" placeholder="Ex : Amine Benali"><label for="sp">Téléphone (pour recevoir les codes)</label><input id="sp" inputmode="tel" placeholder="+257 79 00 00 00"><label for="se">E-mail (facultatif)</label><input id="se" type="email"><label for="sr">Rôle</label><select id="sr"><option>Enseignant</option><option>Secrétariat</option><option>Comptable</option></select><button class="btn" data-a="addstaff">Créer le compte</button></div>`:""}`}
