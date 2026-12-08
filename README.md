# Geyser Manometer

A responsive, browser-based pressure-control training game. Adjust the heater and release valve to keep geyser pressure between **1.8 and 2.6 bar** for at least 65% of a 60-second mission.

## Play

Open `index.html` directly in a modern browser, or serve the repository locally:

```powershell
python -m http.server 8080
```

Then visit `http://localhost:8080`.

## Mission objective

Start a mission, build pressure with the heater, and release excess pressure with the valve. Keep the pressure in the safe band for at least 65% of the run. Pressure at or above 3.75 bar for three seconds triggers an emergency shutdown.

Choose a profile before starting:

- **Training** reduces pressure variation and applies a 0.8 score multiplier.
- **Standard** uses the default pressure variation and score.
- **Surge** increases pressure variation and applies a 1.25 score multiplier.

## Controls

| Input | Action |
| --- | --- |
| Heater slider or +/- buttons | Adjust heater output |
| Release valve button | Open or close the valve |
| Up/Down arrow keys | Adjust heater output when focus is outside form controls |
| Space or V | Toggle the release valve when focus is outside controls |
| P or Pause button | Pause or resume the mission |
| Sound button | Enable or mute feedback tones |

The mission report shows stability, score, and profile. Sound preference and personal best are saved in the browser. The live coach tip, pressure trend, and timestamped event list help explain system changes during a run.

## Development phases

1. **Phase 1 - Interface:** Accessible HTML structure and mission dashboard.
2. **Phase 2 - Visual system:** Responsive industrial styling and animated instruments.
3. **Phase 3 - Gameplay:** Heater, valve, pressure, timer, scoring, and emergency logic.
4. **Phase 4 - Documentation:** Setup and gameplay instructions.

## Files

- `index.html` - Game structure and controls
- `style.css` - Layout, instrumentation, animation, and responsive styles
- `script.js` - Simulation and mission logic
- `README.md` - Project documentation
