(A5 simulator example, provisional MACHINE origin. Verify actual origin, A5 placement and limits before real use.)
G21
G90
M5
G0 X40 Y45
M3 S1000
G4 P0.3
G1 X140 Y45 F1200
G1 X140 Y145
G1 X40 Y145
G1 X40 Y45
M5
G4 P0.3
G0 X0 Y0
M2
