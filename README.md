# Graphion
HP 9862A inspired low-profile A5 flatbed pen plotter. Private development repository.

## Current decisions — Rev.0 A5 (2026-12-16)
- A5 landscape, 210 x 148 mm; target usable drawing area >= 200 x 140 mm.
- Reuse CNC3018 donor parts, NEMA17 x2, XY lead screws. **Never cut donor rods or lead screws.** Keep the footprint as compact as the actual uncut hardware permits; A4 is not required.
- Skeleton first; PLA joints, metal rods/aluminum reinforcement, flat board and taped paper. Target height around 50 mm excluding pen; not a verified dimension.
- Woodpecker with existing GRBL 1.1g + DOIT ESP32-DevKit-V1 over bidirectional UART. ESP32 handles Web UI, G-code dispatch, SG90 directly via PWM, and tool sensors; no spindle feedback wire required for the normal ESP32 sender path. No Mega2560, OLED, POT, GPIO expander or SD card.
- Use existing point 88 pens; single pen first, passive magnetic tool rack later, manually recap after the session.
- Existing power supplies, independent physical emergency stop, final electronics hidden under base. No planned electronics purchases.

## Documents and code
- [Mechanical design](docs/design.md)
- [Hardware and wiring](docs/hardware.md)
- [BOM / inventory](docs/bom.md)
- [Measurement sheet](docs/measurements.md)
- [Test plan](docs/test-plan.md)
- [OpenSCAD A5 layout](mechanical/openscad/Graphion_rev0.scad)
- [Offline A5 motion simulator](docs/index.html) — download/open locally.
- [GRBL settings](firmware/woodpecker/README.md)
- [ESP32 architecture](firmware/esp32/README.md)
- [Example G-code](examples/gcode/square.nc)

The A5 CAD and preview retain previous provisional full-travel/footprint assumptions pending measurement. Not manufacturing-ready; no verified hardware tests or live browser machine control yet. GitHub Pages is not enabled.

## Mechanism study Ver.2
[Ver.2 X-only workspace](docs/index.html) is the default; [Ver.1 full XY](docs/ver1.html) remains selectable. See [Ver.2 layout notes](docs/ver2.md). The original SCAD layout is unchanged; this is a separate design study.

[Ver.2 GT2 X-only alternative](docs/ver2-gt2.html) ([layout notes](docs/ver2-gt2.md)) is also selectable; no decision to replace the screw drive yet.

[CoreXY layout study](docs/corexy.html) ([notes](docs/corexy.md)): both NEMA17 motors recessed under the deck, two belt planes and coplanar guide axes; compare against both Ver.2 variants. No mechanical decision frozen.

[Ver.2 XY GT2](docs/ver2-xy.html) ([notes](docs/ver2-xy.md)): independent belts, fixed X motor and moving Y motor under a common rear channel, coplanar shafts, three uncut rods. Candidate for further development; other layouts preserved.

[Ver.3 V-Slot](docs/ver3.html) ([layout notes](docs/ver3.md)) uses uncut donor 2020 extrusions, V-wheels and an inset board. See [corrected donor parts list](docs/donor-inventory.md); older model dimensions are historical assumptions.

Ver.3 now includes [two-pen passive tool change](docs/ver3-toolchange.md), T1/T2 M6 and a [two-color demo](examples/gcode/two-pen.nc). Simulated only; no real tool-changing firmware yet.

## Physical prototype MVP #1
[Build baseline and acceptance gates](docs/mvp-1.md): right-side two-pen dock, inset bed, 200 ×140 mm drawing area, 36 mm X reserve. New proposal; existing Ver.3 visualization still shows earlier rear dock and is not fabrication CAD.

## First donor-only test — MVP #0
[Zero-purchase prototype steps and gates](docs/mvp-0.md): existing Ø8 guides, lead screws, 2020 frame, manual pen then SG90. Aluminum table excluded. No tool exchange or belt purchases. See [10 mm dry jog](examples/gcode/mvp0-jog10.nc) and [100 mm dry square](examples/gcode/mvp0-square100.nc); use only after verified travel and safety checks.

## Controller baseline (MVP #0 / #1)
DOIT ESP32-DevKit-V1 (existing) is the development controller; [pin allocation and command dispatch](firmware/esp32/README.md). The earlier ESP32-C3 plan is retained only as a compact future alternative. Firmware not implemented yet.
