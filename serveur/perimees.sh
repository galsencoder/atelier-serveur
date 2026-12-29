#!/usr/bin/env bash
# Affiche les archives à effacer : toutes, sauf les 3 plus récentes. N'efface rien.
# Usage : perimees.sh dossier
ls -t $1 | tail -n +4
