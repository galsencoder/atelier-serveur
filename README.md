# Le serveur du lycée

Le lycée de Kaolack a un petit serveur : les cours, les notes, les photos de classe. L'ancien administrateur est parti en laissant six scripts Bash. Ils perdent des photos, annoncent des sauvegardes qui n'existent pas et ouvrent les notes à tout le monde. À vous de les rendre sûrs avant la rentrée.

Vous utilisez les outils des professionnels : VS Code, Git, GitHub et une correction automatique.

**Durée :** environ 2 heures, en une ou plusieurs fois.
**Avant de commencer :** connaître le terminal Linux (fichiers, tubes, variables). Git est expliqué au fur et à mesure.

## Commencer dans le navigateur

1. Créez un compte gratuit sur [GitHub](https://github.com/signup).
   Votre copie sera publique : pour cacher votre adresse, ouvrez [les réglages d'e-mail](https://github.com/settings/emails) et activez **Keep my email addresses private**.
2. En haut de cette page, cliquez sur **Use this template**, puis **Create a new repository**. Choisissez **Public**. Vous avez maintenant votre propre copie.
3. Dans votre copie : bouton **Code**, onglet **Codespaces**, puis **Create codespace on main**.
4. Attendez une à deux minutes. Si VS Code demande de faire confiance au dossier, c'est votre copie : cliquez sur **Approuver le dossier et continuer** (**Trust Folder & Continue** en anglais).
5. Une page s'ouvre à côté de votre code. GitHub y affiche d'abord un avertissement en anglais, car la page vient de votre propre espace de travail. Descendez et cliquez sur **Continue** : l'atelier apparaît.

L'atelier ne s'affiche pas ? Ouvrez l'onglet **Ports** de VS Code, puis cliquez sur l'adresse du port 4321.

## Commencer sur son ordinateur

Cette façon consomme moins d'Internet. Il faut [Node.js](https://nodejs.org) 22.13 ou plus récent, [Git](https://git-scm.com), un terminal Linux ou macOS (sous Windows : [WSL](https://learn.microsoft.com/fr-fr/windows/wsl/install)) et [VS Code](https://code.visualstudio.com).

1. Créez votre copie, comme à l'étape 2 ci-dessus.
2. Téléchargez-la avec `git clone`, puis ouvrez le dossier dans VS Code.
3. Dans le terminal, tapez `npm start` et ouvrez http://localhost:4321.

## Comment ça marche

- Chaque étape commence par un message de l'équipe.
- À chaque enregistrement, avec Ctrl + S, votre travail est corrigé et la page se met à jour.
- Une étape réussie ouvre la suivante.
- `npm run verifier` donne la même correction dans le terminal.

## Garder ses heures gratuites

GitHub offre un nombre d'heures Codespaces limité chaque mois.

- Après chaque séance, ouvrez [github.com/codespaces](https://github.com/codespaces) et choisissez **Stop codespace**.
- Pour continuer plus tard, reprenez le même codespace dans cette liste.
- N'ajoutez pas de carte bancaire : quand les heures sont finies, tout s'arrête sans rien vous coûter.

## Les dossiers

| Dossier | Contenu |
|---|---|
| `serveur/` | Les scripts du serveur. C'est ici que vous travaillez. |
| `atelier/` | Les étapes et la correction. Ne le modifiez pas. |

## Améliorer cette mission

Une consigne peu claire, un indice à ajouter, une faute ? Lisez [le guide](https://github.com/galsencoder/.github/blob/main/CONTRIBUTING.md), puis [écrivez-nous](https://github.com/galsencoder/atelier-serveur/issues/new/choose). **Les erreurs du code sont voulues** : elles se réparent dans votre copie, pas ici.

Le code est sous [licence MIT](LICENSE). Une mission de [Galsen Code](https://galsencode.com).
