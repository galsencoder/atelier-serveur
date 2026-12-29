// Les étapes de la mission. `verifier` reçoit l'outil `o` : o.controle(titre, fonction).
import { utimesSync } from "node:fs";
import { join } from "node:path";
import { essai } from "./bash.js";
import { lire } from "./depot.js";
import { egal, enregistre, exiger, livrer, prendreTicket } from "./outils.js";

const SARR = { nom: "Madame Sarr", role: "Proviseure du lycée" };
const BINTA = { nom: "Binta", role: "Administratrice système" };

const rate = (ip, user = "root") => `Nov 14 03:12:07 lycee sshd[812]: Failed password for ${user} from ${ip} port 40122 ssh2`;
const reussi = (ip) => `Nov 14 08:00:01 lycee sshd[900]: Accepted password for sarr from ${ip} port 50000 ssh2`;
const fois = (n, ligne) => Array(n).fill(ligne);
const lignes = (texte) => texte.trim().split("\n").filter(Boolean).map((l) => l.trim().replace(/\s+/g, " "));
const dernier = (erreur) => erreur.trim().split("\n").at(-1);

export const ETAPES = [
  prendreTicket(BINTA, ["Bienvenue ! Le lycée nous confie son serveur. Avant de lancer quoi que ce soit, on lit les scripts. On les corrige ensuite un par un."]),
  {
    id: "suspects",
    titre: "Qui frappe à la porte ?",
    competence: "Analyser un journal avec des tubes",
    qui: BINTA,
    message: [
      "Quelqu'un essaie des mots de passe la nuit. `suspects.sh` devrait donner les adresses qui ont raté au moins 5 fois. Il n'en trouve aucune, alors que le journal en est plein.",
      "Il y a plusieurs erreurs. Lancez les morceaux du tube un par un, de gauche à droite.",
    ],
    taches: ["Affichez `grep \"Failed password\" serveur/connexions.log`, puis ajoutez chaque morceau.", "Corrigez : adresses regroupées, au moins 5 fois, la plus insistante en premier."],
    fichier: "serveur/suspects.sh",
    commande: "bash serveur/suspects.sh serveur/connexions.log",
    aide: [
      "`uniq -c` ne regroupe que des lignes qui se suivent. Il faut donc `sort` juste avant.",
      "Quand le compte n'existe pas, le journal écrit « invalid user admin » : l'adresse n'est plus le 11e mot. Comptez depuis la fin : `$(NF-3)`.",
      "« Au moins 5 » veut dire que 5 compte aussi.",
      "`sort -rn` range les nombres du plus grand au plus petit. Mettez `\"$journal\"` entre guillemets.",
    ],
    verifier(o) {
      const cas = (titre, journal, attendu, args = [], nom = "journal.log") =>
        o.controle(titre, () => essai({ [nom]: `${journal.join("\n")}\n` }, (e) => {
          const { sortie, erreur } = e.lancer("suspects.sh", [nom, ...args]);
          exiger(!erreur.trim(), `Le script affiche une erreur : ${dernier(erreur)}`);
          egal(lignes(sortie), attendu, "Le résultat");
        }));
      const melange = [...Array(6).keys()].flatMap(() => [rate("203.0.113.9"), reussi("192.168.1.20"), rate("203.0.113.7")]).slice(0, -1);
      cas("Des échecs mélangés à d'autres lignes", melange, ["6 203.0.113.9", "5 203.0.113.7"]);
      cas("Un compte qui n'existe pas", fois(7, rate("198.51.100.23", "invalid user admin")), ["7 198.51.100.23"]);
      cas("Exactement 5 fois, et seulement 4", [...fois(5, rate("203.0.113.5")), ...fois(4, rate("203.0.113.4"))], ["5 203.0.113.5"]);
      cas("La plus insistante en premier", [...fois(6, rate("203.0.113.1")), ...fois(12, rate("203.0.113.2")), ...fois(8, rate("203.0.113.3"))], ["12 203.0.113.2", "8 203.0.113.3", "6 203.0.113.1"]);
      cas("Un autre minimum, un nom de fichier avec un espace", fois(2, rate("203.0.113.8")), ["2 203.0.113.8"], ["2"], "journal de mardi.log");
    },
  },
  {
    id: "ranger",
    titre: "Les noms avec des espaces",
    competence: "Traiter les noms de fichiers sans surprise",
    qui: SARR,
    message: [
      "Les photos s'appellent « Classe de 3e A.jpg ». Votre script affiche dix erreurs et ne range rien.",
      "Et surtout, ne perdez aucune photo : si le nouveau nom existe déjà, laissez les deux fichiers et prévenez-moi.",
    ],
    taches: [
      "Remplacez la boucle sur `ls` par une boucle sur les fichiers eux-mêmes.",
      "Si le nouveau nom est déjà pris : ne touchez à rien, écrivez un message sur la sortie d'erreur, et finissez avec le code 1.",
      "Faites un commit.",
    ],
    fichier: "serveur/ranger.sh",
    commande: 'git add serveur\ngit commit -m "Range les noms avec espaces sans rien perdre"',
    aide: [
      "`for chemin in \"$dossier\"/*; do` donne chaque fichier entier, espaces compris.",
      "`nom=$(basename -- \"$chemin\")`, puis `nouveau=${nom// /_}` remplace tous les espaces.",
      "`[ -e \"$dossier/$nouveau\" ]` est vrai si le nom est déjà pris. `continue` passe au fichier suivant.",
      "Un dossier vide laisse l'étoile telle quelle : ajoutez `shopt -s nullglob` au début.",
      "Gardez le code de fin dans une variable : `probleme=0`, puis `exit \"$probleme\"` à la dernière ligne.",
    ],
    verifier(o) {
      o.controle("Les espaces deviennent des _", () => essai({ "mes photos/Classe de 3e A.jpg": "a", "mes photos/fete.jpg": "b" }, (e) => {
        const { code, erreur } = e.lancer("ranger.sh", ["mes photos"]);
        egal(e.liste("mes photos"), ["Classe_de_3e_A.jpg", "fete.jpg"], "Le dossier");
        exiger(code === 0, `Tout va bien, le code de fin doit être 0. Reçu : ${code}. ${dernier(erreur)}`);
      }));
      o.controle("Aucune photo n'est écrasée", () => essai({ "p/a b.jpg": "nouvelle", "p/a_b.jpg": "ancienne", "p/c d.jpg": "autre" }, (e) => {
        const { code, erreur } = e.lancer("ranger.sh", ["p"]);
        exiger(e.existe("p/a_b.jpg") && e.lire("p/a_b.jpg") === "ancienne", "La photo « a_b.jpg » a été remplacée par une autre : elle est perdue.");
        egal(e.liste("p"), ["a b.jpg", "a_b.jpg", "c_d.jpg"], "Le dossier");
        exiger(erreur.trim(), "Aucun message sur la sortie d'erreur. Écrivez : echo \"message\" >&2");
        exiger(code === 1, `Un nom est déjà pris, le code de fin doit être 1. Reçu : ${code}.`);
      }));
      o.controle("Un dossier vide ne pose pas de problème", () => essai({ "vide/.garder": "" }, (e) => {
        const { code, erreur } = e.lancer("ranger.sh", ["vide"]);
        exiger(code === 0 && !erreur.trim(), `Le script affiche : ${dernier(erreur) || `code ${code}`}.`);
      }));
      enregistre(o, "serveur/ranger.sh", "Range les noms avec espaces sans rien perdre");
    },
  },
  {
    id: "sauvegarder",
    titre: "Une sauvegarde qui ne ment pas",
    competence: "Arrêter un script à la première erreur",
    qui: BINTA,
    message: [
      "Essayez la commande ci-dessous. Le dossier `oubli` n'existe pas, et le script annonce « Sauvegarde terminée ». Le lycée a cru pendant un an avoir des sauvegardes.",
      "Un script qui échoue doit s'arrêter, le dire, et ne pas laisser une archive vide derrière lui.",
    ],
    taches: ["Si la source n'est pas un dossier : message sur la sortie d'erreur, code 1, aucune archive.", "Créez le dossier de destination s'il manque.", "Acceptez les espaces dans les chemins."],
    fichier: "serveur/sauvegarder.sh",
    commande: "bash serveur/sauvegarder.sh oubli /tmp\necho $?",
    aide: [
      "Deuxième ligne de tout script sérieux : `set -euo pipefail`. Il s'arrête à la première erreur ou à la première variable absente.",
      "`if [ ! -d \"$source\" ]; then echo \"Dossier introuvable : $source\" >&2; exit 1; fi`",
      "`mkdir -p \"$destination\"` crée le dossier, et ne dit rien s'il existe déjà. Placez-le après la vérification de la source.",
    ],
    verifier(o) {
      o.controle("L'archive contient bien les fichiers", () => essai({ "les cours/maths/lecon 1.txt": "Pythagore", "les cours/svt.txt": "cellule" }, (e) => {
        const { code, erreur } = e.lancer("sauvegarder.sh", ["les cours", "mes sauvegardes"]);
        exiger(code === 0, `Le script a échoué : ${dernier(erreur)}`);
        const archives = e.existe("mes sauvegardes") ? e.liste("mes sauvegardes") : [];
        exiger(archives.length === 1 && /^sauvegarde-.*\.tar\.gz$/.test(archives[0]), `Attendu une archive sauvegarde-….tar.gz, trouvé : ${archives.join(", ") || "rien"}.`);
        const dedans = e.bash(["-c", 'mkdir relu && tar -xzf "$1" -C relu && find relu -name "lecon 1.txt" -exec cat {} +', "_", `mes sauvegardes/${archives[0]}`]);
        exiger(dedans.sortie === "Pythagore", "L'archive ne contient pas « lecon 1.txt ».");
      }));
      o.controle("Une source introuvable est un échec, dit clairement", () => essai({ "ailleurs/x": "" }, (e) => {
        const { code, sortie, erreur } = e.lancer("sauvegarder.sh", ["oubli", "archives"]);
        exiger(code !== 0, "Le code de fin vaut 0 : le script prétend avoir réussi.");
        exiger(erreur.trim(), "Aucun message sur la sortie d'erreur.");
        exiger(!/terminée/.test(sortie), "Le script annonce encore « Sauvegarde terminée ».");
        exiger(!e.existe("archives") || !e.liste("archives").length, "Une archive vide est restée.");
      }));
      o.controle("Sans argument, le script échoue aussi", () => essai({ "cours/x": "1" }, (e) => {
        const { code, sortie } = e.lancer("sauvegarder.sh");
        exiger(code !== 0 && !/terminée/.test(sortie), "Sans source ni destination, le script prétend avoir réussi.");
      }));
    },
  },
  {
    id: "perimees",
    titre: "Regarder avant d'effacer",
    competence: "Préparer un effacement sans danger",
    qui: BINTA,
    message: [
      "Il faut faire de la place : on garde les 3 sauvegardes les plus récentes. Règle de la maison : un script n'efface jamais directement. `perimees.sh` **affiche** la liste, une personne la relit, et seulement ensuite on efface.",
      "Heureusement ! Si on oublie le dossier, ce script liste les fichiers de l'endroit où l'on se trouve. Relié à un effacement, il aurait tout emporté.",
    ],
    taches: ["Affichez seulement les vieilles archives `sauvegarde-….tar.gz`, une par ligne.", "Refusez un dossier absent ou oublié : message sur la sortie d'erreur, code différent de 0, liste vide.", "Faites un commit."],
    fichier: "serveur/perimees.sh",
    commande: 'git add serveur\ngit commit -m "Liste seulement les vieilles sauvegardes"',
    aide: [
      "Commencez par `set -euo pipefail`, puis vérifiez le dossier comme dans `sauvegarder.sh`.",
      "Le nom contient la date : l'ordre alphabétique est donc l'ordre du temps. Avec `archives=(\"$dossier\"/sauvegarde-*.tar.gz)`, la plus ancienne est en premier.",
      "`${#archives[@]}` donne le nombre d'archives. `for ((i = 0; i < ${#archives[@]} - 3; i++)); do basename -- \"${archives[i]}\"; done`",
      "Pensez à `shopt -s nullglob`, pour un dossier sans archive.",
    ],
    verifier(o) {
      const noms = [10, 11, 12, 13, 14].map((j) => `sauvegarde-2026-11-${j}-020000.tar.gz`);
      const pose = (dossier, liste, autres = {}) => ({ ...Object.fromEntries(liste.map((n) => [`${dossier}/${n}`, n])), ...autres });
      // Copiées dans le désordre : la date du fichier ne dit pas la date de la sauvegarde.
      const dater = (e, dossier) => noms.forEach((n, i) => utimesSync(join(e.la, dossier, n), 1.79e9 - i * 86400, 1.79e9 - i * 86400));
      const affiche = (r) => lignes(r.sortie).map((l) => l.split("/").at(-1));
      o.controle("Les vieilles archives, sans les 3 plus récentes", () => essai(pose("mes archives", noms), (e) => {
        dater(e, "mes archives");
        const r = e.lancer("perimees.sh", ["mes archives"]);
        exiger(!r.erreur.trim(), `Le script affiche : ${dernier(r.erreur)}`);
        egal(affiche(r).sort(), noms.slice(0, 2), "La liste (la date est dans le nom de l'archive)");
      }));
      o.controle("Les autres fichiers n'y sont jamais", () => essai(pose("a", noms, { "a/A LIRE.txt": "important", "a/notes.tar.gz": "notes" }), (e) => {
        dater(e, "a");
        egal(affiche(e.lancer("perimees.sh", ["a"])).sort(), noms.slice(0, 2), "La liste");
      }));
      o.controle("Deux archives seulement : la liste est vide", () => essai(pose("a", noms.slice(0, 2)), (e) => {
        const r = e.lancer("perimees.sh", ["a"]);
        egal([affiche(r), r.code], [[], 0], "La liste et le code de fin");
      }));
      for (const [titre, args] of [["Un dossier absent est refusé", ["oubli"]], ["Un dossier oublié est refusé", []]])
        o.controle(titre, () => essai({ "cours.txt": "", "eleves.txt": "", "examens.txt": "", "notes.txt": "" }, (e) => {
          const r = e.lancer("perimees.sh", args);
          exiger(!r.sortie.trim(), `Le script propose d'effacer ${lignes(r.sortie)[0]}, un fichier du dossier où l'on se trouve !`);
          exiger(r.code !== 0 && r.erreur.trim(), "Attendu : un message sur la sortie d'erreur et un code différent de 0.");
        }));
      enregistre(o, "serveur/sauvegarder.sh", "Arrête la sauvegarde à la première erreur");
      enregistre(o, "serveur/perimees.sh", "Liste seulement les vieilles sauvegardes");
    },
  },
  {
    id: "proteger",
    titre: "Fermer le dossier des notes",
    competence: "Donner les bons droits",
    qui: SARR,
    message: ["Un élève a lu les notes de toute la classe avant le conseil. Le script « de protection » donne en fait tous les droits à tout le monde !"],
    taches: ["Fichiers : lecture et écriture pour le propriétaire, rien pour les autres.", "Dossiers : le propriétaire peut aussi y entrer.", "Refusez un dossier absent, comme avant."],
    fichier: "serveur/proteger.sh",
    commande: "ls -la serveur",
    aide: ["600 pour un fichier, 700 pour un dossier : sans le droit x, on ne peut pas entrer dans un dossier.", "`find \"$dossier\" -type d -exec chmod 700 {} +`, puis la même chose avec `-type f` et 600."],
    verifier(o) {
      if (process.platform === "win32") {
        o.controle("Le script ne donne plus tous les droits (Windows ne sait pas vérifier le reste, GitHub le fera)", () => exiger(!lire("serveur/proteger.sh").includes("777"), "777 donne tous les droits à tout le monde."));
        return;
      }
      const ouvert = (faire) => essai({ "notes 3e/maths.csv": "12", "notes 3e/secret/conseil.txt": "avis" }, (e) => {
        e.bash(["-c", 'chmod -R 755 "notes 3e"']);
        e.lancer("proteger.sh", ["notes 3e"]);
        faire((nom) => e.bash(["-c", 'ls -ld "$1" | cut -c1-10', "_", nom]).sortie.trim());
      });
      o.controle("Les fichiers sont fermés aux autres", () => ouvert((droits) => {
        egal(droits("notes 3e/maths.csv"), "-rw-------", "maths.csv");
        egal(droits("notes 3e/secret/conseil.txt"), "-rw-------", "conseil.txt, dans un sous-dossier");
      }));
      o.controle("Le propriétaire entre toujours dans les dossiers", () => ouvert((droits) => {
        egal(droits("notes 3e"), "drwx------", "Le dossier");
        egal(droits("notes 3e/secret"), "drwx------", "Le sous-dossier");
      }));
      o.controle("Un dossier absent est refusé", () => essai({ x: "" }, (e) => {
        const { code, erreur } = e.lancer("proteger.sh", ["oubli"]);
        exiger(code !== 0 && erreur.trim(), "Attendu : un message sur la sortie d'erreur et un code différent de 0.");
      }));
    },
  },
  {
    id: "alerte",
    titre: "Prévenir avant la panne",
    competence: "Écrire un script de surveillance",
    qui: BINTA,
    message: [
      "En juin, le disque s'est rempli pendant les examens. Écrivez `alerte.sh` : il lit le résultat de `df -P` et signale chaque disque rempli à 90 % ou plus.",
      "Le code de fin compte autant que le texte : 1 s'il y a une alerte, 0 sinon. C'est lui qui déclenchera l'envoi du message.",
    ],
    taches: ["Affichez une ligne par disque trop rempli : le dossier, puis le pourcentage, comme `/srv/photos 96%`.", "Acceptez un autre seuil en argument. Par défaut : 90.", "Faites un commit."],
    fichier: "serveur/alerte.sh",
    commande: "bash serveur/alerte.sh < serveur/disques.txt\necho $?",
    aide: [
      "`awk` lit déjà l'entrée du script : pas besoin de nom de fichier.",
      "`NR > 1` passe la ligne de titres. Le pourcentage est la 5e colonne, le dossier la 6e.",
      "« 96% » est un texte. Dans awk, `$5 + 0` le transforme en nombre.",
      "`awk -v seuil=\"${1:-90}\" 'NR > 1 && $5 + 0 >= seuil { print $6, $5; trouve = 1 } END { exit trouve }'`",
    ],
    verifier(o) {
      const df = (...disques) => `Filesystem 1024-blocks Used Available Capacity Mounted on\n${disques.map(([d, p]) => `/dev/x 1000 ${p * 10} 5 ${p}% ${d}`).join("\n")}\n`;
      const cas = (titre, entree, args, attendu, codeAttendu) =>
        o.controle(titre, () => {
          const { code, sortie, erreur } = essai({}, (e) => e.lancer("alerte.sh", args, { entree }));
          exiger(!erreur.trim(), `Le script affiche : ${dernier(erreur)}`);
          egal(lignes(sortie), attendu, "Le résultat");
          exiger(code === codeAttendu, `Le code de fin doit être ${codeAttendu}. Reçu : ${code}.`);
        });
      cas("Les disques à 90 % ou plus", df(["/", 45], ["/srv/photos", 96], ["/srv/cours", 90]), [], ["/srv/photos 96%", "/srv/cours 90%"], 1);
      cas("Tout va bien", df(["/", 45], ["/home", 89]), [], [], 0);
      cas("9 % est moins que 90 %, 100 % est plus", df(["/boot", 9], ["/plein", 100]), [], ["/plein 100%"], 1);
      cas("Un autre seuil", df(["/", 45], ["/home", 20]), ["40"], ["/ 45%"], 1);
      enregistre(o, "serveur/proteger.sh", "Ferme les notes aux autres comptes");
      enregistre(o, "serveur/alerte.sh", "Signale les disques presque pleins");
    },
  },
  livrer(BINTA, ["Six scripts sûrs, et plus aucune mauvaise surprise. Envoyez votre branche : je la relis, puis on l'installe sur le serveur."]),
];
