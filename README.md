# RL Mechanics Trainer

A free, browser-based Rocket League mechanics training platform focused on controller inputs, timing and muscle memory. No BakkesMod or game installation is required for standalone input practice.

This is a personal passion project, built to make learning difficult mechanics a little easier. The goal is to bring several dedicated trainers together in one place.

## Mechanics

| Trainer | What you can practice | Status |
| --- | --- | --- |
| [Speedflip Lab](https://rotzbube.github.io/speedflip-lab/) | Diagonal dodge angles, flip cancel timing, jump timing and kickoff input sequences. | Available |
| Wall Dash Lab | Repeated wall dash inputs using alternating left/right stick movements or a held sideways stick with repeated jumps. Focus on rhythm and jump intervals. | Planned |
| Chain Dash Lab | Linking consecutive dashes and practicing consistent jump timing and directional inputs. | Planned |
| Half Flip Lab | Backflip, flip cancel and air roll input sequences to practice turning around quickly. | Planned |
| Wave Dash Lab | Directional dodge and jump timing for landing-based acceleration techniques. | Planned |

The existing Speedflip Lab has been imported into [`speedflip/`](speedflip/README.md). The [original live trainer](https://rotzbube.github.io/speedflip-lab/) remains available during the migration. The new platform has a multilingual navigation hub and reserved pages for the four planned labs; those trainers are not implemented yet. The hub and planned lab pages support the same ten languages as Speedflip Lab, including Arabic RTL.

## Repository structure

```text
index.html       # RL Mechanics Lab home
shared/          # Platform navigation and hub styles
speedflip/       # Existing trainer, web guide, assets and offline build
walldash/        # Planned lab
chaindash/       # Planned lab
halfflip/        # Planned lab
wavedash/        # Planned lab
```

See [development documentation](DEVELOPMENT.md) for the migration and local testing.

## How it works

The platform is designed around the browser's Gamepad API. Connect a compatible controller and practice without opening Rocket League, or keep the trainer visible on a second monitor while playing, if your browser and controller support background gamepad input.

The existing Speedflip Lab measures controller inputs without accessing or modifying Rocket League or injecting code into the game. It does not require disabling Easy Anti-Cheat (EAC). The planned trainers will follow the same browser-based approach.

## Project goals

- Dedicated input analysis and feedback for each mechanic.
- Configurable controller bindings and training targets.
- Visual guides, input timelines and session statistics.
- Consistent interface and shared settings across trainers.
- Multilingual support and standalone offline training where practical.

Training targets are practice aids, not official game physics thresholds. A browser-based trainer cannot verify vehicle position, wall contact, landing, or whether a mechanic succeeded in-game.

## Feedback

Suggestions, bug reports and feedback from players are welcome through [GitHub Issues](https://github.com/Rotzbube/rl-mechanics-trainer/issues).

## Support the project

All trainers are intended to remain free. If you find the project useful and want to support its development, you can optionally donate through Ko-fi.

[![Support on Ko-fi](https://img.shields.io/badge/Support_on_Ko--fi-FF5E5B?style=for-the-badge&logo=ko-fi&logoColor=white)](https://ko-fi.com/rotzbubedev)

[Developer website](https://rotzbube.github.io/) · [GitHub profile](https://github.com/Rotzbube)

## Disclaimer

RL Mechanics Trainer is an independent fan project and is not affiliated with or endorsed by Epic Games or Psyonix. Rocket League belongs to its respective rights holders. Browser input measurements may differ from actual in-game measurements. No official anti-cheat approval is claimed.
