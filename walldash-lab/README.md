# Wall Dash Lab

Part of [RL Mechanics Lab](../README.md).

[Open the web trainer](https://rotzbube.github.io/rl-mechanics-trainer/walldash-lab/) · [Offline trainer](https://rotzbube.github.io/rl-mechanics-trainer/walldash-lab/offline.html)

This initial release is a browser-based input practice aid, not a game-physics simulator.

## Training methods

- **Alternating stick**: practice a pair of jump presses, observing a move away from the selected wall and then a directional input toward it at the second press. Default press-to-press target: 60–100 ms; first hold up to 50 ms; raw stick angle 50–70° from forward, mirrored per wall.
- **Held stick**: practice repeated individual jump presses while maintaining a directional input toward the selected wall. Each adjacent pair is evaluated. Default exploratory interval 25–90 ms, hold up to 50 ms and raw angle 45–110° from forward. Adjust the angle and interval for your own technique.

These are deliberately different practice profiles. The controlled method is informed by [Wall Dash Coach](https://github.com/samuelkassi/walldashcoach) (controlled double press, speed-dependent limits, around 50–60° in its in-game observations) and [Wall Dash Trainer](https://bakkesplugins.com/plugin/556) (roughly 80–95 ms tested for a directional-air-roll variant). Neither source establishes success thresholds for the held-stick spam method. The latter range is an initial coaching choice, not a measured game threshold. The [linked tutorial](https://www.youtube.com/watch?v=YD0otaLhm9A) is provided for viewing; its full transcript was not available during implementation.

The trainer measures real-time browser button edges and raw axes; no game speed, throttle, air roll, physics, surface or contact state is observed. Angles are measured from forward (-Y), not the game dodge vector. Results describe input targets only. An idle gap above 600 ms, a polling gap above 150 ms, a disconnected controller or a hidden page discards incomplete input sequences. The alternating method looks for an observed opposite-side input since the previous pair; it does not demand that it occur on exactly the first press. In held mode every sampled input between presses must remain inside the target zone. Defaults and controller button/axis indices are editable, including an optional reset button. Settings changes reset the current session to avoid mixing profiles. A fresh release is required before a new press after interruption.

The statistics describe matching inputs and their streak, average and standard deviation of observed intervals; CSV exports the most recent 10,000 evaluated sequences. The rhythm cue generates optional local clicks, not input automation. Animation is schematic, mirrored by wall and linked to the selected method; the controller illustration uses the cross button as a visual reference and shows the configured button index in the label. The slow-motion lesson is illustrative, not a calibrated timeline. The Octane model is credited to Jako ([CC BY 4.0 attribution](../speedflip-lab/assets/octane.LICENSE.md)).

## Testing and offline build

Run from the repository root:

```sh
node walldash-lab/tests/engine.cjs
node walldash-lab/scripts/build-offline.mjs
node walldash-lab/scripts/build-offline.mjs --check
python -m http.server 8080
```

Open http://localhost:8080/walldash-lab/ and test both methods, both wall sides, controller mapping, timing, language changes (including Arabic RTL), animation, rhythm cue, CSV and return navigation. Open offline.html independently to test the self-contained trainer. The offline build excludes the 3D model, video and external links. Actual controller/game practice is required to validate the coaching targets.

No BakkesMod or game access is required. No official anti-cheat approval is claimed.

## Training library

[Return to RL Mechanics Lab](https://rotzbube.github.io/rl-mechanics-trainer/) | [Speedflip Lab](https://rotzbube.github.io/rl-mechanics-trainer/speedflip-lab/) | [Chain Dash Lab](https://rotzbube.github.io/rl-mechanics-trainer/chaindash-lab/) | [Half Flip Lab](https://rotzbube.github.io/rl-mechanics-trainer/halfflip-lab/) | [Wave Dash Lab](https://rotzbube.github.io/rl-mechanics-trainer/wavedash-lab/)
