# Graphion
HP 9862A inspired low-profile flatbed pen plotter. Private development repository.

## Current status — Rev.0
CNC3018 donor parts, independent XY lead-screw drive, two NEMA17 motors, fixed paper, PLA fittings, concealed electronics. Skeleton prototype first. No belt purchase yet.

- [Mechanical design](docs/design.md)
- [Hardware and wiring](docs/hardware.md)
- [BOM / inventory](docs/bom.md)
- [Test plan](docs/test-plan.md)
- [OpenSCAD layout and parts](mechanical/openscad/Graphion_rev0.scad)
- [Browser motion simulator](docs/index.html) — download/open locally, no server required.
- [GRBL configuration](firmware/woodpecker/README.md)
- [Example G-code](examples/gcode/square.nc)

Dimensions are provisional. The CAD is a layout and fit-test model, not manufacturing-ready. Do not print the full set until the donor dimensions and clearances are verified. No live machine control from the simulator.
