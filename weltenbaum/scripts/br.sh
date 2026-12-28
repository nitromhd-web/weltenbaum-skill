#!/bin/bash
# br.sh <befehl…>: wartet auf einen von drei Browser-Plätzen und startet dann (4 Kerne vertragen nicht mehr)
D=${PLATZ:-${TMPDIR:-/tmp}/weltenbaum-platz}; mkdir -p "$D"
while :; do for i in 1 2 3; do exec 9>"$D/$i"; if flock -n 9; then "$@"; exit $?; fi; done; sleep 1; done
