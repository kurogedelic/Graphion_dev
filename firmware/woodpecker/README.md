# Woodpecker GRBL
Target GRBL 1.1 (verify hardware/bootloader first). Stock three-axis homing needs XY-only compile-time configuration. Do not enable homing until switches are installed and tested. No firmware binary supplied.
For 200 full steps/rev, 16 microsteps and 8 mm screw lead: 400 steps/mm. These are assumptions; verify jumpers and lead.
Suggested initial trial: $100=400, $101=400, $110=1200, $111=1200, $120=100, $121=100, $22=0, $32=0, $30=1000, $31=0. Do not blindly apply: read and save existing settings and validate direction, current, limits.
M3 S1000 = pen down, M5 = pen up through auxiliary servo controller. M6 is not supported by stock GRBL; future sender must intercept Tn M6, wait for Idle, execute verified dock macros, and resume. No real-machine tool-change implementation yet.
