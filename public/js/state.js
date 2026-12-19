/* ÉTAT : l'unique objet S partagé par tous les modules.
   Expose : S (utilisateur, école, élèves, paiements, notes, trimestres, personnel)
   Utilise : SCHOOLS, CLASSES (config.js) */
const S = {
   user: null, school: SCHOOLS[0], loginTab: "pers", tab: "home", cls: "Tous", q: "", sel: null, toast: "", receipt: null, amount: 150000, mode: "Banque",
   students: [["Niyonzima", "Keza"], ["Mugisha", "Jean"], ["Ndayishimiye", "Aline"], ["Baraka", "Kevin"], ["Manirakiza", "Diane"], ["Hakizimana", "Éric"], ["Irakoze", "Grâce"], ["Nkurunziza", "Prosper"]].map((n, i) => ({ id: i, nom: n[0], pre: n[1], cls: CLASSES[i % 4], mat: "ELV-2024-" + String(128 + i).padStart(3, "0"), sexe: i % 2 ? "Garçon" : "Fille", parent: "Famille " + n[0], tel: "+257 79 12 34 5" + i, notes: { Mathématiques: [15.5, 12, 17.25, 9, 14, 13, 16, 11][i], Français: [13, 14, 12, 10, 15, 12.5, 16.5, 9.5][i], Sciences: [14.5, 11, 15, 12, 13, 10, 17, 8][i] } })),
   pays: [{ eid: 0, nom: "Niyonzima Keza", montant: 150000, mode: "Banque", bord: "BORD-2026-0847", date: "19 décembre 2026", no: "RP-2026-0847" }, { eid: 1, nom: "Mugisha Jean", montant: 75000, mode: "Espèces", bord: "", date: "18 décembre 2026", no: "RP-2026-0848" }, { eid: 2, nom: "Ndayishimiye Aline", montant: 150000, mode: "Mobile Money", bord: "", date: "17 décembre 2026", no: "RP-2026-0849" }], log: [{ d: "19 déc. 2026, 09:41", t: "Paiement de 150 000 BIF — Niyonzima Keza" }, { d: "18 déc. 2026, 15:20", t: "Paiement de 75 000 BIF — Mugisha Jean" }, { d: "17 déc. 2026, 11:05", t: "Paiement de 150 000 BIF — Ndayishimiye Aline" }], due: "2026-12-15", trim: [{ n: "Trimestre 1", d: "01 oct. – 20 déc. 2026", s: "Ouvert" }, { n: "Trimestre 2", d: "08 janv. – 28 mars 2027", s: "À venir" }, { n: "Trimestre 3", d: "14 avr. – 20 juin 2027", s: "À venir" }],
   staff: [["Amine Benali", "Enseignant", "ENS-2024-001"], ["Sara Khelifi", "Secrétariat", "SEC-2024-003"], ["Yacine Merabet", "Comptable", "CMP-2024-002"]],
   grades: {}, matiere: "Mathématiques", type: "Devoir"
};

/* Registres partagés : chaque fichier de vues y déclare ses écrans (VIEWS) et ses actions (ACTIONS). */
const VIEWS = {}, ACTIONS = {};
Object.assign(S, { classes: CLASSES.map(n => ({ nom: n, niv: /^[65]/.test(n) ? "Collège" : "Primaire", an: "2026 - 2027", tit: "—" })), locked: {}, hf: "Tous" });
S.fee = FEE;
