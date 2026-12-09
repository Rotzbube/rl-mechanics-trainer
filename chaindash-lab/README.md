# Chain Dash Lab

Part of [RL Mechanics Lab](../README.md).

[Open web trainer](https://rotzbube.github.io/rl-mechanics-trainer/chaindash-lab/) | [Standalone offline trainer](https://rotzbube.github.io/rl-mechanics-trainer/chaindash-lab/offline.html)

Practice the ground-based chain-dash pattern with repeated short hops, opposite directional air roll, diagonal dodge and held powerslide.

## How to practice

1. Select the left or right dash direction and map jump, directional air roll and powerslide to your controller.
2. Start with a short jump, hold powerslide and use air roll opposite your chosen dash direction during the setup.
3. Press jump again with the stick diagonally toward the chosen direction. Release and quickly re-hop, then repeat in the same direction.

## Default coaching targets

| Input | Target |
| --- | --- |
| Hop to dodge | 120–500 ms |
| First jump hold | ≤60 ms |
| Dodge angle | ±45° from forward (selected side), tolerance ±25° |
| Dodge to next hop | ≤100 ms |
| Setup | Opposite air-roll input observed before dodge; powerslide continuously held across the hop and dash, and between linked dashes |

All targets are adjustable and use real-time browser Gamepad API input. The first evaluated dash does not require a previous re-hop. Later dashes also evaluate the preceding re-hop delay and powerslide continuity. Long gaps reset the chain. The values are initial coaching choices rather than experimentally validated Rocket League thresholds. Angles are measured from forward (-Y). A polling gap over 150 ms, disconnect or hidden page discards incomplete attempts. Changing settings resets the session. A held button is not counted as repeated presses.

## Features

Live analog-stick target visualization, per-attempt feedback, session statistics and streaks, input timeline, adjustable bindings and targets, CSV export, optional local rhythm cue, and ten languages including Arabic RTL. The web guide has a schematic Octane animation and synchronized controller illustration with slow motion and pause. The standalone HTML contains the same input trainer without the 3D lesson or external dependencies. No BakkesMod or game access is required. No official anti-cheat approval is claimed.

## References and credits

[Ground chain dash and wavedash guide](https://www.gamepressunited.com/rocket-league-blog/complete-wavedash-tutorial/). The Octane model by Jako is reused under [CC BY 4.0](../speedflip-lab/assets/octane.LICENSE.md). The lesson is illustrative, not simulated game physics. This is an independent fan project.

## Development and testing

Run from the repository root:

```sh
node shared/tests/ground-engine.cjs
node shared/scripts/build-ground-offline.mjs --check
python -m http.server 8080
```

Open http://localhost:8080/chaindash-lab/ and test the controls, direction selection, actual controller mapping, timing, language switching, animation and CSV. Test offline.html locally without network access. Real-controller testing is needed before calibrating the default targets.

[Support on Ko-fi](https://ko-fi.com/rotzbubedev)

## Training library

[Return to RL Mechanics Lab](https://rotzbube.github.io/rl-mechanics-trainer/) | [Speedflip Lab](https://rotzbube.github.io/rl-mechanics-trainer/speedflip-lab/) | [Wall Dash Lab](https://rotzbube.github.io/rl-mechanics-trainer/walldash-lab/) | [Half Flip Lab](https://rotzbube.github.io/rl-mechanics-trainer/halfflip-lab/) | [Wave Dash Lab](https://rotzbube.github.io/rl-mechanics-trainer/wavedash-lab/)
