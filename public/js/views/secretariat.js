/* VUES SECRÉTARIAT : dossiers, attestations officielles, listes de présence à imprimer.
   Expose : VIEWS.dossiers, VIEWS.attest, VIEWS.listes, ACTIONS.genatt
   Utilise : S.students, S.school, today, ini (utils), ACTIONS.print */
const complet = s => s.parent !== "—" && s.tel !== "—";
VIEWS.dossiers = () => {
   const ok = S.students.filter(complet).length;
   return backBtn() + `<div class="card"><span class="mute">Dossiers complets</span><div class="big">${ok} / ${S.students.length}</div><div class="bar"><i style="width:${S.students.length ? ok / S.students.length * 100 : 0}%"></i></div></div>
<div class="card">${S.students.map(s => `<button class="row" data-a="fiche" data-v="${s.id}"><span class="av" style="background:${COLORS[s.id % 6]}">${ini(s)}</span><span class="grow"><b>${s.nom} ${s.pre}</b><span class="mute">${s.cls} · ${s.mat}</span></span><span class="pill ${complet(s) ? "ok" : "warn"}">${complet(s) ? "Complet" : "Incomplet"}</span></button>`).join("")}</div>`
};
const ATT = { Inscription: "est régulièrement inscrit(e)", Scolarité: "poursuit régulièrement sa scolarité", Divers: "est connu(e) de notre établissement" };
VIEWS.attest = () => {
   const a = S.att, s = a && S.students[a.sid];
   return backBtn() + `<div class="card"><h3 style="margin:0">Générer une attestation</h3><label for="as">Élève</label><select id="as">${S.students.map(x => `<option value="${x.id}" ${a && a.sid === x.id ? "selected" : ""}>${x.nom} ${x.pre} — ${x.cls}</option>`).join("")}</select>
<label for="at">Type</label><select id="at">${Object.keys(ATT).map(k => `<option ${a && a.type === k ? "selected" : ""}>${k}</option>`).join("")}</select><button class="btn" data-a="genatt">Générer en 1 clic</button></div>` +
      (a ? `<div class="card doc"><h3>Attestation de ${a.type.toLowerCase()}</h3><p class="mute" style="text-align:center">N° ${a.no} · ${S.school.n}</p><p>Je soussigné, chef de l’établissement ${S.school.n} (${S.school.l}), atteste que l’élève <b>${s.nom} ${s.pre}</b>, matricule ${s.mat}, ${ATT[a.type]} en classe de ${s.cls}, année scolaire 2026 - 2027.</p><p>Fait à ${S.school.l.split(",")[0]}, le ${a.date}.</p><p style="text-align:right">La direction</p></div><button class="btn" data-a="print">Imprimer l’attestation</button>` : "")
};
ACTIONS.genatt = () => { S.attn = (S.attn || 0) + 1; S.att = { sid: +document.getElementById("as").value, type: document.getElementById("at").value, date: today(), no: "ATT-2026-" + String(S.attn).padStart(3, "0") }; render() };
VIEWS.listes = () => {
   const c = S.cls === "Tous" ? CLASSES[0] : S.cls, ss = S.students.filter(s => s.cls === c);
   return backBtn() + `<div class="chips">${CLASSES.map(x => `<button class="${x === c ? "on" : ""}" data-a="cls2" data-v="${x}">${x}</button>`).join("")}</div>
<div class="card"><b>Liste de présence — ${c}</b><div style="overflow-x:auto;margin-top:8px"><table class="t"><tr><th>Élève</th><th>Matricule</th><th>L</th><th>M</th><th>M</th><th>J</th><th>V</th></tr>${ss.map(s => `<tr><td>${s.nom} ${s.pre}</td><td>${s.mat}</td><td></td><td></td><td></td><td></td><td></td></tr>`).join("") || `<tr><td colspan="7">Aucun élève dans cette classe.</td></tr>`}</table></div></div><button class="btn" data-a="print">Imprimer la liste</button>`
};
