"use strict";

const state = {
    running: false,
    paused: false,
    valveOpen: false,
    heat: 0,
    temperature: 35,
    pressure: 1,
    waterLevel: 100,
    remaining: 60,
    elapsed: 0,
    safeSamples: 0,
    totalSamples: 0,
    pressureHistory: [],
    emergencyTime: 0,
    soundEnabled: window.localStorage.getItem("geyser-sound") !== "off",
    bestScore: Number(window.localStorage.getItem("geyser-best-score")) || 0,
    difficulty: "standard",
    audioContext: null,
};

const elements = {
    timer: document.querySelector("#timer"),
    phaseLabel: document.querySelector("#phaseLabel"),
    statusBadge: document.querySelector("#statusBadge"),
    pressureValue: document.querySelector("#pressureValue"),
    pressureFill: document.querySelector("#pressureFill"),
    pressureGauge: document.querySelector(".horizontal-gauge"),
    emergencyMeter: document.querySelector("#emergencyMeter"),
    emergencyFill: document.querySelector("#emergencyFill"),
    temperatureValue: document.querySelector("#temperatureValue"),
    temperatureFill: document.querySelector("#temperatureFill"),
    levelValue: document.querySelector("#levelValue"),
    levelFill: document.querySelector("#levelFill"),
    missionProgress: document.querySelector("#missionProgress"),
    coachTip: document.querySelector("#coachTip"),
    pressureTrend: document.querySelector("#pressureTrend"),
    eventLog: document.querySelector("#eventLog"),
    stabilityValue: document.querySelector("#stabilityValue"),
    bestScoreValue: document.querySelector("#bestScoreValue"),
    heater: document.querySelector("#heater"),
    machineStage: document.querySelector(".machine-stage"),
    heaterValue: document.querySelector("#heaterValue"),
    heatPercent: document.querySelector("#heatPercent"),
    heatRange: document.querySelector("#heatRange"),
    heatUp: document.querySelector("#heatUp"),
    heatDown: document.querySelector("#heatDown"),
    valveControl: document.querySelector("#valveControl"),
    valveValue: document.querySelector("#valveValue"),
    warningLight: document.querySelector("#warningLight"),
    needle: document.querySelector("#needle"),
    waterLevel: document.querySelector("#waterLevel"),
    startButton: document.querySelector("#startButton"),
    pauseButton: document.querySelector("#pauseButton"),
    startText: document.querySelector("#startText"),
    startIcon: document.querySelector("#startIcon"),
    soundToggle: document.querySelector("#soundToggle"),
    difficultySelect: document.querySelector("#difficultySelect"),
    resultModal: document.querySelector("#resultModal"),
    resultIcon: document.querySelector("#resultIcon"),
    resultTitle: document.querySelector("#resultTitle"),
    resultMessage: document.querySelector("#resultMessage"),
    recordMessage: document.querySelector("#recordMessage"),
    finalStability: document.querySelector("#finalStability"),
    finalScore: document.querySelector("#finalScore"),
    finalProfile: document.querySelector("#finalProfile"),
    restartButton: document.querySelector("#restartButton"),
    dismissButton: document.querySelector("#dismissButton"),
};

function formatTime(seconds) {
    const safeSeconds = Math.max(0, Math.ceil(seconds));
    const minutes = Math.floor(safeSeconds / 60);
    const remainder = safeSeconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
}

function getStability() {
    return state.totalSamples === 0 ? 0 : Math.round((state.safeSamples / state.totalSamples) * 100);
}

function setStatus(status, label) {
    const changed = elements.statusBadge.textContent !== label;
    elements.statusBadge.className = `status-badge ${status}`;
    elements.statusBadge.textContent = label;
    if (changed && state.running) recordEvent(`System status: ${label}.`);
}

function recordEvent(message) {
    const entry = document.createElement("li");
    entry.textContent = `${formatTime(state.elapsed)} - ${message}`;
    elements.eventLog.prepend(entry);
    while (elements.eventLog.children.length > 5) {
        elements.eventLog.lastElementChild.remove();
    }
}

function playTone(frequency, duration = 0.08) {
    if (!state.soundEnabled) return;

    try {
        state.audioContext ??= new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = state.audioContext.createOscillator();
        const gain = state.audioContext.createGain();
        oscillator.frequency.value = frequency;
        oscillator.type = "sine";
        gain.gain.setValueAtTime(0.025, state.audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, state.audioContext.currentTime + duration);
        oscillator.connect(gain).connect(state.audioContext.destination);
        oscillator.start();
        oscillator.stop(state.audioContext.currentTime + duration);
    } catch {
        state.soundEnabled = false;
    }
}

function setHeat(value) {
    state.heat = Math.max(0, Math.min(100, Number(value)));
    elements.heatRange.value = String(state.heat);
    elements.heatPercent.textContent = `${state.heat}%`;
    elements.heaterValue.textContent = `${state.heat}%`;
    elements.heatRange.style.background =
        `linear-gradient(90deg, var(--orange) ${state.heat}%, #33485a ${state.heat}%)`;
    elements.heater.classList.toggle("active", state.heat > 0);
}

function setValve(open) {
    state.valveOpen = open;
    elements.valveControl.classList.toggle("open", open);
    elements.valveControl.setAttribute("aria-pressed", String(open));
    elements.valveValue.textContent = open ? "OPEN" : "CLOSED";
    elements.valveValue.style.color = open ? "var(--cyan)" : "var(--muted)";
}

function updateInterface() {
    const pressurePercent = Math.max(0, Math.min(100, (state.pressure / 4) * 100));
    const safeStability = getStability();

    elements.timer.textContent = formatTime(state.remaining);
    elements.pressureValue.textContent = `${state.pressure.toFixed(2)} bar`;
    elements.pressureFill.style.width = `${pressurePercent}%`;
    elements.pressureGauge.setAttribute("aria-valuenow", state.pressure.toFixed(2));
    elements.pressureGauge.setAttribute("aria-valuetext", `${state.pressure.toFixed(2)} bar`);
    elements.emergencyMeter.hidden = state.pressure < 3.75;
    elements.emergencyMeter.setAttribute("aria-valuenow", state.emergencyTime.toFixed(1));
    elements.emergencyFill.style.width = `${Math.min(100, (state.emergencyTime / 3) * 100)}%`;
    elements.temperatureValue.textContent = `${Math.round(state.temperature)}°C`;
    elements.temperatureFill.style.width = `${Math.max(0, Math.min(100, ((state.temperature - 20) / 70) * 100))}%`;
    elements.levelValue.textContent = `${Math.round(state.waterLevel)}%`;
    elements.levelFill.style.width = `${state.waterLevel}%`;
    elements.needle.style.transform = `rotate(${-135 + pressurePercent * 2.7}deg)`;
    elements.waterLevel.style.height = `${state.waterLevel}%`;
    elements.waterLevel.style.background =
        state.temperature > 72
            ? "linear-gradient(180deg, #ffae5c, #c85c4c)"
            : "linear-gradient(180deg, rgba(69,217,206,.9), rgba(47,132,178,.95))";
    elements.stabilityValue.textContent = `${safeStability}%`;
    elements.bestScoreValue.textContent = String(state.bestScore);
    elements.missionProgress.style.width = `${Math.max(0, Math.min(100, ((60 - state.remaining) / 60) * 100))}%`;

    const pressureSafe = state.pressure >= 1.8 && state.pressure <= 2.6;
    elements.coachTip.textContent = !state.running
        ? "Start the mission and follow the pressure gauge."
        : state.paused
            ? "Mission paused. Resume when you are ready."
            : pressureSafe
                ? "Pressure is safe. Make small adjustments to hold steady."
                : state.pressure < 1.8
                    ? "Pressure is low. Increase heater output gradually."
                    : "Pressure is high. Reduce heater output or open the release valve.";
    state.pressureHistory.push(state.pressure);
    if (state.pressureHistory.length > 24) state.pressureHistory.shift();
    elements.pressureTrend.replaceChildren(...state.pressureHistory.map((pressure) => {
        const bar = document.createElement("span");
        bar.style.height = `${Math.max(4, (pressure / 4) * 100)}%`;
        bar.className = pressure >= 1.8 && pressure <= 2.6 ? "trend-safe" : "trend-unsafe";
        bar.setAttribute("aria-hidden", "true");
        return bar;
    }));
    elements.pressureTrend.setAttribute(
        "aria-label",
        `Recent pressure readings, current ${state.pressure.toFixed(2)} bar`,
    );
    if (state.running && state.paused) {
        setStatus("status-ready", "Paused");
        elements.warningLight.className = "warning-light";
    } else if (state.running && pressureSafe) {
        setStatus("status-safe", "Stable");
        elements.warningLight.className = "warning-light safe";
    } else if (state.running) {
        setStatus("status-danger", state.pressure > 2.6 ? "High Pressure" : "Low Pressure");
        elements.warningLight.className = "warning-light danger";
    } else {
        setStatus("status-ready", "Standby");
        elements.warningLight.className = "warning-light";
    }

    if (state.pressure > 2.75) {
        elements.pressureFill.style.background = "linear-gradient(90deg, var(--orange), var(--red))";
    } else if (pressureSafe) {
        elements.pressureFill.style.background = "linear-gradient(90deg, var(--green), var(--cyan))";
    } else {
        elements.pressureFill.style.background = "linear-gradient(90deg, var(--blue), var(--cyan))";
    }
}

function step(dt) {
    if (!state.running || state.paused) return;

    state.elapsed += dt;
    state.remaining = Math.max(0, 60 - state.elapsed);
    state.waterLevel = Math.max(20, state.waterLevel - dt * 0.08);

    const heating = (state.heat / 100) * 0.72 * dt;
    const cooling = (0.08 + (state.valveOpen ? 0.22 : 0)) * dt;
    state.temperature = Math.max(20, Math.min(95, state.temperature + heating - cooling));

    const demandAmplitude = { training: 0.06, standard: 0.12, surge: 0.2 }[state.difficulty];
    const demandPulse = Math.sin(state.elapsed * 0.28) * demandAmplitude;
    const supplyEffect = (100 - state.waterLevel) * 0.002;
    const thermalPressure = 1 + (state.temperature - 35) * 0.055;
    const valveRelease = state.valveOpen ? 0.62 : 0;
    const targetPressure = thermalPressure - valveRelease + demandPulse - supplyEffect;

    state.pressure += (targetPressure - state.pressure) * 0.18 * dt;
    state.pressure = Math.max(0, Math.min(4.2, state.pressure));

    state.totalSamples += 1;
    if (state.pressure >= 1.8 && state.pressure <= 2.6) {
        state.safeSamples += 1;
    }

    if (state.pressure >= 3.75) {
        state.emergencyTime += dt;
    } else {
        state.emergencyTime = Math.max(0, state.emergencyTime - dt * 0.5);
    }

    updateInterface();

    if (state.emergencyTime >= 3) {
        finishMission(false, "Emergency shutdown triggered by excessive pressure.");
    } else if (state.remaining <= 0) {
        const stability = getStability();
        finishMission(stability >= 65,
            stability >= 65
                ? "Excellent control. The geyser remained safe through the full training cycle."
                : "The system survived, but pressure stability was below the 65% requirement.");
    }
}

function startMission() {
    state.running = true;
    state.paused = false;
    elements.machineStage.classList.remove("paused");
    state.valveOpen = false;
    state.heat = 0;
    state.temperature = 35;
    state.pressure = 1;
    state.waterLevel = 100;
    state.remaining = 60;
    state.elapsed = 0;
    state.safeSamples = 0;
    state.totalSamples = 0;
    state.pressureHistory = [];
    state.emergencyTime = 0;
    elements.eventLog.replaceChildren();

    setHeat(0);
    setValve(false);
    elements.phaseLabel.textContent = "IN PROGRESS";
    elements.startButton.classList.add("running");
    elements.startText.textContent = "Mission Running";
    elements.startIcon.textContent = "●";
    elements.startButton.disabled = true;
    elements.pauseButton.disabled = false;
    elements.difficultySelect.disabled = true;
    elements.pauseButton.textContent = "Pause";
    elements.resultModal.hidden = true;
    updateInterface();
    playTone(520, 0.12);
}

function finishMission(success, message) {
    if (!state.running) return;
    recordEvent(success ? "Mission complete." : "Mission shutdown.");
    state.running = false;
    state.paused = false;
    elements.phaseLabel.textContent = success ? "COMPLETE" : "SHUTDOWN";
    elements.startButton.classList.remove("running");
    elements.startButton.disabled = false;
    elements.pauseButton.disabled = true;
    elements.difficultySelect.disabled = false;
    elements.pauseButton.textContent = "Pause";
    elements.startText.textContent = "Start Mission";
    elements.startIcon.textContent = "▶";

    const stability = getStability();
    const profileMultiplier = { training: 0.8, standard: 1, surge: 1.25 }[state.difficulty];
    const score = Math.round((stability * 10 + (success ? 350 : 0)) * profileMultiplier);
    const newRecord = score > state.bestScore;
    state.bestScore = Math.max(state.bestScore, score);
    window.localStorage.setItem("geyser-best-score", String(state.bestScore));
    elements.resultIcon.textContent = success ? "✓" : "!";
    elements.resultIcon.classList.toggle("fail", !success);
    elements.resultTitle.textContent = success ? "System Stable" : "Mission Failed";
    elements.resultMessage.textContent = message;
    elements.recordMessage.hidden = !newRecord;
    elements.finalStability.textContent = `${stability}%`;
    elements.finalScore.textContent = String(score).padStart(3, "0");
    elements.finalProfile.textContent = state.difficulty[0].toUpperCase() + state.difficulty.slice(1);
    elements.resultModal.hidden = false;
    setStatus(success ? "status-safe" : "status-danger", success ? "Complete" : "Shutdown");
    playTone(success ? 660 : 180, success ? 0.24 : 0.35);
}

function togglePause() {
    if (!state.running) return;
    state.paused = !state.paused;
    elements.machineStage.classList.toggle("paused", state.paused);
    elements.pauseButton.textContent = state.paused ? "Resume" : "Pause";
    elements.phaseLabel.textContent = state.paused ? "PAUSED" : "IN PROGRESS";
    updateInterface();
}

function closeResultReport() {
    elements.resultModal.hidden = true;
    elements.startButton.focus();
}

elements.heatRange.addEventListener("input", (event) => setHeat(event.target.value));
elements.heatRange.addEventListener("change", () => {
    if (state.running) recordEvent(`Heater adjusted to ${state.heat}%.`);
});
elements.heatUp.addEventListener("click", () => setHeat(state.heat + 10));
elements.heatDown.addEventListener("click", () => setHeat(state.heat - 10));
elements.valveControl.addEventListener("click", () => {
    setValve(!state.valveOpen);
    if (state.running) {
        recordEvent(`Release valve ${state.valveOpen ? "opened" : "closed"}.`);
        playTone(state.valveOpen ? 390 : 260);
    }
});
elements.startButton.addEventListener("click", startMission);
elements.pauseButton.addEventListener("click", togglePause);
elements.restartButton.addEventListener("click", startMission);
elements.dismissButton.addEventListener("click", closeResultReport);
elements.soundToggle.addEventListener("click", () => {
    state.soundEnabled = !state.soundEnabled;
    window.localStorage.setItem("geyser-sound", state.soundEnabled ? "on" : "off");
    elements.soundToggle.style.color = state.soundEnabled ? "var(--cyan)" : "var(--muted)";
    elements.soundToggle.setAttribute("aria-pressed", String(state.soundEnabled));
});
elements.difficultySelect.addEventListener("change", (event) => {
    state.difficulty = event.target.value;
});

document.addEventListener("keydown", (event) => {
    if (event.repeat) return;
    if (event.key === "Escape" && !elements.resultModal.hidden) {
        closeResultReport();
        return;
    }
    if (event.target instanceof HTMLElement
        && event.target.closest("input, textarea, select, button, [contenteditable='true']")) return;
    if (event.key.toLowerCase() === "p" && state.running) togglePause();
    if (event.key === "ArrowUp") setHeat(state.heat + 10);
    if (event.key === "ArrowDown") setHeat(state.heat - 10);
    if (event.key === " " || event.key.toLowerCase() === "v") {
        event.preventDefault();
        setValve(!state.valveOpen);
    }
});

setHeat(0);
setValve(false);
elements.soundToggle.style.color = state.soundEnabled ? "var(--cyan)" : "var(--muted)";
elements.soundToggle.setAttribute("aria-pressed", String(state.soundEnabled));
updateInterface();
let lastFrame = window.performance.now();
let elapsedFrameTime = 0;
function runFrame(now) {
    elapsedFrameTime += Math.min((now - lastFrame) / 1000, 1);
    lastFrame = now;
    while (elapsedFrameTime >= 0.25) {
        step(0.25);
        elapsedFrameTime -= 0.25;
    }
    window.requestAnimationFrame(runFrame);
}
window.requestAnimationFrame(runFrame);
