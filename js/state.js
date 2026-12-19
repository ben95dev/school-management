/* ÉTAT : l'unique objet S partagé par tous les modules.
   Expose : S (utilisateur, école, élèves, paiements, notes, trimestres, personnel)
   Utilise : SCHOOLS, CLASSES (config.js) */
const S = {
   user: null, school: SCHOOLS[0], loginTab: "pers", tab: "home", cls: "Tous", q: "", sel: null, toast: "", receipt: null, amount: 150000, mode: "Banque",
   students: [["Niyonzima", "Keza"], ["Mugisha", "Jean"], ["Ndayishimiye", "Aline"], ["Baraka", "Kevin"], ["Manirakiza", "Diane"], ["Hakizimana", "Éric"], ["Irakoze", "Grâce"], ["Nkurunziza", "Prosper"]].map((n, i) => ({ id: i, nom: n[0], pre: n[1], cls: CLASSES[i % 4], mat: "ELV-2024-" + String(128 + i).padStart(3, "0"), sexe: i % 2 ? "Garçon" : "Fille", parent: "Famille " + n[0], tel: "+257 79 12 34 5" + i, notes: { Mathématiques: [15.5, 12, 17.25, 9, 14, 13, 16, 11][i], Français: [13, 14, 12, 10, 15, 12.5, 16.5, 9.5][i], Sciences: [14.5, 11, 15, 12, 13, 10, 17, 8][i] } })),
   pays: [], trim: [{ n: "Trimestre 1", d: "01 oct. – 20 déc. 2026", s: "Ouvert" }, { n: "Trimestre 2", d: "08 janv. – 28 mars 2027", s: "À venir" }, { n: "Trimestre 3", d: "14 avr. – 20 juin 2027", s: "À venir" }],
   staff: [["Amine Benali", "Enseignant", "ENS-2024-001"], ["Sara Khelifi", "Secrétariat", "SEC-2024-003"], ["Yacine Merabet", "Comptable", "CMP-2024-002"]],
   grades: {}, matiere: "Mathématiques", type: "Devoir"
};

/* Registres partagés : chaque fichier de vues y déclare ses écrans (VIEWS) et ses actions (ACTIONS). */
const VIEWS = {}, ACTIONS = {};
Object.assign(S, { classes: CLASSES.map(n => ({ nom: n, niv: /^[65]/.test(n) ? "Collège" : "Primaire", an: "2026 - 2027", tit: "—" })), locked: {}, hf: "Tous" });
/* Sauvegarde locale (navigateur). Pour brancher un serveur, remplacer save() et load() par des appels API. */
const KEY = "sm.v2";
function save() { try { localStorage.setItem(KEY, JSON.stringify({ students: S.students, pays: S.pays, trim: S.trim, staff: S.staff, grades: S.grades, classes: S.classes, locked: S.locked, CL: CLASSES, SC: SCHOOLS })) } catch (e) { } }
function load() { try { const d = JSON.parse(localStorage.getItem(KEY) || "null"); if (!d) return;["students", "pays", "trim", "staff", "grades", "classes", "locked"].forEach(k => { if (d[k]) S[k] = d[k] }); if (d.CL) CLASSES.splice(0, CLASSES.length, ...d.CL); if (d.SC) SCHOOLS.splice(0, SCHOOLS.length, ...d.SC); S.school = SCHOOLS[0] } catch (e) { } }
function resetData() { try { localStorage.removeItem(KEY) } catch (e) { } location.reload() }
load();
