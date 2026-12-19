/* VUE CLASSES : créer une classe et suivre les effectifs.
   Expose : VIEWS.classes, ACTIONS.addclass
   Utilise : S.classes, CLASSES (config), toast (utils) */
VIEWS.classes = () => backBtn() + `<div class="card"><h3 style="margin:0">Créer une classe</h3>
<label for="cn">Nom de la classe</label><input id="cn" placeholder="Ex : 4ème A">
<div class="grid2"><div><label for="cv">Niveau</label><select id="cv"><option>Primaire</option><option>Collège</option><option>Lycée</option></select></div><div><label for="ca">Année scolaire</label><input id="ca" value="2026 - 2027"></div></div>
<label for="ct">Enseignant titulaire</label><input id="ct" placeholder="Ex : Mme Khelifi">
<button class="btn" data-a="addclass">Créer la classe</button></div>
<div class="card"><b>Liste des classes</b> <span class="pill" style="float:right">${S.classes.length} classes</span>${S.classes.map((c, i) => `<div class="row" style="cursor:default"><span class="av" style="background:${COLORS[i % 6]};font-size:11px">${c.nom.slice(0, 3)}</span><span class="grow"><b>${c.nom}</b><span class="mute">${c.niv} · ${c.tit}</span></span><span class="pill">${S.students.filter(s => s.cls === c.nom).length} élèves</span></div>`).join("")}</div>`;
ACTIONS.addclass = () => {
   const g = i => document.getElementById(i).value.trim(), n = g("cn");
   if (!n) { toast("Saisissez le nom de la classe."); return } if (CLASSES.includes(n)) { toast("Cette classe existe déjà."); return }
   CLASSES.push(n); S.classes.push({ nom: n, niv: g("cv"), an: g("ca"), tit: g("ct") || "—" }); logAct("Classe créée : " + n); toast("Classe " + n + " créée.")
};
