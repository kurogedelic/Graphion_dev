(Graphion simulator example; verify origin and limits before any machine use)
G21
G90
M5
G0 X20 Y20
M3 S1000
G4 P0.2
G1 X100 Y20 F1200
G1 X100 Y100
G1 X20 Y100
G1 X20 Y20
M5
G4 P0.2
G0 X0 Y0
M2
