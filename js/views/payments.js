/* VUE PAIEMENTS : formulaire, reçu, historique.
   Expose : pay()
   Utilise : S, fmt, today, total */
function pay(){
if(S.receipt){const r=S.receipt;return `<div class="card" style="text-align:center"><span class="av" style="background:var(--ok);margin:0 auto 6px;width:56px;height:56px;font-size:26px">✓</span><h3 style="margin:0">Paiement réussi</h3><span class="mute">Merci ! Votre reçu est prêt.</span></div>
<div class="card receipt"><b>${S.school.n}</b><div class="mute">${S.school.l} · N° ${r.no}</div><div style="text-align:center;margin:8px 0"><img alt="QR code de vérification du reçu" width="110" height="110" src="${API_BASE}/api/qr?text=${encodeURIComponent((API_BASE||location.origin)+"/verify/"+S.school.id+"/"+r.no)}"><div class="mute">Scannez pour vérifier ce reçu</div></div><dl><div><dt>Élève</dt><dd>${r.nom}</dd></div><div><dt>Date</dt><dd>${r.date}</dd></div><div><dt>Mode</dt><dd>${r.mode}</dd></div><div><dt>Bordereau</dt><dd>${r.bord||"—"}</dd></div></dl><div class="big" style="text-align:right">${fmt(r.montant)}</div></div>
<button class="btn" data-a="print">Imprimer le reçu</button><button class="btn alt" data-a="share">Partager le reçu</button><button class="btn alt" data-a="fiche" data-v="${r.eid}">Voir la fiche de l’élève</button>${["admin","cmp"].includes(S.user.role)?`<button class="btn alt" data-a="go" data-v="hist">Suivi des paiements</button>`:""}<button class="btn alt" data-a="newpay">Nouvelle transaction</button>`}
const canPay=["admin","cmp"].includes(S.user.role);
const hist=myPays().length?myPays().slice().reverse().map(p=>`<div class="row" style="cursor:default"><span class="grow"><b>${p.nom}</b><span class="mute">${p.date} · ${p.mode}</span></span><b>${fmt(p.montant)}</b></div>`).join(""):`<p class="mute">Aucun paiement pour l’instant.</p>`;
if(!canPay)return `<div class="card"><b>Historique des paiements</b>${hist}</div>`;
return `<div class="card"><span class="mute">Solde collecté</span><div class="big">${fmt(total())}</div></div>
<div class="card"><label for="pe" style="margin-top:0">Élève</label><select id="pe">${S.students.map(s=>`<option value="${s.id}" ${s.id===S.payFor?"selected":""}>${s.nom} ${s.pre} — ${s.cls}</option>`).join("")}</select>
<label for="pa">Montant (${S.school.cur})</label><input id="pa" inputmode="numeric" value="${S.amount}">
<div class="chips" style="margin-top:8px">${[25000,50000,150000].map(v=>`<button class="${S.amount==v?"on":""}" data-a="amt" data-v="${v}">${fmt(v).replace(" "+S.school.cur,"")}</button>`).join("")}</div>
<label>Mode de paiement</label><div class="seg">${["Banque","Mobile Money","Espèces"].map(m=>`<button class="${S.mode===m?"on":""}" data-a="mode" data-v="${m}">${m}</button>`).join("")}</div>
<label for="pb">Numéro de bordereau</label><input id="pb" placeholder="Ex : BORD-2026-0847">
<p class="mute">Date : ${today()}</p><button class="btn" data-a="dopay">Enregistrer et générer le reçu</button></div>
<button class="btn alt" data-a="go" data-v="hist">Suivi : Payé · En attente · En retard</button><div class="card"><b>Historique</b>${hist}</div>`}
