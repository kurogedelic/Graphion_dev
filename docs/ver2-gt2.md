# Ver.2 — X-only GT2 alternative

Open [ver2-gt2.html](ver2-gt2.html) or select Ver.2 · GT2 in the workspace selector. [Ver.2 · Screw](index.html) remains the default; Ver.1 is preserved. Same opposite-side guide and vertical support roller as the screw study. No Y-axis hardware or motion.

- Fixed NEMA17 below belt, shaft upward, motor face Z12 mm and nominal 40 mm body bottom Z-28 mm relative to original deck datum. Local recessed underside pocket extends to Z-32 mm, with deck cutout and 3 mm floor. Belt pitch plane and X guide centerline remain Z24 mm. Belt centerline moved outward 10 mm (Y246) to clear motor body from roller track. No twisted or vertically redirected belt.
- GT2 pitch 2 mm, width 6 mm, 20-tooth drive and provisional 20-tooth toothed idler; pitch radius 6.366 mm. Motor bore Ø5 nominal. Pulley centers X23 and X344 mm; loop pitch length 682 mm before clamp/tension allowances. Use open belt with both ends held at the near-run carriage clamp; displayed loop is an envelope, not modeled individual belt teeth. Approximately 1 m of open belt is suitable for this nominal X layout, verify before ordering.
- Two linear bearings on opposite guide and support roller on drive side; temporary cross bridge, not final Y arm. Shaft remains uncut.
- Both pulley models rotate with commanded X motion; no force, stretch, backlash, tension or collision simulation.
- Nominal base 376 × 275 mm, X travel 258 mm. Motor body no longer projects above belt; local pocket extends 32 mm below original deck datum. Overall thickness is not reduced automatically: nominal upper carriage envelope around Z40.5 and local pocket bottom Z-32 give roughly 73 mm overall before any enclosure, feet or future Y mechanism. Compare screw version 416 × 265 mm. The nominal pocket is not a final enclosure design.
- For 1.8° motor and 16 microsteps, 80 steps/mm nominal. Verify actual settings; no hardware connection.
- Mounting, shaft projection, adjustable idler, clamp, belt tooth engagement, overturning and alignment remain provisional. No real CAD import or production model. Syntax, nominal layout and X-only parser checks passed; browser rendering and collision checks pending.

The shaft-up pulley hub is below the belt plane. A 2 mm motor mounting plate with boss and bolt clearance holes is shown; motor connector, fasteners, underside ventilation, pocket fit and final floor datum require real dimensions. The roller track crosses a small edge of the deck opening and requires structural support verification.
