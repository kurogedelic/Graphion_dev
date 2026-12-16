# Graphion controller — DOIT ESP32-DevKit-V1

Selected for MVP #0 and MVP #1; existing board, no new MCU purchase. Assume standard ESP32-WROOM-based 30-pin DevKit V1; verify actual module and silkscreen. ESP32-C3 remains a possible later compact revision. This is an architecture/pin specification, not working firmware.

## GPIO allocation

| GPIO | Direction | Function | Phase |
|---|---|---|---|
| 17 | output | UART2 TX to verified GRBL RX | MVP #0 |
| 16 | input | UART2 RX from verified GRBL TX via level conversion | MVP #0 |
| 25 | output | SG90 LEDC PWM, 50 Hz | MVP #0 |
| 32 | input | pen present | optional #0 / #1 |
| 33 | input | pen up | optional #0 / #1 |
| 26 | input | dock T1 occupied | #1 |
| 27 | input | dock T2 occupied | #1 |
| 14 | input | independent E-stop auxiliary contact/status | optional #0 / #1 |
| 21,22 | bidirectional | reserved I2C | later |
| 18,19,23 | mixed | reserved SPI | later |
| 34,35,36,39 | input only | spare; external bias required | later |

UART0 remains USB debugging. Avoid flash pins and boot-strapping pins for these functions. GPIO16/17 availability depends on the module; verify WROOM, not a PSRAM module that reserves them. Switches: suitable 3.3 V pull-up/bias and debouncing; use external bias and filtering where wiring/noise requires it. Do not infer actual switch contact form; test continuity and polarity. X/Y homing switches stay on Woodpecker. Independent hardware E-stop interrupts motion power; ESP32 only monitors an appropriate isolated or logic-compatible status contact.

## Interface and command routing

Web UI -> HTTP/WebSocket -> bounded G-code queue -> ESP32 dispatcher -> GRBL UART (115200 8N1 nominal). Preserve stock GRBL for motion. Direct USB initial testing with ESP32 disconnected. Verify AVR UART voltage, level shift 5 V RX into ESP32, verify 3.3 V TX margin or translate, prevent CH340 TX contention and backfeeding. Common signal ground; separate suitable regulated servo 5 V, do not parallel supply positives or apply 5 V to GPIO.

- Forward validated supported motion/modal commands to GRBL; wait for ok/error with timeouts, handle ALARM and startup/reset messages. GRBL ok means accepted, not physically completed. Poll realtime ? status to establish Idle after all preceding commands acknowledged before any pen or tool change.
- MVP #0: intercept standalone M3 S1000 / M5 (or supported explicit pen commands), enforce Idle barrier, actuate SG90 directly, allow calibrated settling, verify available sensor; then resume queue. No spindle feedback GPIO necessary for this path. Reject unsupported mixed pen/motion blocks until explicit ordering is implemented. M6/T commands rejected in #0.
- MVP #1: intercept T1/T2 and M6, do not send M6 to stock GRBL; execute calibrated right-side dock waypoints with pen up and tool/rack state checks. Reject conflicting/unknown sensor state, stop and require explicit recovery/rehome after interruption. Do not reuse rear-rack simulator coordinates.
- Console: idle/manual only, no simultaneous raw sender and job. Never bypass alarm/safety. Realtime hold/resume/reset handling explicit. No blind resume after reset or lost communications.
- Web UI uses reported machine position, not assumed actual physical position; step loss not detected. Disconnect behavior explicit, no automatic restart. Keep job buffers bounded.

## Implementation outline

`grbl.c` UART/realtime status/line responses; `gcode.c` validated dispatch; `spooler.c` queue and state machine; `pen.c` LEDC/lift; `sensors.c` input debouncing and checks; `tool.c` MVP #1 exchange; `server.c` HTTP/WebSocket; `config.c` calibration/storage. Keep a single task owning UART and machine state, with Wi-Fi/server on separate task; dual-core pinning optional after measuring. No new firmware files claimed yet.

See [MVP #0](../../docs/mvp-0.md), [MVP #1](../../docs/mvp-1.md), [hardware](../../docs/hardware.md). Actual pinout, wiring, servo endpoint behavior and sensor mechanisms are unverified. 
