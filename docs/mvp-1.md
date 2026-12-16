# Graphion MVP #1 — physical prototype baseline (2026-12-16)

Status: design proposal for a physical prototype, not fabrication CAD. Supersedes the rear-rack idea in Ver.3 for future construction. Existing Ver.3 simulator remains a historical comparison until the new geometry is modeled and verified. Use the [donor parts list](donor-inventory.md), not earlier guessed shaft sizes.

## Scope
- Fixed A5 paper (210 ×148); central 200 ×140 mm drawing area, two colors, automatic passive exchange, manual loading/uncapping.
- Uncut 2020 skeleton 320 ×270, fixed X NEMA17, moving Y NEMA17, independent GT2, SG90, Woodpecker/GRBL and DOIT ESP32-DevKit-V1. No aluminum table, lead screw, round shaft, extra motor, enclosure, automatic caps or new controller.
- Prioritize assembling and measuring real hardware over low-profile claims. One pen before two; no need to buy new motors before testing.

## Nominal geometry (mm)
Origin: outer front-left frame at X0 Y0, bottom Z0. X = gantry translation, Y = head travel on gantry. Values below are a new paper study, not measured.

| Element | Value |
|---|---|
| Frame | 320 ×270; 320 ×2, 230 ×2 |
| Moving 2020 | 270 ×1, bottom Z25, center Z35 |
| X gantry center during drawing | 40–240 |
| X gantry center at dock | 276 |
| Pen lateral offset from gantry | +54 |
| Pen center during drawing | X94–294, Y90–230 |
| A5 paper | X89–299, Y86–234 |
| Inset board | X20–300, Y82–240; 280 ×158 ×3; top Z18 |
| Tip down / up | Z18 nominal / Z23 (5 mm lift) |
| Y motor | gantry X−36, Y58; 42 ×42 body assumed |
| Y idler | Y255, Z52 belt plane retained |
| Dock pen centers | X330, Y120 and Y190 |
| Dock release | head Y−22, fork opens −X |
| Drawing / machine travel | 200 ×140 / 236 ×140 |
| Belt pitch lengths, provisional | X592 / Y434 (20T, center distance 276 /197) |

A5 drawing margins 5 mm left/right, 4 mm front/back. Board is 2 mm below frame top: moving pen MUST lift before crossing right side rail. 3 mm aluminum composite or sufficiently stiff flat sheet; support with shallow brackets and ribs as required. Keep actual paper flat and retained.

The right dock is outside the 320 mm frame, so no claim of unchanged external width. Existing motor/wheel protrusions remain; reserve ~375 ×355 mm bench space before cables/enclosure, and ~85 mm mechanism height excluding pens. Actual assembly envelope must be measured. The 54 mm pen offset increases cantilever torque; measure stiffness. The X car plate passes above the side rail with only nominal 1 mm clearance; redesign if actual wheels/bolts protrude. Move Y motor forward-strip position from Y42 to Y58 to separate its body from front X carriage; check all mounts and wiring. Add anti-racking only if needed; start with slow acceleration, rigid corner joints, adjustable 3-wheel carriages. Do not assume mini V-wheel fits the donor groove; test a single wheel and eccentric spacer first.

### Selected nominal clearance arithmetic (mm)
- raisedTipOverRail: 3.00
- paperRight: 1.00
- paperRear: 6.00
- yMotorToBoard: 3.00
- yMotorToFrontPlate: 2.00
- parkedCollarToRightRail: 2.50
- innerXWheelToRightRail: 16.38
- carriagePlateVerticalClearance: 1.00
- drawnPenToParkedCollar: 21.00
- releaseCollarSpacing: 7.00
- yIdlerToHead: 2.00
- dockPitch: 70.00

These are simple envelope differences, not full assembly/swept collision checks; 1 mm vertical and 1 mm paper edge clearance are particularly tight. Head holder/servo, actual fasteners, profile shoulders, motor brackets, cable path, wheel contact and dock mounting not resolved. Measure and revise before printing production parts.

## Passive right-side dock (mechanism concept)
Old rear dock obstructs the gantry. New rack is fixed outside right rail with two open forks arranged along Y. Fork entry is from −X (left), not from the front. Magnetic/kinematic coupling face is orthogonal to fork insertion: normal along Y, receiver approaches from −Y. Reorient the cartridge tab and locating features accordingly; merely rotating the old rack does not work.

- Cartridge: measured pen diameter, removable split collet, nominal 15 mm double flange with 10.5 mm neck; 3 mm fork thickness plus measured clearance. Fork supports the neck and prevents motion along Y/Z when seated; a light detent or lead-in may be needed. Pen tip never touches the rack.
- Receiver: short rigid cantilever from carriage; two positive locating surfaces and magnet preload, not magnets alone for alignment. A spring biases the pen up; SG90 cam presses it down through a compliant link. This reverses the old gravity-down assumption so power-off / disengaged tool tends to lift. Verify lift on the actual linkage, including servo stall/holding behavior; do not claim a fail-safe until tested.
- Return old pen: lift and verify tip clears rail; move to its Y while still inside drawing area; move +X into fork at X330; retreat head −Y22 while fork retains cartridge; move −X clear. 
- Pick up next: align empty receiver at target Y−22, move +X to dock X330; move +Y22 to mate; confirm seated; retreat −X with pen up; return to drawing XY. The perpendicular motions allow separate capture and release. Both parked pens remain outside normal gantry sweep.
- Actual fork/receiver solid geometry and linkage need a separate small bench prototype. No automatic change until repeatable parking and pickup. Add a simple tool-present switch or sensor before unattended operation.

## Build gates
| Gate | Build / test | Pass criterion (proposed, not measured) |
|---|---|---|
| A | Bare frame + gantry, one carriage test first | 200 ×140 drawing and 36 mm X reserve, free movement, no binding; no hardware collision |
| B | Both GT2 axes with stock GRBL | repeat a 100 mm move 20 times; return spread ≤0.2 mm; 100 mm square diagonal difference ≤0.5 mm; start 600 mm/min, 50 mm/s² |
| C | Inset bed + one pen + SG90 | lift ≥5 mm at tip, ≥2 mm measured clearance over rail, no marks during travels; draw square and diagonals |
| D | One isolated dock/receiver test fixture | 30 consecutive manual insertion/release cycles, no drop or binding; seating repeatability ≤0.2 mm |
| E | Two installed docks + controller | 50 consecutive automatic swaps at ≤240 mm/min near dock, verify tool presence and color registration ≤0.3 mm; stop/recovery test |

Gate D is independent of A–C and can be tested on a desk before buying all drive parts. If carriage yaw/drag exceeds gate B, consider a synchronized second X belt with shaft; do not buy that before testing. Stop and inspect whenever an interference occurs.

## BOM — provisional
Reuse: 2020 ×5, L brackets, NEMA17 ×2, Woodpecker/A4988, supply, DOIT ESP32-DevKit-V1, SG90, available switches/fasteners/wire, existing pens. Four 270 mm profiles remain spare.
New only if not on hand: one compatible V-wheel and eccentric spacer for fit test; then total 9 wheels, 3 eccentric and 6 fixed axle assemblies; GT2 6 mm open belt ~1.2 m or more including clamp allowances; 20T drive pulleys ×2, matching idlers ×2; M5/T-nut hardware, 3 mm flat board, small brackets, two magnet/steel target sets, two cartridges, two fork docks, springs and a tool-presence sensor. PLA/PETG printed prototype plates; add metal reinforcement if deflection is excessive. Measure before ordering.

## Controls
Stock GRBL runs independent XY. 20T GT2/1.8°/16 microstep gives nominal 80 steps/mm only if actual step angle and driver jumpers match. Limit switches, physical NC emergency stop and safe servo supply must be verified. DOIT ESP32-DevKit-V1 intercepts T1/T2 M6 and never sends M6 directly to stock GRBL. Pen up, wait Idle, verified machine-coordinate dock sequence, check tool state, restore work XY. On stop, reset/rehome and explicitly verify tool inventory; no blind resume. Drawing commands limited to 200 ×140, X reserve only internal change commands. Actual firmware is not implemented. Current browser simulation is not evidence of mechanical feasibility.

## Next work
Measure donor frame, actual V groove, motor body/shaft, pen diameter and switches. Build one wheel carriage and one independent cartridge/dock fixture. Update the 3D model from measured mounts and run continuous collision checks, including underside, parked tools, servo and cables, before making all printed parts.

Controller: [DOIT ESP32 pin allocation](../firmware/esp32/README.md). Tool-present, pen-up and both rack occupancy inputs are reserved; verify their mechanical engagement, polarity, debounce and failure handling before enabling unattended tool exchange.
