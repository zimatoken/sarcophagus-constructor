# Third-Party Notices — V6.0-B POC

## Three.js r160

- **Package:** `three` (Three.js)
- **Version:** `0.160.0` (REVISION = '160')
- **Source:** https://unpkg.com/three@0.160.0/ (official npm registry CDN mirror of the published package)
- **Files vendored:**
  - `vendor/three.module.js` — `build/three.module.js` (1,272,972 bytes)
  - `vendor/OrbitControls.js` — `examples/jsm/controls/OrbitControls.js` (29,868 bytes)
- **License:** MIT — Copyright 2010-2023 Three.js Authors. SPDX-License-Identifier: MIT (header preserved in `three.module.js`).
- **Usage:** ES modules loaded via import map (`"three": "./vendor/three.module.js"`). No CDN at runtime; fully offline.

## OrbitControls

- Distributed as part of the same `three@0.160.0` package under the same MIT license. Imports `from 'three'`, resolved by the import map to the vendored `three.module.js`. No version mixing.
