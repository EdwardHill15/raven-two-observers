#!/bin/bash
# Repeated runs: 40 seeds per condition. Writes runs.csv and one file of turns per run.
# First: gcc -O3 -march=native -ffast-math two_observers.c -o two -lm
cd "$(dirname "$0")"; mkdir -p runs; echo "condition,seed,percepts,thickness,sd,held,qmax,posture_r" > runs.csv
r(){ name=$1; shift; s=$1; shift; ./two $1 $2 $3 $4 $s ${@:5} > runs/$name.$s.txt; awk -v c=$name -v s=$s '!/#/{if(NR>1){d=($2-p)*1000;h+=($2-$1)*1000;t+=d;q+=d*d;k++}p=$2} /#/{n=$3;m=$5;r=$7} END{a=k?t/k:0;printf "%s,%s,%s,%.2f,%.2f,%.2f,%s,%s\n",c,s,n,a,k?sqrt(q/k-a*a):0,k?h/k:0,m,r}' runs/$name.$s.txt; }
export -f r
for s in $(seq 1 40); do
 echo A $s 1.5 24 .7 1.3; echo B $s 5 65 .7 1.3
 echo A_same $((s+100)) 1.5 24 .7 1.3
 echo A_tired $s 1.5 24 .7 1.3 5 65 10.5
done | xargs -P2 -L1 bash -c 'r "$@"' _ >> runs.csv
