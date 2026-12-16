# Graphion MVP #0 — zero-purchase donor test (2026-12-16)

Objective: produce a repeatable single-pen drawing on fixed paper using surviving CNC3018 parts, before buying V wheels, GT2 belts or dedicated drawing-board material. MVP #1 remains the later right-side two-pen GT2 design. Do not cut or modify donor rods, screws, or 2020 profiles. Aluminum table excluded as requested. No final enclosure, tool changer, height target or cosmetic work.

## Inventory check (listed dimensions, not verified physical counts)
See [donor parts-list record](donor-inventory.md). Inspect the recovered parts and actual fit before any powered motion.

| Part | MVP #0 allocation |
|---|---|
| 2020 320 mm | 2, front/rear skeleton |
| 2020 230 mm | 2, side skeleton |
| 2020 270 mm | 1, moving Y spine; others spare for support |
| Corner brackets | 4–8, as needed for square skeleton |
| Ø8 ×320 smooth rods | 4, two per axis |
| SK08 | 8, two per rod |
| LM08UU | 8 nominal, four per axis; four spare |
| Ø8 ×300 screw | 2, one per axis |
| Original matching screw nuts and axial supports | 2 sets; verify actual screw diameter, lead, mating and retention |
| Original 5–8 mm coupler | 2 if correct fit |
| NEMA17 and A4988 | 2 each, third motor remains available for other projects |
| Woodpecker, original suitable DC supply | 1 each |
| DOIT ESP32-DevKit-V1, SG90, suitable existing 5 V supply | 1 each, added after XY works |
| Flat work surface, paper, tape, printer filament, fasteners, wire, existing pen | use on hand |
| Independent emergency stop and safe wiring | verify on hand; powered tests blocked if unavailable |

The list says T6 nut but Ø8 screw: verify with the actual nut and shaft. Do not assume axial retention from an ordinary radial bearing or push/pull thrust through the motor coupling. Recover and inspect original screw support hardware; if unavailable, keep powered screw testing blocked until suitable retention is resolved. Verify the count/condition of all reused parts, and use existing bolts and washers only if they fit and safely secure mounts.

## Mechanical proposal
Frame outer skeleton 320 ×270 mm: two 320 mm front/rear profiles with 230 mm profiles between. Drawing surface can be the flat tabletop inside the open frame; tape paper in place. A flat scrap board is optional if already available. Keep frame and paper fixed relative to one another, ensure feet do not rock. Avoid the 250 ×180 aluminum table.

- X: two 320 mm rods span front/rear, supported at both ends by SK08. Use a 300 mm screw parallel to the rear rod; fixed NEMA17 outside one end. Use two LM08UU per side in adjustable printed bearing mounts. One side is the datum, the opposite side adjustable to avoid binding. Do not use the screw as a guide.
- Y: use one 270 mm profile as moving structural spine, two 320 mm rods parallel to it, and a 300 mm screw between them. Four SK08 on rigid transverse end brackets; moving NEMA17 at one end, no external frame cut. The Y bridge attaches to front/rear X carriages. Put Y rods above X bearing/shaft envelope rather than insisting on the same height; measure stacks and clearances. The upper Y assembly and screw may project beyond the frame. Y head uses four LM08UU initially; reduce only if a lighter layout is proven. Printed bearing blocks, nut brackets, motor plates and pen mount are the only custom mechanical parts, with reused screws.
- Mount pen to Y carriage with a short offset clear of rods, screw, bearings and frame. First manual pen-up/down; after XY proven, SG90 lifts a floating pen by about 5 mm. Use a light spring or gravity for pressure, and verify actual startup/stop lift behavior. No servo pushing hard into paper.
- Provisional target 200 ×140 mm of drawing travel. Start with 10 mm and 100 ×100 mm tests; no guaranteed full A5 travel until assembled screw/nut, end support, motor, fastener and carriage envelopes are measured. The actual external size and mechanism height are not fixed. The old Ver.1/Ver.2 models use wrong donor nominal dimensions and are NOT printable MVP #0 CAD.

## Build sequence
1. Measure actual SK08 hole positions/height, LM08UU OD/length, screw usable threaded length and lead (nut movement per one complete screw revolution), motor face/body/shaft, and available matching fasteners. Inspect straightness, bearing drag, screw nuts, wiring and deteriorated donor resin. Confirm that the original hardware can retain screw axially.
2. Bench assemble one X rod on two SK08 and a reused or printed LM08UU clamp. Test by hand. Add second X rod and align. Use a small printed fit coupon before all brackets.
3. Assemble a single X screw/motor/nut set. With motor disconnected, turn screw by hand through intended travel, inspect axial play and all collisions. Then connect stock controller and perform 10 mm low-speed jog after safety checks. Keep Y unpowered.
4. Install moving spine and Y rods, screw, motor, adjustable bearing plate. Repeat manual travel checks and single-axis jog. Mark safe physical limits. Start with a dry 100 mm square only if clearance and travel are established.
5. Fix paper on tabletop, install manual floating pen and draw one 100 mm square without automatic lift. Then add ESP32/SG90, run a two-separated-shapes test (no connecting mark), and try 200 ×140 mm only if physically available.
6. Record actual measured safe X/Y stroke, screw lead, reversal backlash, squareness, repeatability, pen lift, and controller settings. The measurements inform MVP #1, not the final MVP #1 geometry.

## Controls, safety and test gates
Start using Woodpecker over USB with an existing GRBL sender or terminal; DOIT ESP32-DevKit-V1 is not a prerequisite for first axis motion. Save $I and $$ before changing anything. Do not bypass a GRBL alarm or use an unsupported homing sequence; verify limit switches and actual XY-only homing behavior before enabling it. Establish a known work origin and physically safe envelope. Use [hardware notes](hardware.md) for rated supply, independent NC emergency stop, common ground, UART level compatibility and direct SG90 PWM (never motor power to ESP32). Do not connect energized motors. The physical E-stop must work before powered motion; if parts are missing, only unpowered checks are allowed until resolved.

- Compute steps/mm from actual motor step angle, actual driver microsteps and measured screw lead: 360 / step angle × microsteps / lead. For 1.8° and 16 microsteps, a 2 mm lead is 1600 steps/mm, 8 mm lead is 400 steps/mm. These are examples, not donor settings. Check $100/$101 and verify with a ruler/caliper before long motion. Keep initial feed ~120 mm/min and acceleration conservative; increase only after tests.
- [10 mm relative dry test](../examples/gcode/mvp0-jog10.nc) and [100 mm dry square](../examples/gcode/mvp0-square100.nc) are separate manually initiated tests. Both require the entire positive XY envelope to be physically clear with pen removed and known origin; no automatic homing, spindle or servo commands. Start with jog10, verify distance/direction, then square100.
- Gate 0A: one X axis travels 10 mm and returns without binding, direction/scale correct.
- Gate 0B: both axes can dry-run 100 mm square and return; record 10 return cycles and diagonal error (target ≤0.5 mm spread and ≤1 mm diagonal difference, provisional).
- Gate 0C: draw one square, then two separated shapes with servo-controlled lift, no connecting line or missed steps; evaluate actual A5 coverage. Verify safe stop and recovery.
- Gate 0D (optional desktop-only work while mechanical parts are being prepared): ESP32/SG90 servo sweep and M3/M5 dispatch with GRBL Idle barrier; one isolated pen cartridge/fork fixture using existing filament and magnets only if already available. No automatic swap requirement for MVP #0.

No firmware, CAD or physical measurements are claimed by this document. A 3D model can be updated after actual mounting dimensions are measured. No purchased parts planned; safety-critical missing hardware or unusable donor parts are blockers, not permission to improvise an unsafe substitute. 

Controller pin allocation: [DOIT ESP32](../firmware/esp32/README.md). USB direct to Woodpecker remains the first axis test; attach ESP32 UART only after verifying voltage and avoiding USB serial-driver contention. Optional pen-present and pen-up switches may be tested during MVP #0 if the mechanical mounts are ready.
