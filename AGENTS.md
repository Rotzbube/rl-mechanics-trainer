# RL Mechanics Trainer — development guidance

- The repository hosts the RL Mechanics Lab web platform. Root index.html is the navigation hub; each mechanic has its own directory and entry page. All web labs must link back to the hub using a relative ../ link.
- Preserve the original Speedflip Lab behavior, translations, 3D attribution, settings keys, analytics consent behavior, generated offline file and existing header layout. See speedflip/AGENTS.md for lab-specific instructions.
- Keep shared components in shared/ only when genuinely reused; keep mechanic-specific logic and assets within each lab. Do not prematurely refactor working trainer code.
- Planned labs are placeholders, not functional trainers. Keep them clearly marked and noindex until implemented. Research mechanics and timing before adding scoring. Never claim browser inputs verify game physics or official EAC approval.
- Keep the established dark blueprint design and responsive navigation. Localize new functional training features in all ten supported languages. The hub and placeholders share ten-language dictionaries in shared/js/hub-translations.js and shared/js/hub.js. Preserve the existing speedflip-lab-language preference for seamless navigation and RTL support.
- Use relative links/assets so GitHub Pages works under /rl-mechanics-trainer/ and a local HTTP server. Do not introduce external dependencies without approval.
- Preserve the existing /speedflip-lab/ website and repository during migration. Do not change the root portfolio, central sitemap or legacy site until the maintainer approves the cutover. Do not publish unfinished placeholders in the sitemap.
- Work on a separate branch, inspect actual source, create a concise English pull request, and do not merge without approval. Provide an exact branch ZIP and focused pre-merge tests.
- Run the speedflip offline generator and --check after shared speedflip changes. Test web navigation, layout, real controller inputs, language switching and offline behavior. Report actual tests and any limitations.
