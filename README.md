# Geyser Manometer

A responsive, browser-based pressure-control training game. Operate the heater and release valve to keep the geyser pressure in the safe range of **1.8-2.6 bar** for 60 seconds.

## Play

Open `index.html` directly in a modern browser, or serve the repository locally:

```powershell
python -m http.server 8080
```

Then visit `http://localhost:8080`.

## Objective

- Start the mission.
- Increase heater output to raise water temperature and pressure.
- Open the release valve to reduce pressure.
- Keep pressure in the safe zone for at least 65% of the mission.
- Avoid pressure above 3.75 bar for three seconds or the system will shut down.

## Controls

| Input | Action |
| --- | --- |
| Heater slider or +/- buttons | Adjust heater output |
| Release valve button | Open or close the valve |
| Up/Down arrow keys | Adjust heater output |
| Space or V | Toggle the release valve |
| Sound button | Enable or mute feedback tones |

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
