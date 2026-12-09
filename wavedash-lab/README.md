# Wave Dash Lab

Part of [RL Mechanics Lab](../README.md).

[Open web trainer](https://rotzbube.github.io/rl-mechanics-trainer/wavedash-lab/) | [Standalone offline trainer](https://rotzbube.github.io/rl-mechanics-trainer/wavedash-lab/offline.html)

Practice short-hop setups and forward or mirrored sideways dodges that would be used near landing in-game.

## How to practice

1. Select forward, left or right. Match jump and directional air-roll bindings.
2. Tap jump. For forward dashes, tilt back with the stick; for sideways dashes, use opposite directional air roll during the setup.
3. Dodge toward your chosen direction near the landing in-game. In standalone practice, focus on the adjustable input interval and direction.

## Default coaching targets

| Input | Target |
| --- | --- |
| Hop to dodge | 180–650 ms |
| First jump hold | ≤65 ms |
| Dodge angle | 0° forward or ±90° sideways, tolerance ±30° |
| Setup | Backward stick for forward dash; opposite directional air roll for sideways dash, observed before dodge |

All targets are adjustable and use real-time browser Gamepad API input. The timing window is an exploratory practice preset, not a landing detector or a guarantee of acceleration. The values are initial coaching choices rather than experimentally validated Rocket League thresholds. Angles are measured from forward (-Y). A polling gap over 150 ms, disconnect or hidden page discards incomplete attempts. Changing settings resets the session. A held button is not counted as repeated presses.

## Features

Live analog-stick target visualization, per-attempt feedback, session statistics and streaks, input timeline, adjustable bindings and targets, CSV export, optional local rhythm cue, and ten languages including Arabic RTL. The web guide has a schematic Octane animation and synchronized controller illustration with slow motion and pause. The standalone HTML contains the same input trainer without the 3D lesson or external dependencies. No BakkesMod or game access is required. No official anti-cheat approval is claimed.

## References and credits

[Wave dash guide](https://learnrl.com/mechanics/wave-dash). The Octane model by Jako is reused under [CC BY 4.0](../speedflip-lab/assets/octane.LICENSE.md). The lesson is illustrative, not simulated game physics. This is an independent fan project.

## Development and testing

Run from the repository root:

```sh
node shared/tests/ground-engine.cjs
node shared/scripts/build-ground-offline.mjs --check
python -m http.server 8080
```

Open http://localhost:8080/wavedash-lab/ and test the controls, direction selection, actual controller mapping, timing, language switching, animation and CSV. Test offline.html locally without network access. Real-controller testing is needed before calibrating the default targets.

[Support on Ko-fi](https://ko-fi.com/rotzbubedev)

## Training library

[Return to RL Mechanics Lab](https://rotzbube.github.io/rl-mechanics-trainer/) | [Speedflip Lab](https://rotzbube.github.io/rl-mechanics-trainer/speedflip-lab/) | [Wall Dash Lab](https://rotzbube.github.io/rl-mechanics-trainer/walldash-lab/) | [Chain Dash Lab](https://rotzbube.github.io/rl-mechanics-trainer/chaindash-lab/) | [Half Flip Lab](https://rotzbube.github.io/rl-mechanics-trainer/halfflip-lab/)
