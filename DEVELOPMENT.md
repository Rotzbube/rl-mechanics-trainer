# Platform development

## Initial migration

The full tracked file tree of [Speedflip Lab](https://github.com/Rotzbube/speedflip-lab) at commit `5c8f426b19451a1f4e9c9f9ccc573651ca424bc6` was imported under speedflip-lab/. This is a source snapshot, not an import of Git history. The original repository and URL are retained. The trainer logic, shared trainer translations, 3D model, license, animation, styles and generated offline HTML remain byte-identical; only web navigation, web localization, URL-dependent metadata/analytics, and lab documentation were adjusted.

The repository is deliberately modular: index.html is the hub; speedflip-lab/, walldash-lab/, chaindash-lab/, halfflip-lab/, wavedash-lab/ and stall-lab/ are separate labs. shared/css/ contains navigation and hub styling. Future shared input components can be extracted after validating each mechanic. Wall Dash Lab has its own engine, trainer, localization, animation, offline build and synthetic tests. Chain Dash, Half Flip, Wave Dash and Stall share the ground trainer, engine, translations, stylesheet and schematic animation under shared/. Each lab has its own entry page and generated standalone trainer.

## Hub localization

The hub and lab pages use shared/css/hub.css, shared/js/hub-translations.js and shared/js/hub.js. English is the static fallback; all ten locales mirror Speedflip Lab. The shared language preference remains `speedflip-lab-language`, so the same selection carries across pages. Lab names and schematic identifiers are intentionally kept as consistent brand names. When adding a new lab, add its card and relative link in index.html, localize its description in every locale, and provide a return link. Check desktop, narrow mobile and RTL layouts.

## Homepage Octane and controller artwork

The homepage uses the same locally hosted Jako Octane GLB and blueprint rendering approach as Speedflip Lab, with an isolated 16-second cinematic loop (jump, longitudinal roll, landing and a slow turntable rotation). The full sequence uses one fixed orthographic scale. The loop pauses when offscreen or hidden; reduced-motion users see a static pose by default. If WebGL is unavailable, the original geometry is rendered as a static Canvas 2D fallback. The original model credit is linked on the homepage. No external model or animation dependency is added.

For full controller illustrations in future labs, use the existing DualShock-style design in `speedflip-lab/index.html` (`#lab-controller`). A neutral static reference is available at `shared/assets/controller.svg`; for live input feedback reuse the original SVG geometry and adapt the highlights. Do not change the existing Speedflip illustration unnecessarily.

## Lab URLs

Use `speedflip-lab/`, `walldash-lab/`, `chaindash-lab/`, `halfflip-lab/` `wavedash-lab/` and `stall-lab/` as the canonical lab directories. The separate original `/speedflip-lab/` website remains unchanged.

## Wall Dash Lab

See [Wall Dash Lab documentation](walldash-lab/README.md) for the separate practice profiles, research limitations, controls and tests. Generate its standalone trainer with `node walldash-lab/scripts/build-offline.mjs` and verify with `--check`. Run `node walldash-lab/tests/engine.cjs` for synthetic engine checks. Rebuild the Wall Dash offline HTML after changes to its shared markup, styles, trainer, engine or either shared hub language file.

## Ground mechanic labs

The shared engine in `shared/js/ground-engine.js` has distinct profiles for Chain Dash, Half Flip, Wave Dash and Stall. The renderer reuses the existing locally hosted Octane geometry and controller artwork. These are schematic demonstrations and adjustable coaching presets, not measured physics thresholds. Each new lab has its own README explaining the default practice sequence and limits.

From the repository root:

```sh
node shared/tests/ground-engine.cjs
node shared/scripts/build-ground-offline.mjs
node shared/scripts/build-ground-offline.mjs --check
node walldash-lab/scripts/build-offline.mjs --check
```

Regenerate both the ground and wall offline builds if the shared hub translations change. Do not edit generated offline files manually. Use a real controller to validate the input mapping, timing, recovery and browser behavior before treating the coaching presets as calibrated.

## Local testing

Extract the branch ZIP and run from the repository root:

```sh
python -m http.server 8080
```

Open http://localhost:8080/ and follow all six lab links. Each page must have a working return link. Open each lab, check the 3D model, language switching, demo and controller input. Test all standalone offline HTML files separately.

```sh
node speedflip-lab/scripts/build-offline.mjs --check
```

After changes to shared Speedflip trainer sources, regenerate with node speedflip-lab/scripts/build-offline.mjs. See [Speedflip development notes](speedflip-lab/DEVELOPMENT.md) for scoring details.

## Deployment and cutover

The new GitHub Pages base is https://rotzbube.github.io/rl-mechanics-trainer/. Enable Pages from main / (root) after review if not already enabled. Verify the new site before changing the old published site, its canonical/redirect strategy, or the portfolio and central sitemap in Rotzbube/rotzbube.github.io. Do not delete the original repository. Do not list planned lab pages in the sitemap. Analytics retains the Speedflip beacon and prior consent guard with the new production pathname; no tracking is added to the hub or the other labs.
