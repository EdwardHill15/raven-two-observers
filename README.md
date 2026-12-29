# One Raven, Two Observers

**From the thickness of percepts to the relativity of duration: a simulation in R with a 3D film**

Film online: https://edwardhill15.github.io/raven-two-observers/

Edward F. Hillenaar (ORCID [0000-0001-7369-1242](https://orcid.org/0000-0001-7369-1242)). Third companion film to the doctoral thesis *The Resonating Self*. It follows *The Flight of the Raven* ([10.5281/zenodo.25693690](https://doi.org/10.5281/zenodo.25693690)) and *The Raven Remembered* ([10.5281/zenodo.25717942](https://doi.org/10.5281/zenodo.25717942)).

The film and programme: [10.5281/zenodo.25750647](https://doi.org/10.5281/zenodo.25750647). They belong to two working papers:

- *From the Thickness of Percepts to the Relativity of Duration*, [10.5281/zenodo.25750684](https://doi.org/10.5281/zenodo.25750684), [web edition](https://the-resonating-self.netlify.app/two-observers/)
- *A Change of Grain, Not a Loss of World*, [10.5281/zenodo.25750727](https://doi.org/10.5281/zenodo.25750727), [web edition](https://the-resonating-self.netlify.app/change-of-grain/)

![Four moments from the film](figures/figure_two_observers.jpg)

One raven flies from left to right for 20 seconds. Two observers stand side by side and look at it. For one the flight becomes 326 percepts, for the other 167. The film compares them by the clock, percept by percept, and with each of them as the measure. The counts are then put into the Lorentz transformation.

| File | What it is |
|:--|:--|
| `rtc_two_observers.html` | The film. One file, works without internet; English and Dutch; turn, zoom, stop |
| `rtc_two_observers.mp4` | The same film as a video of 107 seconds, without sound |
| `rtc_two_observers.R` | The programme that computes everything, including the Lorentz transformation, and writes the HTML file |
| `raven_viewer/` | The part that draws in 3D, needed by the R programme |
| `docs/model.md` | The equations, what is set and what is computed, the results and the limits |
| `repeated_runs/` | The same dynamics in C, 40 runs per condition, with the output |
| `one_observer_several_states/` | The same dynamics for one observer whose tempo, coupling, or steering by the field changes, with the output of 480 runs (for the article *A Change of Grain, Not a Loss of World*) |

R 4.1 or later and the package `jsonlite`. Keep `raven_viewer` next to the script and use *Source* in RStudio. Computing takes some minutes the first time. The result is kept in `two_observers_run.rds`; delete that file to compute again.

If you have changed `raven_viewer/viewer_source.js`, bundle it with three.js (version 0.188) as `viewer.min.js`:

```
npm install three@0.188 esbuild
npx esbuild raven_viewer/viewer_source.js --bundle --minify --format=iife --charset=ascii --outfile=raven_viewer/viewer.min.js
```

All constants were chosen by hand. The simulation contains no neural, behavioural or clinical data. The programme and the film were developed by the author with the assistance of an AI system (Claude, Anthropic), which wrote the code. Programmes: MIT. Film, figures and texts: CC BY 4.0. The film uses [three.js](https://threejs.org) (MIT).
