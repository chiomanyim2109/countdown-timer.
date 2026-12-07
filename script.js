/* Countdown Timer
   Developed by ABORISADE ADEYINK MAXWELL - 240404010062
   VIRTUAL PROGRAMMING ENVIRONMENT - GROUP 6 */

(function () {
  "use strict";

  const CIRCUMFERENCE = 565.49; // 2 * PI * r (r = 90)

  const hoursInput = document.getElementById("hours");
  const minutesInput = document.getElementById("minutes");
  const secondsInput = document.getElementById("seconds");
  const timeDisplay = document.getElementById("time-display");
  const statusText = document.getElementById("status");
  const display = document.querySelector(".display");
  const ring = document.getElementById("ring-progress");
  const startBtn = document.getElementById("start-btn");
  const pauseBtn = document.getElementById("pause-btn");
  const resetBtn = document.getElementById("reset-btn");
  const presetButtons = document.querySelectorAll(".preset-btn");
  const inputs = [hoursInput, minutesInput, secondsInput];

  let totalMs = 0;       // full length of the current countdown
  let remainingMs = 0;   // time left
  let endTime = 0;       // timestamp when the countdown finishes
  let intervalId = null;
  let state = "idle";    // idle | running | paused | finished

  /* ---------- Helpers ---------- */
  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function formatTime(ms) {
    const totalSeconds = Math.ceil(ms / 1000);
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return pad(h) + ":" + pad(m) + ":" + pad(s);
  }

  function clamp(value, min, max) {
    const n = parseInt(value, 10);
    if (isNaN(n)) return min;
    return Math.min(Math.max(n, min), max);
  }

  function readInputMs() {
    const h = clamp(hoursInput.value, 0, 99);
    const m = clamp(minutesInput.value, 0, 59);
    const s = clamp(secondsInput.value, 0, 59);
    hoursInput.value = h;
    minutesInput.value = m;
    secondsInput.value = s;
    return ((h * 3600) + (m * 60) + s) * 1000;
  }

  function setInputs(totalSeconds) {
    hoursInput.value = Math.floor(totalSeconds / 3600);
    minutesInput.value = Math.floor((totalSeconds % 3600) / 60);
    secondsInput.value = totalSeconds % 60;
  }

  function setInputsDisabled(disabled) {
    inputs.forEach(function (i) { i.disabled = disabled; });
    presetButtons.forEach(function (b) { b.disabled = disabled; });
  }

  /* ---------- Sound ---------- */
  function beep() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      let t = ctx.currentTime;
      for (let i = 0; i < 3; i++) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = 880;
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.3, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.32);
        t += 0.45;
      }
      setTimeout(function () { ctx.close(); }, 2000);
    } catch (e) {
      /* sound not available: ignore */
    }
  }

  /* ---------- Rendering ---------- */
  function render() {
    timeDisplay.textContent = formatTime(remainingMs);
    document.title = (state === "running" ? formatTime(remainingMs) + " - " : "") + "Countdown Timer";

    const fraction = totalMs > 0 ? remainingMs / totalMs : 1;
    ring.style.strokeDashoffset = CIRCUMFERENCE * (1 - fraction);

    ring.classList.remove("warning", "danger");
    if (totalMs > 0 && state !== "idle") {
      if (fraction <= 0.1) ring.classList.add("danger");
      else if (fraction <= 0.25) ring.classList.add("warning");
    }

    display.classList.toggle("finished", state === "finished");

    const labels = {
      idle: "Ready",
      running: "Running",
      paused: "Paused",
      finished: "Time's up!"
    };
    statusText.textContent = labels[state];

    startBtn.disabled = state === "running";
    startBtn.textContent = state === "paused" ? "Resume" : "Start";
    pauseBtn.disabled = state !== "running";
    setInputsDisabled(state === "running" || state === "paused");
  }

  /* ---------- Timer logic ---------- */
  function tick() {
    remainingMs = endTime - Date.now();
    if (remainingMs <= 0) {
      remainingMs = 0;
      clearInterval(intervalId);
      intervalId = null;
      state = "finished";
      render();
      beep();
      return;
    }
    render();
  }

  function start() {
    if (state === "idle" || state === "finished") {
      totalMs = readInputMs();
      if (totalMs <= 0) {
        statusText.textContent = "Enter a time first";
        return;
      }
      remainingMs = totalMs;
    }
    endTime = Date.now() + remainingMs;
    state = "running";
    clearInterval(intervalId);
    intervalId = setInterval(tick, 200);
    render();
  }

  function pause() {
    if (state !== "running") return;
    clearInterval(intervalId);
    intervalId = null;
    remainingMs = Math.max(endTime - Date.now(), 0);
    state = "paused";
    render();
  }

  function reset() {
    clearInterval(intervalId);
    intervalId = null;
    state = "idle";
    totalMs = readInputMs();
    remainingMs = totalMs;
    render();
  }

  /* ---------- Events ---------- */
  startBtn.addEventListener("click", start);
  pauseBtn.addEventListener("click", pause);
  resetBtn.addEventListener("click", reset);

  presetButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setInputs(parseInt(btn.dataset.seconds, 10));
      reset();
    });
  });

  inputs.forEach(function (input) {
    input.addEventListener("input", function () {
      if (state === "idle" || state === "finished") {
        state = "idle";
        totalMs = readInputMs();
        remainingMs = totalMs;
        render();
      }
    });
  });

  document.addEventListener("keydown", function (e) {
    if (e.target.tagName === "INPUT") return;
    if (e.code === "Space") {
      e.preventDefault();
      if (state === "running") pause();
      else start();
    }
  });

  /* ---------- Init ---------- */
  totalMs = readInputMs();
  remainingMs = totalMs;
  render();
})();