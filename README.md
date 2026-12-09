# RL Mechanics Lab

**Free Rocket League mechanics training, right in your browser.**

RL Mechanics Lab is a collection of interactive controller trainers designed to help you improve your timing, understand your inputs and build muscle memory. Practice alongside Rocket League on a second monitor or train independently without launching the game.

[![Open RL Mechanics Lab](https://img.shields.io/badge/Open-RL_Mechanics_Lab-54D7F0?style=for-the-badge)](https://rotzbube.github.io/rl-mechanics-trainer/)
[![Support on Ko-fi](https://img.shields.io/badge/Support_on-Ko--fi-FFDD91?style=for-the-badge&logo=ko-fi)](https://ko-fi.com/rotzbubedev)

## Training labs

| Lab | Training focus | Status |
| --- | --- | --- |
| [Speedflip Lab](https://rotzbube.github.io/rl-mechanics-trainer/speedflip-lab/) | Dodge angles, flip cancel timing, jump timing and kickoff inputs | Available |
| [Wall Dash Lab](https://rotzbube.github.io/rl-mechanics-trainer/walldash-lab/) | Alternating stick movements or a held sideways stick with repeated jumps, rhythm and timing | Available (beta) |
| [Chain Dash Lab](https://rotzbube.github.io/rl-mechanics-trainer/chaindash-lab/) | Consecutive dash inputs, directional control and consistent jump timing | In development |
| [Half Flip Lab](https://rotzbube.github.io/rl-mechanics-trainer/halfflip-lab/) | Backflip, flip cancel and air roll input sequences | In development |
| [Wave Dash Lab](https://rotzbube.github.io/rl-mechanics-trainer/wavedash-lab/) | Dodge direction and jump timing for landing-based acceleration | In development |

Each lab is dedicated to a specific mechanic. Choose a trainer from the homepage and return to the training library whenever you want to switch mechanics. Labs marked **In development** are not playable yet.

## How to train

1. Open [RL Mechanics Lab](https://rotzbube.github.io/rl-mechanics-trainer/) and choose an available trainer.
2. Connect a compatible USB or Bluetooth controller and press a button to activate it in your browser.
3. Match your controller bindings to your in-game settings.
4. Practice the mechanic and use the feedback to refine your inputs.

**Second monitor:** Keep the trainer visible while playing Rocket League in Free Play or a training pack. Background controller input depends on your browser, controller and system configuration. If inputs stop updating, refocus the browser and check controller detection.

**Standalone:** Practice with just your controller, without running Rocket League. For offline practice, [download Speedflip Lab as a standalone HTML file](https://rotzbube.github.io/rl-mechanics-trainer/speedflip-lab/offline.html) and open it locally in a compatible desktop browser.

## Features

The Speedflip Lab includes:

- Live controller input visualization and adjustable training targets.
- Dodge angle, flip cancel and jump timing analysis.
- Custom controller bindings, free practice and continuous kickoff modes.
- Session statistics, input timelines and CSV export.
- Interactive 3D Octane animations, visual controller guides and an embedded tutorial.
- A self-contained offline trainer.

Wall Dash Lab includes separate alternating-stick and held-stick input trainers, configurable timing and direction targets, live input timelines, session statistics, optional rhythm clicks, synchronized Octane and controller lessons, and a standalone offline trainer. The other labs are still in development.

## Languages

English, Deutsch, Français, Español, Português (Brasil), Italiano, العربية, Nederlands, Polski and Türkçe.

The homepage, lab navigation, Speedflip Lab and Wall Dash Lab support all ten languages, including right-to-left layout for Arabic. Your language preference is retained when switching between labs.

## No BakkesMod required

RL Mechanics Lab uses the browser's Gamepad API to read controller inputs. The available trainers do not access or modify Rocket League, inject code into the game or require Easy Anti-Cheat (EAC) to be disabled. No game installation is needed for standalone input practice.

The trainers analyze inputs rather than actual game physics. They cannot verify vehicle position, wall contact, landing or successful execution in-game. Timing measurements can vary with hardware and browser polling. This project has no official anti-cheat approval.

## Feedback & support

This is a personal passion project and the trainers are free to use. Suggestions, bug reports and feedback are welcome through [GitHub Issues](https://github.com/Rotzbube/rl-mechanics-trainer/issues).

If you enjoy the project and would like to support its development, donations are completely optional.

[![Ko-fi](https://img.shields.io/badge/Support_me_on-Ko--fi-FF5E5B?style=for-the-badge&logo=ko-fi&logoColor=white)](https://ko-fi.com/rotzbubedev)

## Credits & development

- Octane 3D model by [Jako](https://sketchfab.com/fairlight51), licensed under CC BY 4.0. See the [full model attribution](speedflip-lab/assets/octane.LICENSE.md).
- Speedflip training targets are informed by [Tyni SpeedFlipTrainer](https://github.com/tynidev/SpeedFlipTrainer); see the [target rationale](speedflip-lab/DEVELOPMENT.md#training-targets).
- For repository structure, local testing and development instructions, see [DEVELOPMENT.md](DEVELOPMENT.md).

## Disclaimer

RL Mechanics Lab is an independent fan project and is not affiliated with or endorsed by Epic Games or Psyonix. Portions of the materials used are trademarks and/or copyrighted works of Epic Games, Inc. All rights reserved by Epic. This material is not official and is not endorsed by Epic.
