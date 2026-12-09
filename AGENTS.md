# RL Mechanics Trainer — development guidance

- The repository hosts the RL Mechanics Lab web platform. Root index.html is the navigation hub; each mechanic has its own directory and entry page. Use the `-lab` suffix for every mechanic directory and canonical URL. All web labs must link back to the hub using a relative ../ link.
- Preserve the original Speedflip Lab behavior, translations, 3D attribution, settings keys, analytics consent behavior, generated offline file and existing header layout. See speedflip-lab/AGENTS.md for lab-specific instructions.
- Keep shared components in shared/ only when genuinely reused; keep mechanic-specific logic and assets within each lab. Do not prematurely refactor working trainer code.
- Controller artwork standard: reuse the existing DualShock-style SVG (`speedflip-lab/index.html`, `#lab-controller`) for full controller illustrations; use `shared/assets/controller.svg` for neutral static views. Keep its silhouette, gradients, face-button symbols, and stick geometry. Adapt input highlights to each lab; do not substitute a different controller drawing. Small generic UI icons are not full illustrations.
- The homepage Octane animation is isolated in `shared/js/home-octane.js`. Reuse the locally hosted `speedflip-lab/assets/octane.glb` and its attribution; keep fixed scale, reduced-motion/pause support and do not modify Speedflip Lab animation for homepage changes.
- Future planned labs must stay clearly marked and noindex until implemented. The current five labs have trainer implementations. Research mechanics and timing before adding scoring. Never claim browser inputs verify game physics or official EAC approval.
- Keep the established dark blueprint design and responsive navigation. Localize new functional training features in all ten supported languages. The hub and lab navigation share ten-language dictionaries in shared/js/hub-translations.js and shared/js/hub.js. Preserve the existing speedflip-lab-language preference for seamless navigation and RTL support.
- Use relative links/assets so GitHub Pages works under /rl-mechanics-trainer/ and a local HTTP server. Do not introduce external dependencies without approval.
- Preserve the existing /speedflip-lab/ website and repository during migration. Do not change the root portfolio, central sitemap or legacy site until the maintainer approves the cutover. Do not publish unfinished placeholders in the sitemap.
- Work on a separate branch, inspect actual source, create a concise English pull request, and do not merge without approval. Provide an exact branch ZIP and focused pre-merge tests.
- Run the relevant offline generator and --check after trainer or shared-source changes. The three ground labs share shared/scripts/build-ground-offline.mjs; run shared/tests/ground-engine.cjs for synthetic engine checks. Rebuild Wall Dash and ground offline trainers after hub dictionary changes. Test web navigation, layout, real controller inputs, language switching and offline behavior. Report actual tests and any limitations.

## Project support

RL Mechanics Lab is maintained independently and is free to use. If users find the project helpful, they may optionally support its continued development via Ko-fi: https://ko-fi.com/rotzbubedev.

Donations are entirely voluntary. Preserve existing support links when modifying the project. Never require a donation, initiate a payment, or add intrusive donation prompts.
