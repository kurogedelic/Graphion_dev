# Electronics — two-board architecture
Woodpecker runs installed GRBL 1.1g (user confirmed version). Keep stock firmware for first jog/drawing; no servo fork. XY-only homing build only if required later. ESP32-C3 is Wi-Fi Web UI, local G-code sender and SG90 controller. No Mega2560, OLED, POT, MCP23017, encoder, SD or dedicated panel PCB. Optional status LEDs if useful; no other physical controls required beyond independent emergency stop.

## Power and emergency stop
Use CNC donor supply or available suitable DC supply for Woodpecker; verify actual voltage and board ratings. Use available TDK RWS 5 V (30 W/100 W available) for C3 board's verified 5 V input and SG90, with common DC signal ground and local servo decoupling. Do not parallel supply positives or apply 5 V to C3 3V3 pin. Do not assume Woodpecker 5 V capacity: XL4015 may generate an intermediate rail, with linear regulator for logic; actual old board requires tracing. No new power supply required. Enclose mains terminals and earth as applicable.
Before powered assembled-axis tests, provide accessible independent latching NC emergency stop rated for the switched DC load (or suitable relay), hardware motion-power isolation and no automatic restart; optionally also assert verified GRBL abort. Do not rely on Wi-Fi/firmware alone. Account for independently powered servo during stop; test safe state.

## UART
C3 TX -> Woodpecker RX, Woodpecker TX -> C3 RX, common ground; nominal 115200 8N1. Verify actual header pinout and 5 V AVR thresholds. Level-shift 5 V outputs to C3 (not 5 V tolerant); confirm 3.3 V TX logic margin or use appropriate translation. Prevent CH340G TX contention and backfeeding when USB is attached; one sender at a time. Capture startup, $I, $$ and status before changes.

## Pen
Verified logic-level spindle output (NOT motor power/MOSFET output) -> C3 GPIO through suitable level conversion. Use M3 S1000 / M5 with $30=1000, $32=0 and measured dwell. C3 generates SG90 50 Hz PWM, nominal 1–2 ms pulses with endpoint calibration; 3.3 V signal normally works but test actual SG90. Pen up at startup/error where physically possible; hardware E-stop independent. GRBL spindle transition, servo lag and reset behavior must be tested. Servo signal not routed through GRBL servo firmware.

## Mechanics and wiring
Two donor NEMA17, A4988 driver current set to measured motor/driver ratings. Never unplug energized motors. Existing X/Y limit switches; verify wiring and pull-off. Use flexible stranded donor cables first, separate motor/logic where practical, strain relief and horizontal U-loop; buy flexible wire only if donor cable inadequate. Check bend radius, current and voltage drop.
Final electronics below base; board height, cable connector clearance, cooling and access not yet measured.
