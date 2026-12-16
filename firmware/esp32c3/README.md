# ESP32-C3 — archived alternative

Superseded for MVP #0/#1 by [DOIT ESP32 controller](../esp32/README.md). The following is historical; spindle-monitor approach is not the selected sender architecture.

# ESP32-C3
Only auxiliary MCU. Bidirectional UART to Woodpecker GRBL 1.1g (115200 8N1 nominal), Wi-Fi local Web UI and sender; no OLED, POT, SD or expander. Use C3 flash or RAM with capacity limits, stream with ok/error flow control and track realtime status. Client disconnect should not silently reset or restart jobs. UART fault triggers stop handling; independent hardware emergency stop remains essential.
C3 reads verified, level-shifted spindle logic and drives SG90 via LEDC 50 Hz (1–2 ms starting pulse range, calibrated). Start pen-up; test error/reset behavior, dwell and synchronization. Prevent CH340G TX contention and protect 3.3 V GPIO.
Web UI: G-code upload/preview, jog, home, pen control, origin, placement/scale/rotation, run/hold/reset, progress, calibration. SVG conversion and M6 tool-change macros later. No implementation yet; browser simulator is offline only.

## Ver.3 tool-change protocol (planned, not implemented)
Intercept T1/T2 and M6 in C3; do not send M6 to stock GRBL. Queue pen-up, wait for Idle, execute verified dock waypoints one at a time, preserve/restore work coordinates and tool state. Require calibrated dock locations, confirmation of seating and recovery after any interruption before enabling real exchange. See [Ver.3 study](../../docs/ver3-toolchange.md). Current web preview is only a simulation.
