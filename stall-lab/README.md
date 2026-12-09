# Stall Lab

Part of [RL Mechanics Lab](../README.md).

[Open web trainer](https://rotzbube.github.io/rl-mechanics-trainer/stall-lab/) | [Standalone offline trainer](https://rotzbube.github.io/rl-mechanics-trainer/stall-lab/offline.html)

## How to practice

1. Select the directional air roll you use and match your jump and roll bindings.
2. Jump and release. Hold that directional air roll and push the stick fully to the opposite side.
3. Press jump again while both inputs are active. Left air roll requires right stick; right air roll requires left stick.

## Default coaching targets

| Input | Target |
| --- | --- |
| First to second jump | 100–1200 ms |
| First jump hold | ≤250 ms |
| Stick angle | Opposite the selected air roll, ±10° from horizontal |
| Stick magnitude | ≥0.80 |
| Directional air roll | Selected roll active, other roll inactive, distinct jump binding |

These adjustable presets are input-training choices, not validated game thresholds. The two-jump drill does not detect whether a flip is available, a reset was obtained or an actual stall happened. Controller polling may affect the observed timing.

## Features

Live stick target, directional air-roll and combined input feedback, mirrored directions, per-attempt feedback, statistics, timeline, CSV, rhythm cues, configurable bindings, ten languages, schematic Octane stall animation and synchronized controller illustration. The offline trainer is self-contained and does not include 3D assets or network requests.

## References

[LearnRL Stall guide](https://learnrl.com/mechanics/stall) · [Dignitas: Evolution of Flip Stalls](https://dignitas.gg/articles/rocket-league-the-evolution-of-flip-stalls). Octane by Jako, [CC BY 4.0](../speedflip-lab/assets/octane.LICENSE.md).

## Testing

Run `node shared/tests/ground-engine.cjs` and `node shared/scripts/build-ground-offline.mjs --check`. Test with a real controller before calibrating presets.

[Return to RL Mechanics Lab](../README.md)
