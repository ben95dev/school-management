/* VUE TABLEAU DE BORD : élèves, paiements reçus, en attente, en retard, dernières activités, classes.
   Expose : home()   Utilise : S, status, paidBy, total, fmt (utils), CLASSES, COLORS */
function home() {
   const L = S.students.map(s => status(paidBy(s.id))), n = k => L.filter(x => x === k).length;
   return `<div class="grid2"><div class="card"><span class="mute">Élèves</span><div class="big">${S.students.length}</div></div><div class="card"><span class="mute">Paiements reçus</span><div class="big" style="font-size:19px">${fmt(total())}</div></div>
<div class="card"><span class="mute">Paiements en attente</span><div class="big" style="color:var(--warn)">${n("En attente")}</div><span class="mute">élèves</span></div><div class="card"><span class="mute">En retard</span><div class="big" style="color:var(--bad)">${n("En retard")}</div><span class="mute">élèves</span></div></div>
<button class="btn" data-a="go" data-v="eleves">Gérer les élèves</button>
<div class="card" style="margin-top:12px"><b>Dernières activités</b>${(S.log || []).slice(0, 5).map(a => `<div class="row" style="cursor:default"><span class="grow"><b style="font-weight:600">${a.t}</b><span class="mute">${a.d}</span></span></div>`).join("") || `<p class="mute">Aucune activité pour l’instant.</p>`}</div>
<h3>Mes classes</h3><div class="card">${CLASSES.map((c, i) => `<button class="row" data-a="cls" data-v="${c}"><span class="av" style="background:${COLORS[i % 6]}">${c.slice(0, 2)}</span><span class="grow"><b>${c}</b><span class="mute">${S.students.filter(s => s.cls === c).length} élèves</span></span>›</button>`).join("")}</div>`
}
