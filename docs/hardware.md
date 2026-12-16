# Electronics — two-board architecture
Woodpecker runs installed GRBL 1.1g (user confirmed version). Keep stock firmware for first jog/drawing; no servo fork. XY-only homing build only if required later. DOIT ESP32-DevKit-V1 is Wi-Fi Web UI, local G-code sender and SG90 controller. No Mega2560, OLED, POT, MCP23017, encoder, SD or dedicated panel PCB. Optional status LEDs if useful; no other physical controls required beyond independent emergency stop.

## Power and emergency stop
Use CNC donor supply or available suitable DC supply for Woodpecker; verify actual voltage and board ratings. Use available TDK RWS 5 V (30 W/100 W available) for ESP32 board's verified 5 V input and SG90, with common DC signal ground and local servo decoupling. Do not parallel supply positives or apply 5 V to ESP32 3V3 pin. Do not assume Woodpecker 5 V capacity: XL4015 may generate an intermediate rail, with linear regulator for logic; actual old board requires tracing. No new power supply required. Enclose mains terminals and earth as applicable.
Before powered assembled-axis tests, provide accessible independent latching NC emergency stop rated for the switched DC load (or suitable relay), hardware motion-power isolation and no automatic restart; optionally also assert verified GRBL abort. Do not rely on Wi-Fi/firmware alone. Account for independently powered servo during stop; test safe state.

## UART
ESP32 TX -> Woodpecker RX, Woodpecker TX -> ESP32 RX, common ground; nominal 115200 8N1. Verify actual header pinout and 5 V AVR thresholds. Level-shift 5 V outputs to ESP32 (not 5 V tolerant); confirm 3.3 V TX logic margin or use appropriate translation. Prevent CH340G TX contention and backfeeding when USB is attached; one sender at a time. Capture startup, $I, $$ and status before changes.

## Pen
ESP32 generates SG90 50 Hz PWM directly on GPIO25, with measured endpoints (nominal 1–2 ms initial range). Intercept supported M3 S1000 / M5 at the ESP32 sender; wait for all prior motion to complete (GRBL Idle, not merely ok), actuate servo, verify lift if a switch is fitted, and apply measured settling time before sending following moves. Do not forward these virtual pen commands to the motor-power spindle output. No spindle feedback wire is required in this architecture; direct USB axis tests do not control the pen. Start pen-up where physically possible; hardware E-stop independent. See [ESP32 controller](../firmware/esp32/README.md).

## Mechanics and wiring
Two donor NEMA17, A4988 driver current set to measured motor/driver ratings. Never unplug energized motors. Existing X/Y limit switches; verify wiring and pull-off. Use flexible stranded donor cables first, separate motor/logic where practical, strain relief and horizontal U-loop; buy flexible wire only if donor cable inadequate. Check bend radius, current and voltage drop.
Final electronics below base; board height, cable connector clearance, cooling and access not yet measured.

## Controller revision
DOIT ESP32-DevKit-V1 is selected for both MVPs. GPIO17 TX, GPIO16 RX, GPIO25 servo; GPIO32/33/26/27/14 reserved for pen-present/pen-up/T1/T2/E-stop status. Actual board labels and WROOM module variant must be checked; external level conversion required on any 5 V signals. Inputs for hard limits remain on Woodpecker. Sensor inputs are 3.3 V only; isolated or voltage-compatible status contact for E-stop. Never route mains or motor voltage to GPIO.
