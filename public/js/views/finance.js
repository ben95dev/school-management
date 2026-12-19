/* VUES FINANCES : historique des paiements (qui a payé) et rapports (encaissé, retards, taux).
   Expose : VIEWS.hist, VIEWS.rapports, ACTIONS.hf, remind, csv
   Utilise : paidBy, status, total, fmt (utils), FEE (config), S.students, S.pays */
const rows = () => S.students.map(s => ({ s, p: paidBy(s.id), st: status(paidBy(s.id)) }));
VIEWS.hist = () => {
   const L = rows(), f = S.hf || "Tous", list = L.filter(x => f === "Tous" || x.st === f), reste = L.reduce((a, x) => a + Math.max(0, FEE - x.p), 0);
   return backBtn() + `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px">${[["Payé", "ok"], ["En attente", "warn"], ["En retard", "bad"]].map(k => `<div class="card" style="margin:0;padding:10px"><span class="mute">${k[0]}</span><div class="big" style="color:var(--${k[1]})">${L.filter(x => x.st === k[0]).length}</div><span class="mute">élèves</span></div>`).join("")}</div>
<div class="card"><span class="mute">Reste à recouvrer (frais attendus : ${fmt(FEE)} par élève)</span><div class="big">${fmt(reste)}</div></div>
<div class="chips">${["Tous", "Payé", "En attente", "En retard"].map(c => `<button class="${f === c ? "on" : ""}" data-a="hf" data-v="${c}">${c}</button>`).join("")}</div>
<div class="card">${list.length ? list.map(x => `<div class="row" style="cursor:default"><span class="av" style="background:${COLORS[x.s.id % 6]}">${ini(x.s)}</span><span class="grow"><b>${x.s.nom} ${x.s.pre}</b><span class="mute">${x.s.cls} · ${fmt(x.p)} versés</span></span><span style="text-align:right"><span class="pill ${pillOf(x.st)}">${x.st}</span>${x.st !== "Payé" ? `<br><button class="pill" style="border:0;cursor:pointer;margin-top:4px" data-a="remind" data-v="${x.s.id}">Rappeler</button>` : ""}</span></div>`).join("") : `<p class="mute">Aucun élève dans cette catégorie.</p>`}</div>
<button class="btn" data-a="csv">Exporter la liste (CSV)</button>`};
ACTIONS.hf = v => { S.hf = v; render() };
ACTIONS.remind = v => { const s = S.students[+v]; toast("Rappel envoyé à " + s.parent + " (" + s.tel + ").") };
ACTIONS.csv = () => {
   const r = [["Élève", "Classe", "Versé", "Statut"], ...rows().map(x => [x.s.nom + " " + x.s.pre, x.s.cls, x.p, x.st])];
   const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + r.map(l => l.join(";")).join("\n")], { type: "text/csv" })); a.download = "paiements.csv"; a.click(); toast("Fichier paiements.csv créé.")
};
VIEWS.rapports = () => {
   const due = S.students.length * FEE, t = total(), taux = due ? Math.round(Math.min(t, due) / due * 100) : 0;
   const bc = CLASSES.map(c => { const ss = S.students.filter(s => s.cls === c), d = ss.length * FEE, p = ss.reduce((a, s) => a + Math.min(paidBy(s.id), FEE), 0); return [c, d ? Math.round(p / d * 100) : 0, p] });
   const late = rows().filter(x => x.st !== "Payé"), by = {}; S.pays.forEach(p => by[p.mode] = (by[p.mode] || 0) + p.montant);
   return backBtn() + `<div class="grid2"><div class="card" style="background:linear-gradient(135deg,#1747e6,#2a7bff);color:#fff;border:0"><span style="opacity:.85">Total encaissé</span><div class="big" style="font-size:19px">${fmt(t)}</div></div><div class="card"><span class="mute">Reste à payer</span><div class="big" style="font-size:19px">${fmt(Math.max(0, due - t))}</div></div></div>
<div class="card"><span class="mute">Taux de recouvrement (objectif 90 %)</span><div class="big">${taux} %</div><div class="bar"><i style="width:${taux}%"></i></div></div>
<div class="card"><b>Par classe</b>${bc.map(c => `<div style="margin-top:10px">${c[0]}<b style="float:right">${c[1]} % · ${fmt(c[2])}</b><div class="bar"><i style="width:${c[1]}%"></i></div></div>`).join("")}</div>
<div class="card"><b>Par mode de paiement</b>${Object.keys(by).length ? Object.entries(by).map(([k, v]) => `<div style="margin-top:10px">${k}<b style="float:right">${fmt(v)}</b><div class="bar"><i style="width:${v / t * 100}%"></i></div></div>`).join("") : `<p class="mute">Enregistrez un paiement pour voir la répartition.</p>`}</div>
<div class="card"><b>Élèves en retard</b> <span class="pill bad" style="float:right">${late.length} élèves</span>${late.map(x => `<div class="row" style="cursor:default"><span class="grow"><b>${x.s.nom} ${x.s.pre}</b><span class="mute">${x.s.cls} · reste ${fmt(FEE - x.p)}</span></span><a class="pill" href="tel:${String(x.s.tel || "").replace(/\s/g, "")}">Appeler</a></div>`).join("")}</div>
<button class="btn" data-a="print">Exporter en PDF (impression)</button>`};
