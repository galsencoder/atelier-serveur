#!/usr/bin/env bash
# Remplace les espaces par « _ » dans les noms des fichiers d'un dossier.
# Usage : ranger.sh dossier
dossier=$1
for nom in $(ls "$dossier"); do
  mv "$dossier/$nom" "$dossier/$(echo "$nom" | tr ' ' '_')"
done
