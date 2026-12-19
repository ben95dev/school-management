/* VUE ACCUEIL : statistiques, classes, trimestre en cours.
   Expose : home()
   Utilise : S, CLASSES, COLORS, fmt, total */
function home() {
   const cur = S.trim.find(t => t.s === "Ouvert");
   return `<div class="grid2"><div class="card"><span class="mute">Élèves</span><div class="big">${S.students.length}</div><span class="pill ok">↑ 12 % ce trimestre</span></div>
<div class="card"><span class="mute">Paiements reçus</span><div class="big" style="font-size:19px">${fmt(total())}</div><span class="pill ok">${S.pays.length} transaction(s)</span></div></div>
<button class="btn" data-a="go" data-v="eleves">Gérer les élèves</button>
<h3>Mes classes</h3><div class="card">${CLASSES.map((c, i) => `<button class="row" data-a="cls" data-v="${c}"><span class="av" style="background:${COLORS[i]}">${c.slice(0, 2)}</span><span class="grow"><b>${c}</b><span class="mute">${S.students.filter(s => s.cls === c).length} élèves</span></span>›</button>`).join("")}</div>
<div class="card"><b>${cur ? cur.n : "Aucun trimestre ouvert"}</b><div class="mute">${cur ? cur.d : ""}</div><div class="bar"><i style="width:68%"></i></div><span class="mute">68 % écoulé</span></div>`
}
