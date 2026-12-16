# Bring-up
1. Inventory donor rod diameter/length, bearings, nut flange, coupler, screw travel per turn, motor length, actual board height. Update OpenSCAD.
2. Inspect straightness and alignment; print fit coupon only. Verify free movement on bare shafts before adding screw.
3. Bench Woodpecker, identify firmware, save settings, verify supply/current limits. Jog one motor at low speed, then X assembled. Verify mechanical limits manually before powered travel.
4. Build Y and front roller; verify no binding at four corners, cables clear. Measure actual travel and bed flatness.
5. Calibrate steps/mm using measured motion; repeat 100 mm out-and-back 50 times and record drift/backlash. Initial target <=0.2 mm repeatability, not yet demonstrated. Check temperature.
6. Install switches and configure XY-only homing. Check pull-off and direction. Validate soft limits.
7. Add floating pen head, SG90 and synchronized M3/M5 control. Draw square and circle; measure size, squareness, line width and pen-up clearance.
8. Test 2-color passive dock only after single-pen results; 50 docking cycles, inspect tip registration and retention.
9. Add ESP32 sender/UI; only then design final cover, airflow and under-base electronics. Belt conversion only if lead screw performance is inadequate.
