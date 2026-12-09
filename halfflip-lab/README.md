# Half Flip Lab

Part of [RL Mechanics Lab](../README.md).

[Open web trainer](https://rotzbube.github.io/rl-mechanics-trainer/halfflip-lab/) | [Standalone offline trainer](https://rotzbube.github.io/rl-mechanics-trainer/halfflip-lab/offline.html)

Practice a backward dodge, its forward-stick cancel, a sustained cancel and the selected directional air-roll input.

## How to practice

1. Select the desired recovery air-roll direction and match jump and directional air-roll bindings.
2. Press jump, release it and press it again with the stick backward.
3. Move the stick forward to cancel, maintain the cancel and use the selected directional air roll to recover.

## Default coaching targets

| Input | Target |
| --- | --- |
| First to second jump | 60–400 ms |
| First jump hold | ≤90 ms |
| Backward dodge angle | 180° from forward, tolerance ±25° |
| Dodge to forward cancel | 20–250 ms |
| Sustained forward cancel | ≥100 ms |
| Recovery | Selected directional air-roll input observed at or after cancel within the recovery window (default 1200 ms) |

All targets are adjustable and use real-time browser Gamepad API input. The trainer evaluates the observed input sequence; it cannot tell whether the car actually flipped, stopped rotating or landed on its wheels. The values are initial coaching choices rather than experimentally validated Rocket League thresholds. Angles are measured from forward (-Y). A polling gap over 150 ms, disconnect or hidden page discards incomplete attempts. Changing settings resets the session. A held button is not counted as repeated presses.

## Features

Live analog-stick target visualization, per-attempt feedback, session statistics and streaks, input timeline, adjustable bindings and targets, CSV export, optional local rhythm cue, and ten languages including Arabic RTL. The web guide has a schematic Octane animation and synchronized controller illustration with slow motion and pause. The standalone HTML contains the same input trainer without the 3D lesson or external dependencies. No BakkesMod or game access is required. No official anti-cheat approval is claimed.

## References and credits

[Half flip guide](https://learnrl.com/mechanics/half-flip). The Octane model by Jako is reused under [CC BY 4.0](../speedflip-lab/assets/octane.LICENSE.md). The lesson is illustrative, not simulated game physics. This is an independent fan project.

## Development and testing

Run from the repository root:

```sh
node shared/tests/ground-engine.cjs
node shared/scripts/build-ground-offline.mjs --check
python -m http.server 8080
```

Open http://localhost:8080/halfflip-lab/ and test the controls, direction selection, actual controller mapping, timing, language switching, animation and CSV. Test offline.html locally without network access. Real-controller testing is needed before calibrating the default targets.

[Support on Ko-fi](https://ko-fi.com/rotzbubedev)

## Training library

[Return to RL Mechanics Lab](https://rotzbube.github.io/rl-mechanics-trainer/) | [Speedflip Lab](https://rotzbube.github.io/rl-mechanics-trainer/speedflip-lab/) | [Wall Dash Lab](https://rotzbube.github.io/rl-mechanics-trainer/walldash-lab/) | [Chain Dash Lab](https://rotzbube.github.io/rl-mechanics-trainer/chaindash-lab/) | [Wave Dash Lab](https://rotzbube.github.io/rl-mechanics-trainer/wavedash-lab/)
