import { readFileSync } from "node:fs";
import { essai, script } from "./bash.js";

const montrer = ({ code, sortie, erreur }) => `${(sortie + erreur).trim() || "(rien)"}\n\ncode de fin : ${code}`;

export const direct = () => essai({}, ({ lancer }) => [
  { titre: "suspects.sh sur le journal d'hier", texte: montrer(lancer("suspects.sh", [script("connexions.log")])) },
  { titre: "alerte.sh sur les disques du lycée", texte: montrer(lancer("alerte.sh", [], { entree: readFileSync(script("disques.txt"), "utf8") })) },
]);
