/* CONFIGURATION : données fixes (écoles, classes, rôles, menus).
   Expose : SCHOOLS, CLASSES, COLORS, ROLES, TABS, COEF
   Utilise : rien */
const SCHOOLS = [
   { n: "École Les Hirondelles", l: "Rohero, Bujumbura", cur: "BIF", type: "Primaire", st: "Actif", eleves: 486 },
   { n: "École Sainte Famille", l: "Kinanira, Bujumbura", cur: "BIF", type: "Collège", st: "Actif", eleves: 412 },
   { n: "Lycée Municipal de Bujumbura", l: "Ngagara, Bujumbura", cur: "BIF", type: "Lycée", st: "Actif", eleves: 623 },
   { n: "École La Colombe", l: "Gihanga, Bujumbura", cur: "BIF", type: "Primaire", st: "En pause", eleves: 358 },
   { n: "Groupe Scolaire Les Oliviers", l: "Abidjan, Côte d’Ivoire", cur: "FCFA", type: "Groupe", st: "Actif", eleves: 1284 },
   { n: "École Primaire Les Oliviers", l: "Alger Centre, Alger", cur: "DA", type: "Primaire", st: "Actif", eleves: 310 }];
const CLASSES = ["6ème A", "6ème B", "5ème A", "5ème B"];
const COLORS = ["#1747e6", "#7c3aed", "#0e9f8e", "#e07b1a", "#d6336c", "#2f9e44"];
const ROLES = { super: "Super administrateur", admin: "Administrateur", ens: "Enseignant titulaire", sec: "Secrétariat", cmp: "Comptable", eleve: "Élève", parent: "Parent" };
const TABS = {
   super: [["sahome", "⌂", "Accueil"], ["sacreate", "＋", "Créer une école"]],
   admin: [["home", "⌂", "Accueil"], ["eleves", "☻", "Élèves"], ["pay", "▭", "Paiements"], ["notes", "✎", "Notes"], ["plus", "⋯", "Gestion"]],
   ens: [["home", "⌂", "Accueil"], ["eleves", "☻", "Élèves"], ["notes", "✎", "Notes"], ["valid", "✔", "Validation"]],
   sec: [["home", "⌂", "Accueil"], ["eleves", "☻", "Élèves"], ["plus", "⋯", "Gestion"]],
   cmp: [["pay", "▭", "Paiements"], ["hist", "☰", "Historique"], ["rapports", "▤", "Finances"]],
   eleve: [["moi", "⌂", "Accueil"], ["bull", "☰", "Bulletin"], ["pay", "▭", "Paiements"]],
   parent: [["moi", "⌂", "Accueil"], ["bull", "☰", "Bulletin"], ["pay", "▭", "Paiements"]]
};
const TITLES = { classes: "Gestion des classes", hist: "Historique des paiements", rapports: "Rapports financiers", valid: "Validation des bulletins", dossiers: "Dossiers administratifs", attest: "Attestations", listes: "Listes à imprimer", sacreate: "Créer un établissement", sahome: "Réseau d’établissements", moi: "Espace personnel" };
const MENU = {
   admin: [["classes", "Classes", "Créer et suivre les classes"], ["hist", "Historique des paiements", "Qui a payé, qui n’a pas payé"], ["rapports", "Rapports financiers", "Encaissements et retards"], ["valid", "Validation des bulletins", "Vérifier puis verrouiller"], ["dossiers", "Dossiers administratifs", "Complétude des dossiers"], ["attest", "Attestations", "Générer un document officiel"], ["listes", "Listes de présence", "À imprimer par classe"]],
   sec: [["dossiers", "Dossiers administratifs", "Complétude des dossiers"], ["attest", "Attestations", "Générer un document officiel"], ["listes", "Listes de présence", "À imprimer par classe"], ["classes", "Classes", "Voir les effectifs"]]
};
const FEE = 150000; // frais de scolarité attendus par élève et par trimestre
const COEF = { Mathématiques: 4, Français: 3, Sciences: 2 };
