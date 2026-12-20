/* VUES NOTES : saisie par matière et bulletin avec rang.
   Expose : notes(), bulletin()
   Utilise : S, CLASSES, COEF, COLORS, ini, avg, rank */
function notes(){const list=S.students.filter(s=>S.cls==="Tous"||s.cls===S.cls);
const vals=list.map(s=>S.grades[s.id+S.matiere]).filter(v=>v!==undefined&&v!=="");
const m=vals.length?(vals.reduce((a,b)=>a+ +b,0)/vals.length).toFixed(2).replace(".",","):"—";
return `<div class="card"><label for="nm" style="margin-top:0">Matière</label><select id="nm">${Object.keys(COEF).map(k=>`<option ${k===S.matiere?"selected":""}>${k}</option>`).join("")}</select>
<label>Type d’évaluation</label><div class="seg">${["Interrogation","Devoir","Examen"].map(t=>`<button class="${S.type===t?"on":""}" data-a="type" data-v="${t}">${t}</button>`).join("")}</div>
<label>Classe</label><div class="chips">${["Tous",...CLASSES].map(c=>`<button class="${S.cls===c?"on":""}" data-a="cls2" data-v="${c}">${c}</button>`).join("")}</div></div>
<div class="card"><b>${list.length} élèves</b> <span class="pill ok" style="float:right">Moyenne saisie : ${m}</span>${list.map(s=>`<div class="row" style="cursor:default"><span class="av" style="background:${COLORS[s.id%6]}">${ini(s)}</span><span class="grow"><b>${s.nom} ${s.pre}</b><span class="mute">${s.mat}</span></span><input class="note" data-g="${s.id}" inputmode="decimal" placeholder="--" aria-label="Note de ${s.pre} sur 20" value="${S.grades[s.id+S.matiere]??""}"></div>`).join("")}</div>
<button class="btn" data-a="valnotes">Valider les notes</button><button class="btn alt" data-a="go" data-v="valid">Passer à la validation des bulletins</button>`}

function bulletin(){
const list=["eleve","parent"].includes(S.user.role)?[myStudent()]:(S.bullFor!==undefined&&S.students[S.bullFor]?[S.students[S.bullFor]]:S.students);
return backBtn()+(S.bullFor!==undefined&&!["eleve","parent"].includes(S.user.role)?`<button class="btn alt" data-a="allbull">Voir tous les bulletins</button>`:"")+`<button class="btn alt" data-a="print">Imprimer le bulletin</button>`+list.map(s=>`<div class="card"><div style="display:flex;justify-content:space-between"><div><b>${s.nom} ${s.pre}</b><div class="mute">${s.cls} · Trimestre 1</div></div><span class="pill ok">${rank(s)}${rank(s)===1?"er":"ème"} sur ${s._n||S.students.length}</span></div>
<table style="width:100%;border-collapse:collapse;margin-top:8px;font-size:14px"><tr class="mute"><td>Matière</td><td>Note</td><td>Coef.</td></tr>${Object.entries(s.notes).map(([k,v])=>`<tr><td style="padding:5px 0">${k}</td><td>${v.toFixed(2).replace(".",",")}</td><td>${COEF[k]}</td></tr>`).join("")}</table>
<div class="big" style="color:var(--b1)">${avg(s).toFixed(2).replace(".",",")} / 20</div></div>`).join("")}
