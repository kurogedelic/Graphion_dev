# 3D components and geometry
The browser assembly is generated in millimetres from the current OpenSCAD default values. It uses actual 3D meshes, not an SVG perspective drawing. The parameter editor recalculates travel and footprint with the same layout equations; it is not a CAD collision solver and does not update the SCAD file automatically. Rods/screws are never instructed to be cut; enter measured full lengths. Geometry edits reset simulated position and trace. Default nominal base 490 × 458; travel 258 × 210; A5 210 × 148. The donor-specific motor depth and bearing sizes are unmeasured. The provisional side electronics pocket remains for comparison, not final under-base packaging.

## Component assets
The current mesh library is original parametric geometry in graphion-3d.js, not imported third-party CAD:
- NEMA17: housing 42 mm nominal (SCAD), adjustable depth 40 mm default, 31 mm hole pitch, Ø22 boss, Ø5 shaft; projection 23.5 mm reference. Reference [17HS15-1504S STEP, CC0](https://www.innerscene.com/tools/library/3d-parts/nema-17-stepper-motor-17hs15-1504s-18351bc8). The reference motor differs from unmeasured donor. Mount holes represented visually, not drilled solids.
- SG90: nominal 23 × 12 × 29 mm simplified body, ears and output boss. Reference [SG90 GLB, CC0](https://www.innerscene.com/tools/library/3d-parts/sg90-size-micro-servo-c67f0b8a).
- LM10UU: nominal Ø10 / Ø19 × 29 mm ring, clamp envelope. Reference [LM10UU STEP, CC0](https://www.innerscene.com/tools/library/3d-parts/lm10uu-linear-ball-bushing-e7fee712).
- Rods, screws, nuts, couplers, support roller, printed brackets, pen and PCB: generated provisional shapes. Lead-screw helix is a visual guide, not thread manufacturing geometry. Known Y clamp/nut conflict remains.
External STEP/GLB downloads were not imported; linked as candidates for replacement after actual measurements. No claim of donor exact fit.

## Runtime
Three.js r159 (MIT) vendored for classic script/file:// offline compatibility. No CDN. Download the docs folder (including vendor and graphion-3d.js) or clone repo; open index.html. WebGL required for 3D; otherwise fallback to original nominal 2D view, geometry apply disabled. Drag to orbit; Shift/right drag to pan; wheel zoom; keyboard arrows/+/- while canvas focused; Top/Front/Side/3D and Fit; click a component for dimensions. Toggle base/electronics. XY/pen/drawing trace share G-code playback state. No live machine control.
Validation: JavaScript syntax, DOM literal-ID crosscheck, nominal layout equation assertions and invalid-length rejection checked. WebGL render and browser interactions not yet tested. 
