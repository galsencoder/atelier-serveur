// Lance les scripts de l'élève dans un dossier d'essai, qui sert aussi de dossier personnel :
// une erreur ne peut toucher ni le projet, ni les vrais fichiers.
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { RACINE } from "./depot.js";
import { lancer } from "./outils.js";

export const script = (nom) => join(RACINE, "serveur", nom).replaceAll("\\", "/");

/** Un dossier d'essai rempli de fichiers, effacé après usage. */
export function essai(fichiers, faire) {
  const la = mkdtempSync(join(tmpdir(), "serveur-"));
  const bash = (args, options) => lancer("bash", args, { cwd: la, env: { ...process.env, HOME: la.replaceAll("\\", "/") }, ...options });
  try {
    for (const [nom, texte] of Object.entries(fichiers)) {
      mkdirSync(dirname(join(la, nom)), { recursive: true });
      writeFileSync(join(la, nom), texte);
    }
    return faire({
      la,
      bash,
      lancer: (nom, args = [], options = {}) => bash([script(nom), ...args], options),
      liste: (dossier = ".") => readdirSync(join(la, dossier)).sort(),
      lire: (nom) => readFileSync(join(la, nom), "utf8"),
      existe: (nom) => Boolean(statSync(join(la, nom), { throwIfNoEntry: false })),
    });
  } finally {
    rmSync(la, { recursive: true, force: true });
  }
}
