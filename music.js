(() => {
  const storageKey = "hector-westworld-music";
  let saved = {};
  try {
    saved = JSON.parse(sessionStorage.getItem(storageKey) || "{}");
  } catch (_) {
    saved = {};
  }

  const audio = new Audio(new URL("audio/westworld-theme.mp3", document.currentScript.src));
  audio.loop = true;
  audio.preload = "metadata";
  audio.volume = 0.25;
  audio.muted = Boolean(saved.muted);

  const audioSection = document.querySelector(".theme-audio-section");
  const homeButton = audioSection?.querySelector(".theme-audio-toggle");
  const homeVisualizer = audioSection?.querySelector(".theme-audio-player");
  const widget = document.createElement("section");
  widget.className = "music-widget";
  widget.setAttribute("aria-label", "Global theme music controls");

  const visualizer = document.createElement("div");
  visualizer.className = "audio-visualizer";
  visualizer.setAttribute("aria-hidden", "true");
  for (let index = 0; index < 5; index += 1) {
    visualizer.append(document.createElement("span"));
  }

  const status = document.createElement("p");
  status.className = "music-status";
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");

  const controls = document.createElement("div");
  controls.className = "music-controls";
  const playButton = document.createElement("button");
  playButton.className = "music-toggle music-play-toggle";
  playButton.type = "button";
  const muteButton = document.createElement("button");
  muteButton.className = "music-toggle music-mute-toggle";
  muteButton.type = "button";
  controls.append(playButton, muteButton);
  widget.append(visualizer, status, controls);
  document.body.append(widget);

  function saveState() {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify({
        time: Number.isFinite(audio.currentTime) ? audio.currentTime : 0,
        muted: audio.muted,
        playing: !audio.paused
      }));
    } catch (_) {
      // Playback remains available when session storage is unavailable.
    }
  }

  function updateControls() {
    const playing = !audio.paused;
    playButton.textContent = playing ? "PAUSE" : "PLAY";
    playButton.setAttribute("aria-label", playing ? "Pause Westworld theme" : "Play Westworld theme");
    playButton.setAttribute("aria-pressed", String(playing));
    muteButton.textContent = audio.muted ? "UNMUTE" : "MUTE";
    muteButton.setAttribute("aria-label", audio.muted ? "Unmute Westworld theme" : "Mute Westworld theme");
    muteButton.setAttribute("aria-pressed", String(audio.muted));
    visualizer.classList.toggle("is-playing", playing);
    if (homeButton) {
      homeButton.textContent = playing ? "Pause Westworld Theme Song" : "Play Westworld Theme Song";
      homeButton.setAttribute("aria-pressed", String(playing));
      audioSection.classList.toggle("is-playing", playing);
    }
    if (homeVisualizer) {
      homeVisualizer.hidden = !playing;
      if (playing) {
        homeVisualizer.replaceChildren(visualizer.cloneNode(true));
        homeVisualizer.firstElementChild.classList.add("is-playing");
      } else {
        homeVisualizer.replaceChildren();
      }
    }
  }

  async function startPlayback() {
    try {
      await audio.play();
      status.textContent = "Westworld theme playing";
    } catch (_) {
      status.textContent = "Playback is ready. Press Play to start the Westworld theme.";
    }
    saveState();
    updateControls();
  }

  function togglePlayback() {
    if (audio.paused) {
      startPlayback();
    } else {
      audio.pause();
      saveState();
      updateControls();
    }
  }

  playButton.addEventListener("click", togglePlayback);
  homeButton?.addEventListener("click", togglePlayback);
  muteButton.addEventListener("click", () => {
    audio.muted = !audio.muted;
    saveState();
    updateControls();
  });

  audio.addEventListener("timeupdate", saveState);
  audio.addEventListener("play", () => {
    status.textContent = "Westworld theme playing";
    saveState();
    updateControls();
  });
  audio.addEventListener("pause", () => {
    saveState();
    updateControls();
  });
  audio.addEventListener("error", () => {
    status.textContent = "The Westworld theme audio file could not be loaded.";
  });
  window.addEventListener("pagehide", saveState);

  audio.addEventListener("loadedmetadata", () => {
    if (Number.isFinite(saved.time) && saved.time > 0 && saved.time < audio.duration) {
      audio.currentTime = saved.time;
    }
    updateControls();
    if (saved.playing) startPlayback();
  }, { once: true });

  updateControls();
})();
