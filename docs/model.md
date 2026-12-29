---
title: "The model behind *One Raven, Two Observers*"
author: "Edward F. Hillenaar"
date: "29 December 2026"
---

# The idea

One field, one flight of 20 seconds, two observers side by side. They differ only in how fast a held pattern exhausts its support and recovers. From this follows a difference in the thickness of their percepts, and so in the number of percepts that the same flight is for them. The number is not put in. It is counted.

# Equations

The dynamics are those of *The Flight of the Raven* (time in units of 1/γ, one unit = 4 ms):

- **Oscillators:** dθᵢ/dt = ωᵢ + *e A*(1 − *a*) sin(ξˢ − θᵢ) + K~c~ *k*(1 − *a*)(1 + *b q*²) *q* sin(ψ + ξ_g − θᵢ) + noise
- **Exhaustion:** d*a*/dt = *q*²(1 − *a*)/T₁ − *a*/T₂

Observer A: T₁ = 1.5, T₂ = 24. Observer B: T₁ = 5, T₂ = 65. All other constants are equal.

With ρ the number of percepts per second, *T* = ρ*t*, *X* = ρ*x*/*c* and λ = ρ~B~/ρ~A~, the Lorentz transformation becomes

- *T*~B~ = λγ(*T*~A~ − β*X*~A~), *X*~B~ = λγ(*X*~A~ − β*T*~A~)
- *T*~A~ = (γ/λ)(*T*~B~ + β*X*~B~), *X*~A~ = (γ/λ)(*X*~B~ + β*T*~B~)

For observers at rest γ = 1 and only λ remains. If each sends a signal at every percept, then *D*~AB~ = *k*/λ and *D*~BA~ = *k*λ, so that *k*² = *D*~AB~*D*~BA~ and λ² = *D*~BA~/*D*~AB~.

# What is set and what is computed

*Set:* the flight, the constants, the comparisons shown in the film.

*Computed:* every phase and percept, the number and thickness of the percepts, the posture of the bird, λ, and the factors found by mutual counting.

*Drawn:* the path of the bird (as it is in the field), the passage of the posture from one held pattern to the next, feathers, light and space.

# Results (40 runs per condition)

| Condition | Percepts | Thickness (ms) | Held (ms) | Posture (*r*) |
|:--|--:|--:|--:|--:|
| Observer A | 326.3 | 61.3 | 21.7 | .93 |
| Observer B | 167.7 | 119.4 | 52.3 | .90 |
| Both with the constants of A | 326.3 | 61.3 | 21.7 | .93 |
| A, with the constants of B after 10 s | 163 + 84 | 61, then 119 | | .92 |

λ = .514 and 1/λ = 1.947. The run in the film (R, seeds 42 and 43) has 326 and 167 percepts and λ = .512.

# Limits

1. The constants were chosen so that the percepts would be about 60 and 120 ms thick. Some other combinations give no succession at all: the first pattern is held until the field is withdrawn.
2. The transformation is algebra. It holds for anything that is counted along a path and does not show that percepts exist.
3. That a flight of more percepts is lived as slower is a hypothesis.
4. The measured differences between travelling clocks are not disputed. They concern clocks and not percepts.
5. The film lays two experiences side by side. Nobody in the model can do that.
6. That a completed turn *is* an experience is the identity thesis. No simulation can show it.
