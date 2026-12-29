# Supplemental code: A Change of Grain, Not a Loss of World

Simulation only; no human or animal data.

1. `gcc -O3 -march=native -ffast-math grain.c -o grain -lm`
2. `./runs.sh` writes `runs.csv` (480 runs) and the turns of every run in `runs/`
3. `python3 summary.py` prints the means of Table 2
4. `figures.R` draws Figures 1 and 2; the three commands for its traces are in its first lines

tempo = factor f in Equation 6, coupling = peak coupling, drive = steering by the field, posture_r = binding.
The condition `switch` doubles the tempo after 10 s.
