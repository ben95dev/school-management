/* OUTILS : formatage et calculs réutilisés par les vues.
   Expose : fmt, today, ini, app, toast, role, avg, rank, total
   Utilise : S (state.js), COEF (config.js), render (app.js) */
const fmtN = n => new Intl.NumberFormat("fr-FR").format(n);
const fmt = n => fmtN(n) + " " + S.school.cur;
const today = () => new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
const ini = s => s.nom[0] + s.pre[0];
const $ = h => h; const app = document.getElementById("app");
function toast(t) { S.toast = t; render(); setTimeout(() => { S.toast = ""; render() }, 2200) }
function role(m) { m = (m || "").toUpperCase(); return m.startsWith("SUP") ? "super" : m.startsWith("PAR") ? "parent" : m.startsWith("ELV") ? "eleve" : m.startsWith("ENS") ? "ens" : m.startsWith("SEC") ? "sec" : m.startsWith("CMP") ? "cmp" : "admin" }
function avg(s) { let t = 0, c = 0; for (const k in COEF) { t += s.notes[k] * COEF[k]; c += COEF[k] } return t / c }
function rank(s) { return [...S.students].sort((a, b) => avg(b) - avg(a)).findIndex(x => x.id === s.id) + 1 }
function total() { return S.pays.reduce((a, p) => a + p.montant, 0) }

/* Aides partagées par les nouvelles vues */
const paidBy = id => S.pays.filter(p => p.eid === id).reduce((a, p) => a + p.montant, 0);
const status = p => p >= FEE ? "Payé" : p > 0 ? "Partiel" : "Non payé";
const pillOf = st => st === "Payé" ? "ok" : st === "Partiel" ? "warn" : "bad";
const dec = n => n.toFixed(2).replace(".", ",");
function myStudent() { const m = S.user.mat || ""; const t = S.user.role === "parent" ? m.replace(/^PAR/, "ELV") : m; return S.students.find(s => s.mat === t) || S.students[0] }
function myPays() { return ["eleve", "parent"].includes(S.user.role) ? S.pays.filter(p => p.eid === myStudent().id) : S.pays }
function backBtn() { const T = TABS[S.user.role]; if (T.some(t => t[0] === S.tab)) return ""; return `<button class="back" data-a="go" data-v="${T.some(t => t[0] === "plus") ? "plus" : T[0][0]}">‹ Retour</button>` }
function menuCard() { const m = MENU[S.user.role]; if (!m) return ""; return `<div class="card"><b>Raccourcis</b>${m.map(x => `<button class="row" data-a="go" data-v="${x[0]}"><span class="grow"><b>${x[1]}</b><span class="mute">${x[2]}</span></span>›</button>`).join("")}</div>` + (S.user.role === "admin" ? `<button class="btn alt" data-a="reset">Réinitialiser les données de démonstration</button>` : "") }
ACTIONS.print = () => window.print();
ACTIONS.reset = () => resetData();
