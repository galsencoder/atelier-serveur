#!/usr/bin/env bash
# Enregistre un dossier dans une archive datée.
# Usage : sauvegarder.sh source destination
source=$1
destination=$2
nom=sauvegarde-$(date +%Y-%m-%d-%H%M%S).tar.gz
tar -czf $destination/$nom $source
echo "Sauvegarde terminée : $nom"
