# Graphion Ver.2 — X-only layout study

Ver.1 remains available at [ver1.html](ver1.html). [index.html](index.html) opens Ver.2 by default. The workspace selector switches between them.

Ver.2 is a placement and X-motion study only. One uncut donor X guide (nominal Ø10 × 360 mm) is located on the side opposite the uncut X lead screw (nominal Ø8 × 320 mm). Their centerlines share Z24 mm. Two bearings on the guide resist yaw; the drive-side roller on a flat track supports vertical load, not a second round guide. Screw and nut provide drive, not structural guidance. The roller support, bearing clamps, screw-end bearing and nut mount are nominal envelopes. The temporary transverse bridge represents where the future Y mechanism will attach; no Y rods, belt, motor, pen or electronics have been modeled. The future Y guide centerlines are intended to share Z24 mm, with orthogonal rods ending before intersection. Not a finalized decision about stiffness or mounting.

Nominal model footprint 416 × 265 mm, X motion 258 mm, A5 reference paper 210 × 148 mm. All donor dimensions unmeasured. Do not cut rods/screws. No claim of collision-free operation; in particular the roller/nut mount, screw axial retention, alignment, bridge torsional stiffness and overturning resistance need mechanical verification. The roller must not become an unintended lateral constraint. No Y motion, pen motion or drawing simulation; G-code demo is X-only and rejects Y and pen commands. Existing Ver.1 SCAD is unchanged. Three.js offline runtime shared. Syntax, nominal layout calculation and parser acceptance/rejection checked; actual browser rendering not yet tested.

Alternative: [GT2 X-only](ver2-gt2.html) ([layout notes](ver2-gt2.md)).
