# Pārsa — Persepolis before the fire

An interactive 3D reconstruction of Persepolis, the ceremonial capital of the Achaemenid Empire, as it stood in
spring 330 BCE, shortly before Alexander's fire. Fly over the terrace or walk it: the Great Stairway, the Gate of
All Nations, the Apadana, the Hall of 100 Columns, the palaces, the Treasury and the royal tombs.

## Website

**https://persepolis.cocode.dk** opens in a current browser that supports 3D graphics (WebGL).
AI agents can move the camera and look up monuments through WebMCP tools, listed in
[`/llms.txt`](https://persepolis.cocode.dk/llms.txt).

## Develop

```sh
npm ci
npm run dev     # http://127.0.0.1:4173
npm run check   # stairway validator and tests
npm run build   # static site in dist/
```

Releases are cut by hand from the **Release and publish** workflow (choose patch, minor or major). The Git tag is
the version; the workflow builds the site with that version, attaches `persepolis-site.zip` with build provenance
to the GitHub Release, and deploys the site to GitHub Pages. The latest build is always at
`https://github.com/cocodedk/persepolis/releases/latest/download/persepolis-site.zip`.

The research behind the model is in [`docs/`](docs/).

---

Created by [Babak Bandpey](https://linkedin.com/in/babakbandpey) · Built by [Cocode](https://cocode.dk)
