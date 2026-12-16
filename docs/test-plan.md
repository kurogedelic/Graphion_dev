# Bring-up — A5 skeleton
1. Recover metal parts from deteriorated 3018 plastic supports; inspect bearings and rods. Fill [measurement sheet](measurements.md). Lay A5 sheet, uncut rods, screws, NEMA17s and board on table; photograph top-down with ruler. Do not cut rods or screws.
2. Update measured CAD, resolve known clamp/nut interference and mount details, determine smallest feasible footprint. Choose existing flat board or MDF only after layout; reuse aluminum reinforcement. Print fit coupon and X-axis parts first, not full set.
3. Bench Woodpecker: verify supply, save existing GRBL 1.1g startup/$I/$$; check drivers/current, motor direction, CH340 UART contention. Establish independent emergency stop before powered assembled motion.
4. C3 UART test: startup/status, ok/error flow control, jog, hold/reset. No firmware replacement initially. SG90 bench test on RWS 5 V, common ground, 3.3 V PWM; verify spindle logic input, dwell, safe start/stop and no automatic restart.
5. X assembly: verify free sliding without screw, then low-speed drive. Build Y arm and height-adjustable front roller; check binding at all corners and flexible cable routing. Measure actual travel, backlash and bed flatness. Calibrate steps/mm; 100 mm repeated out/back and record drift; initial proposed repeatability <=0.2 mm.
6. Verify limit switch polarity and pull-off. Enable homing only after correct XY-only configuration. Set actual soft limits.
7. Single point 88 with floating pen guide and 4–5 mm initial lift; manually tape A5 paper. Draw 100 mm square, circle and grid inside paper. Measure squareness, line quality, repeatability and servo timing.
8. Optional passive magnetic 2-pen dock after reliable single-pen test. No automated caps: cap manually after session. Test registration and 50 docking cycles before expanding.
9. Refine C3 local Web UI and disconnected-client behavior. Final under-base electronics and low-profile enclosure after measurements and working skeleton.
