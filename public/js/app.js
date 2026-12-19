/* POINT D'ENTRÉE : choisit la vue selon S.tab, branche les événements, démarre.
   Expose : render()
   Utilise : toutes les vues, S, TABS, utils */
function render() {
   save();
   const act = document.activeElement && document.activeElement.id, pos = act && document.activeElement.selectionStart;
   if (!S.user || S.user.must) { app.innerHTML = loginView(); return }
   const views = { home, eleves, fiche, new: newStudent, pay, notes, bull: bulletin, fin, plus, ...VIEWS };
   const tabs = TABS[S.user.role];
   app.innerHTML = header() + `<main>${views[S.tab]()}</main><nav class="tabs" aria-label="Navigation">${tabs.map(t => `<button class="${S.tab === t[0] ? "on" : ""}" data-a="go" data-v="${t[0]}"><span class="i" aria-hidden="true">${t[1]}</span>${t[2]}</button>`).join("")}</nav>${S.toast ? `<div class="toast" role="status">${S.toast}</div>` : ""}`;
   if (act === "q") { const e = document.getElementById("q"); e.focus(); e.setSelectionRange(pos, pos) }
}

app.addEventListener("input", e => {
   const t = e.target;
   if (t.id === "q") { S.q = t.value; render() }
   if (t.dataset.g !== undefined) { S.grades[t.dataset.g + S.matiere] = t.value.replace(",", ".") }
   if (t.id === "pa") { S.amount = +t.value.replace(/\D/g, "") || 0 }
});
app.addEventListener("change", e => { if (e.target.id === "nm") { S.matiere = e.target.value; render() } if (e.target.id === "sc") { S.school = SCHOOLS.find(s => s.id === e.target.value) || S.school; render() } });
app.addEventListener("click", e => {
   const b = e.target.closest("[data-a]"); if (!b) return; const a = b.dataset.a, v = b.dataset.v;
   if (ACTIONS[a]) { ACTIONS[a](v, b); return }
   if (a === "lt") { S.loginTab = v; render() }
   if (a === "login") {
      const m = document.getElementById("mat").value.trim(), p = document.getElementById("pw").value; S.school = SCHOOLS[document.getElementById("sc").value];
      if (!m || p.length < 4) { toast("Saisissez votre matricule et un mot de passe de 4 caractères minimum."); return }
      const r = role(m); if (S.loginTab === "el" && !["eleve", "parent"].includes(r)) { toast("Ce matricule est celui d’un membre du personnel. Utilisez l’onglet Personnel."); return } if (S.loginTab === "pers" && ["eleve", "parent"].includes(r)) { toast("Ce matricule est celui d’un élève. Utilisez l’onglet Élève."); return }
      S.user = { nom: { admin: "Admin", super: "Super Admin" }[r] || m, role: r, mat: m.toUpperCase() }; if (["eleve", "parent"].includes(r)) { const st = myStudent(); S.user.nom = r === "parent" ? "parent de " + st.pre : st.pre } S.tab = TABS[r][0][0]; render()
   }
   if (a === "logout") { S.user = null; S.receipt = null; render() }
   if (a === "go") { S.tab = v; S.receipt = null; render() }
   if (a === "cls" || a === "cls2") { S.cls = v; S.tab = a === "cls" ? "eleves" : S.tab; render() }
   if (a === "fiche") { S.sel = +v; S.tab = "fiche"; render() }
   if (a === "addstu") {
      const g = i => document.getElementById(i).value.trim(); if (!g("n1") || !g("n2")) { toast("Renseignez le nom et le prénom de l’élève."); return }
      const id = S.students.length; S.students.push({ id, nom: g("n1"), pre: g("n2"), sexe: g("n3"), cls: g("n4"), parent: g("n5") || "—", tel: g("n6") || "—", mat: "ELV-2026-" + String(id + 1).padStart(3, "0"), notes: { Mathématiques: 0, Français: 0, Sciences: 0 } }); logAct("Nouvel élève : " + g("n1") + " " + g("n2")); S.tab = "eleves"; toast("Élève enregistré.")
   }
   if (a === "amt") { S.amount = +v; render() } if (a === "mode") { S.mode = v; render() }
   if (a === "dopay") {
      const s = S.students[+document.getElementById("pe").value]; if (!S.amount) { toast("Saisissez un montant supérieur à zéro."); return }
      const bord = document.getElementById("pb").value.trim(); if (S.mode === "Banque" && !bord) { toast("Le numéro de bordereau est obligatoire pour un paiement bancaire."); return }
      const p = { eid: s.id, nom: s.nom + " " + s.pre, montant: S.amount, mode: S.mode, bord, date: today(), no: "RP-2026-" + String(S.pays.reduce((m, p) => Math.max(m, +String(p.no).slice(-4) || 0), 846) + 1).padStart(4, "0") }; S.pays.push(p); logAct("Paiement de " + fmt(p.montant) + " — " + p.nom); S.receipt = p; render()
   }
   if (a === "newpay") { S.receipt = null; render() }
   if (a === "copy") { const r = S.receipt, t = `Reçu ${r.no} — ${S.school.n}\n${r.nom} · ${fmt(r.montant)} · ${r.mode} · ${r.date}`; try { navigator.clipboard.writeText(t).then(() => toast("Reçu copié."), () => toast("Copie impossible sur cet appareil.")) } catch (x) { toast("Copie impossible sur cet appareil.") } }
   if (a === "type") { S.type = v; render() }
   if (a === "valnotes") {
      if (S.locked[S.cls]) { toast("Les bulletins de cette classe sont validés : les notes ne sont plus modifiables."); return } const n = Object.keys(S.grades).filter(k => k.endsWith(S.matiere) && S.grades[k] !== "").length; const bad = Object.entries(S.grades).some(([k, x]) => k.endsWith(S.matiere) && (isNaN(x) || x < 0 || x > 20));
      if (bad) { toast("Chaque note doit être comprise entre 0 et 20."); return }
      Object.entries(S.grades).forEach(([k, x]) => { if (k.endsWith(S.matiere) && x !== "") { const id = parseInt(k); S.students[id].notes[S.matiere] = +x } }); logAct(n + " note(s) saisie(s) en " + S.matiere); toast(n + " note(s) validée(s) en " + S.matiere + ".")
   }
   if (a === "trim") { const t = S.trim[+v]; t.s = t.s === "Ouvert" ? "Clôturé" : "Ouvert"; render() }
   if (a === "addstaff") {
      const n = document.getElementById("sn").value.trim(); if (!n) { toast("Saisissez le nom complet."); return }
      const r = document.getElementById("sr").value, px = { Enseignant: "ENS", Secrétariat: "SEC", Comptable: "CMP" }[r]; S.staff.push([n, r, px + "-2026-" + String(S.staff.length + 1).padStart(3, "0")]); toast("Compte créé pour " + n + ".")
   }
});
render(); boot();
