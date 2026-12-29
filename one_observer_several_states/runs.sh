#!/bin/bash
# Repeated runs. First: gcc -O3 -march=native -ffast-math grain.c -o grain -lm
# Writes runs.csv (one line per run) and one file of turns per run.
cd "$(dirname "$0")"; mkdir -p runs; echo "condition,tempo,coupling,drive,seed,percepts,thickness,sd,held,qmax,posture_r" > runs.csv
r(){ name=$1; f=$2; g=$3; e=$4; s=$5; sw=$6
 T1=$(awk "BEGIN{print 5/$f}"); T2=$(awk "BEGIN{print 65/$f}"); x=""; [ -n "$sw" ] && x="$(awk "BEGIN{print 5/$sw, 65/$sw}") 10.5"
 DRIVE=$e ./grain $T1 $T2 .7 $g $s $x > runs/$name.$s.txt
 awk -v c=$name -v f=$f -v g=$g -v e=$e -v s=$s '!/#/{if(NR>1){d=($2-p)*1000;h+=($2-$1)*1000;t+=d;q+=d*d;k++}p=$2} /#/{n=$3;m=$5;r=$7} END{a=k?t/k:0;printf "%s,%s,%.2f,%s,%s,%s,%.2f,%.2f,%.2f,%s,%s\n",c,f,.7+g,e,s,n,a,k?sqrt(q/k-a*a):0,k?h/k:0,m,r}' runs/$name.$s.txt; }
export -f r
{
for s in $(seq 1 40); do
 echo ordinary 1 1.3 .45 $s; echo tempo2 2 1.3 .45 $s; echo free 1 1.3 0 $s; echo free_tempo2 2 1.3 0 $s; echo switch 1 1.3 .45 $s 2
done
for s in $(seq 1 20); do
 for f in .75 1.25 1.5 1.75; do echo t$f $f 1.3 .45 $s; done
 for g in .6 .8 1.0 1.6 1.7 1.8; do echo k$g 1 $g .45 $s; done
 for e in .05 .1 .2 .3; do echo e$e 1 1.3 $e $s; done
done; } | xargs -P2 -L1 bash -c 'r "$@"' _ >> runs.csv
echo done > finished
