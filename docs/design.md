# Mechanical design / Rev.0

## Requirements
- HP 9862A-like fixed-paper flatbed. A5 landscape (210 x 148 mm), target usable drawing area at least 200 x 140 mm. Pen height is exempt from the low-profile rule.
- Reuse donor parts first. Do not cut any rods or lead screws. Compactness is optimized around actual uncut part lengths; A4 is not a requirement. No fixed outer footprint until measured.
- Arrange actual donor parts around A5 paper before buying or cutting a base. MDF or another flat board with reused aluminum reinforcement is sufficient for skeleton; paper held with tape initially. No electrostatic mat modification.
- Keep mechanical parts below the NEMA17 42 mm envelope where practical.
- X drive fixed, Y motor travels with X carriage; parallel rods and lead screw per axis, same nominal center height.
- Front roller supports vertical load only; do not constrain lateral motion redundantly.
- Keep metal donor rods/frame as structural members; PLA for joints and covers. Prototype without covers. Electronics eventually concealed in base.
- Reserve third NEMA17 for camera pan, not plotter Z.

## CAD nominal dimensions (mm)
| Item | Value |
|---|---:|
| X/Y shaft length | 360 / 290 |
| Shaft diameter | 10 |
| Bearing OD / length | 19 / 29 |
| X/Y screw envelope length | 320 / 250 |
| X/Y rod spacing | 60 / 38 |
| Axis center Z | 24 |
| Base / bed thickness | 3 / 3 |
| Bed surface Z | 9 |
| A5 paper | 210 x 148 |
| Provisional drawing plate | 230 x 168 |
| Target paper drawing area | 200 x 140 minimum |
| X travel | 258 |
| Y travel | 210 |
| Base plan | 490 x 458 |
| Motor top Z | 45 |
| Target cover height | 48–50 |

These are assumptions from the previous full-travel layout, NOT measured donor dimensions. The CAD now depicts A5 paper; nominal full machine travel and footprint are retained because rods and screws must not be cut. Actual enclosure footprint remains unresolved. The side electronics bay is a placeholder; final electronics should be hidden below the base without raising the entire mechanism unnecessarily. Known CAD blockers: Y clamp/nut envelope overlap, screw axial support, nut mounting, roller height adjustment, detailed pen head, cable routing and end-of-travel collision checks. Do not print the full assembly.

## Assembly
Use donor shaft end blocks where possible. X bearings: four, Y: two initially; use split clamps with adjustable alignment. Mount one rail as datum and adjust the other; check movement with the screw disconnected. Use the original nut, coupler and axial support where possible, with adjustable nut mount. Avoid overconstraining the far end of each screw. Support the front of Y arm with a height-adjustable roller on a straight strip; add structural metal spine if torsion requires it. Keep the moving Y motor in front of the X guides rather than stacked above them. Check motor, fork and cable envelopes at both extremes.

## Pen
SG90 horizontal, cam lifts a floating vertical slider by 4–5 mm; gravity/light spring sets pressure, servo does not press the tip. Replaceable head plate. Start with one of the existing STABILO point 88 pens. Later use a removable PLA cartridge, mechanical locating surfaces, passive magnetic retention, fixed rack and tip-height adjustment. Pen tips must touch nothing when parked. Use existing uncapped pens during a drawing session; manually recap after use, optionally provide simple cap storage. No powered cap station or automatic drying seal. Rack placement and docking paths must be validated against actual travel; do not sacrifice drawing space without measuring. Solenoid and belt conversion deferred.

## PLA
0.2 mm layers, 5 perimeters, 35–40% infill as starting settings. Split bearing clamps, M3 through bolts and washers, motor mounts with ribs and metal load-spreading washers. Avoid sustained thermal load and over-tightening bearings. Fit coupon first. Design final cover after functional test.

## References
- HP 9862A service manual: https://bukosek.si/hardware/collection/hp-9830a/9862a-service-manual-09862-90011.pdf
- Rikadenki wire drive teardown: https://capolight.wordpress.com/2012/04/14/old-school-scientific-pen-plotter-teardown/
- GRBL: https://github.com/gnea/grbl
