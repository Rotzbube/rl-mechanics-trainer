# Platform development

## Initial migration

The full tracked file tree of [Speedflip Lab](https://github.com/Rotzbube/speedflip-lab) at commit `5c8f426b19451a1f4e9c9f9ccc573651ca424bc6` was imported under speedflip/. This is a source snapshot, not an import of Git history. The original repository and URL are retained. The trainer logic, shared trainer translations, 3D model, license, animation, styles and generated offline HTML remain byte-identical; only web navigation, web localization, URL-dependent metadata/analytics, and lab documentation were adjusted.

The repository is deliberately modular: index.html is the hub; speedflip/, walldash/, chaindash/, halfflip/ and wavedash/ are separate labs. shared/css/ contains navigation and hub styling. Future shared input components can be extracted after validating each mechanic. Planned labs are noindex placeholders without trainer implementations.

## Local testing

Extract the branch ZIP and run from the repository root:

```sh
python -m http.server 8080
```

Open http://localhost:8080/ and follow all five lab links. Each page must have a working return link. Open Speedflip Lab, check the 3D model, language switching, demo and controller input. Test its offline HTML separately.

```sh
node speedflip/scripts/build-offline.mjs --check
```

After changes to shared Speedflip trainer sources, regenerate with node speedflip/scripts/build-offline.mjs. See [Speedflip development notes](speedflip/DEVELOPMENT.md) for scoring details.

## Deployment and cutover

The new GitHub Pages base is https://rotzbube.github.io/rl-mechanics-trainer/. Enable Pages from main / (root) after review if not already enabled. Verify the new site before changing the old published site, its canonical/redirect strategy, or the portfolio and central sitemap in Rotzbube/rotzbube.github.io. Do not delete the original repository. Do not list planned lab pages in the sitemap. Analytics retains the Speedflip beacon and prior consent guard with the new production pathname; no tracking is added to the hub or placeholders.
