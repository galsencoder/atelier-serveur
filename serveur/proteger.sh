#!/usr/bin/env bash
# Seul le propriétaire peut lire et écrire dans ce dossier.
# Usage : proteger.sh dossier
chmod -R 777 "$1"
