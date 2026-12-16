# Web interface
Reference: [kurogedelic/Design — DESIGN.md](https://github.com/kurogedelic/Design/blob/main/DESIGN.md), section 12 (machine simulator), reviewed 2026-12-16.

The offline simulator uses a dominant machine canvas, bottom toolbar, collapsible G-code/position inspector, status bar, and contextual help. Light/dark and English/Japanese follow browser/system by default; manual overrides and inspector/view preferences are stored locally when available. Inter is preferred when locally installed, with Helvetica/system Japanese fallbacks; no bundled fonts or external font requests. Regular Phosphor SVG icons are embedded under MIT (see THIRD_PARTY_LICENSES.txt). No external runtime dependencies, no machine transport. Numeric XY entry and sliders share the same motion state; explicit stop raises the simulated pen. G-code parsing and motion geometry remain provisional (see help). Native textarea undo/redo is retained; no custom document history. No GitHub Pages publication or live hardware control. Browser visual and interaction validation pending.


## 3D workspace
Three.js r159 is now vendored for offline WebGL. Download the entire docs folder, not index.html alone. Default 3D workspace, orthographic views, selection, visibility toggles and dimension editor; original nominal 2D fallback. See [models.md](models.md). Browser validation pending.
