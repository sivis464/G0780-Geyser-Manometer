# Geyser Manometer

A responsive, browser-based pressure-control training game. Adjust the heater and release valve to keep geyser pressure between **1.8 and 2.6 bar** for at least 65% of a 60-second mission.

## Play

Open `index.html` directly in a modern browser, or serve the repository locally:

```powershell
python -m http.server 8080
```

Then visit `http://localhost:8080`.

The `main` branch is deployed to [GitHub Pages](https://sivis464.github.io/G0780-Geyser-Manometer/) by the `Deploy Geyser Manometer` GitHub Actions workflow.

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

Each phase is recorded as its own Git commit.

1. **Interface:** Accessible game structure and mission dashboard.
2. **Visual system:** Responsive industrial styling and animated instruments.
3. **Gameplay:** Heater, valve, pressure, timer, scoring, and emergency logic.
4. **Initial documentation:** Setup and gameplay instructions.
5. **Keyboard safety:** Avoid shortcuts while operating focused controls.
6. **Mission pause:** Pause and resume simulation.
7. **Pause shortcut:** Add the P key binding.
8. **Status announcements:** Announce phase and system status changes.
9. **Gauge semantics:** Describe pressure readings and safe range.
10. **Keyboard focus:** Make focus visible across controls.
11. **Reduced motion:** Respect operating-system motion preferences.
12. **Sound preference:** Persist sound selection.
13. **Mission profiles:** Add Training, Standard, and Surge.
14. **Profile scoring:** Reward higher pressure variation.
15. **Operating guide:** Explain gameplay and keyboard controls in-game.
16. **Personal best:** Persist and show the high score.
17. **Record feedback:** Celebrate a new high score.
18. **Emergency feedback:** Show the overpressure shutdown timer.
19. **Simulation timing:** Use a bounded animation-frame loop.
20. **Coaching:** Give live pressure-control guidance.
21. **Pressure trend:** Visualize recent readings.
22. **Event history:** Record system status changes.
23. **Valve events:** Record release-valve operations.
24. **Heater events:** Record slider adjustments.
25. **Event timestamps:** Add mission time to event history.
26. **Report controls:** Dismiss the mission report accessibly.
27. **Paused visuals:** Pause boiler animations with the simulation.
28. **Mission outcome:** Include completion or shutdown in event history.
29. **Gameplay documentation:** Describe profiles, scoring, and updated controls.
30. **Final documentation and QA:** Record all phases and the manual verification checklist.

## Manual verification

- Start a mission, pause and resume with the button and P key, then finish a run.
- Change mission profiles and confirm the selector is locked during a run.
- Check pressure status, emergency timer, guidance, trend, and event history.
- Confirm results, personal-best persistence, report dismissal, and keyboard focus.
- Resize to a narrow viewport and enable reduced motion in the operating system.

## Files

- `index.html` - Game structure and controls
- `style.css` - Layout, instrumentation, animation, and responsive styles
- `script.js` - Simulation and mission logic
- `README.md` - Project documentation
