# Ver.2 — X-only GT2 alternative

Open [ver2-gt2.html](ver2-gt2.html) or select Ver.2 · GT2 in the workspace selector. [Ver.2 · Screw](index.html) remains the default; Ver.1 is preserved. Same opposite-side guide and vertical support roller as the screw study. No Y-axis hardware or motion.

- Fixed NEMA17, shaft downward, motor face Z36 mm and nominal body top Z76 mm. Belt pitch plane and X guide centerline Z24 mm. No twisted or vertically redirected belt.
- GT2 pitch 2 mm, width 6 mm, 20-tooth drive and provisional 20-tooth toothed idler; pitch radius 6.366 mm. Motor bore Ø5 nominal. Pulley centers X23 and X344 mm; loop pitch length 682 mm before clamp/tension allowances. Use open belt with both ends held at the near-run carriage clamp; displayed loop is an envelope, not modeled individual belt teeth. Approximately 1 m of open belt is suitable for this nominal X layout, verify before ordering.
- Two linear bearings on opposite guide and support roller on drive side; temporary cross bridge, not final Y arm. Shaft remains uncut.
- Both pulley models rotate with commanded X motion; no force, stretch, backlash, tension or collision simulation.
- Nominal base 376 × 265 mm, X travel 258 mm, rear/drive-side motor top 76 mm (excluding enclosure). Compare screw version 416 × 265 mm. The GT2 motor is taller in this orientation, but avoids motor overhang in X. Do not treat it as universally thinner.
- For 1.8° motor and 16 microsteps, 80 steps/mm nominal. Verify actual settings; no hardware connection.
- Mounting, shaft projection, adjustable idler, clamp, belt tooth engagement, overturning and alignment remain provisional. No real CAD import or production model. Syntax, nominal layout and X-only parser checks passed; browser rendering and collision checks pending.
