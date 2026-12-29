#!/usr/bin/env bash
# Les adresses qui ont raté leur mot de passe au moins 5 fois, la plus insistante en premier.
# Usage : suspects.sh journal [minimum]
journal=$1
minimum=${2:-5}
grep "Failed password" $journal | awk '{print $11}' | uniq -c | awk -v min="$minimum" '$1 > min {print $1, $2}'
