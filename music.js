(() => {
  const titleWalker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const titleNodes = [];
  let titleNode;
  while ((titleNode = titleWalker.nextNode())) {
    if (!titleNode.parentElement.closest("em, i, cite, script, style, textarea")) titleNodes.push(titleNode);
  }
  titleNodes.forEach((node) => {
    const titlePattern = /(The Practices of the Self|Paradise Lost)/gi;
    if (!titlePattern.test(node.nodeValue)) return;
    titlePattern.lastIndex = 0;
    const fragment = document.createDocumentFragment();
    let lastIndex = 0;
    node.nodeValue.replace(titlePattern, (match, _title, offset) => {
      fragment.append(node.ownerDocument.createTextNode(node.nodeValue.slice(lastIndex, offset)));
      const emphasis = node.ownerDocument.createElement("em");
      emphasis.textContent = match;
      fragment.append(emphasis);
      lastIndex = offset + match.length;
      return match;
    });
    fragment.append(node.ownerDocument.createTextNode(node.nodeValue.slice(lastIndex)));
    node.replaceWith(fragment);
  });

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

  const playerStyles = document.createElement("style");
  playerStyles.textContent = `
    .music-widget {
      position: fixed; z-index: 1000; right: 1rem; bottom: 1rem;
      display: flex; align-items: center; gap: 0.55rem;
      box-sizing: border-box; width: min(320px, calc(100vw - 2rem)); min-height: 54px;
      padding: 0.45rem 0.65rem; color: #f6f3ea;
      border: 1px solid #5aaeb3; border-radius: 3px 12px 3px 12px;
      background: rgba(11, 20, 25, 0.94);
      box-shadow: 0 5px 20px rgba(0, 0, 0, 0.45), 0 0 12px rgba(117, 230, 235, 0.13);
      font: 0.72rem/1.2 Roboto, Arial, sans-serif; backdrop-filter: blur(10px);
    }
    .music-main { display: flex; min-width: 0; flex: 1; align-items: center; gap: 0.55rem; }
    .music-note { flex: 0 0 auto; color: #9debf0; font-size: 1rem; }
    .music-title { overflow: hidden; flex: 0 1 118px; color: #f6f3ea; white-space: nowrap; text-overflow: ellipsis; }
    .music-seek { min-width: 28px; height: 16px; flex: 1; margin: 0; accent-color: #75e6eb; cursor: pointer; }
    .music-seek { appearance: none; background: transparent; }
    .music-seek::-webkit-slider-runnable-track { height: 2px; background: linear-gradient(to right, #75e6eb var(--seek-progress, 0%), rgba(157, 191, 190, 0.42) var(--seek-progress, 0%)); }
    .music-seek::-moz-range-track { height: 2px; background: rgba(157, 191, 190, 0.42); }
    .music-seek::-moz-range-progress { height: 2px; background: #75e6eb; }
    .music-seek::-webkit-slider-thumb { width: 8px; height: 8px; margin-top: -3px; appearance: none; border: 0; border-radius: 50%; background: #9debf0; }
    .music-seek::-moz-range-thumb { width: 8px; height: 8px; border: 0; border-radius: 50%; background: #9debf0; }
    .music-widget button { display: grid; flex: 0 0 auto; place-items: center; padding: 0; color: #f6f3ea; border: 0; background: transparent; cursor: pointer; }
    .music-widget button:hover { color: #9debf0; filter: drop-shadow(0 0 4px rgba(117, 230, 235, 0.65)); }
    .music-widget button:focus-visible, .music-seek:focus-visible { outline: 2px solid #9debf0; outline-offset: 3px; }
    .music-play-toggle { width: 30px; height: 30px; border: 1px solid rgba(117, 230, 235, 0.75) !important; border-radius: 50%; }
    .music-mute-toggle { width: 22px; height: 28px; }
    .music-widget svg { display: block; width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-linecap: round; stroke-linejoin: round; stroke-width: 1.7; }
    .music-play-toggle svg { width: 13px; height: 13px; }
    .music-expand-toggle { display: none !important; }
    .music-status { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; }
    @media (max-width: 480px) {
      .music-widget { right: 0.75rem; bottom: 0.75rem; width: 54px; height: 54px; justify-content: center; padding: 0.4rem; transition: width 180ms ease; }
      .music-widget .music-expand-toggle { display: grid !important; width: 38px; height: 38px; color: #9debf0; }
      .music-widget:not(.is-expanded) .music-main { display: none; }
      .music-widget.is-expanded { width: min(320px, calc(100vw - 1.5rem)); justify-content: flex-start; }
      .music-widget.is-expanded .music-expand-toggle { width: 22px; height: 28px; }
      .music-widget.is-expanded .music-title { flex-basis: 92px; }
    }
    @media (prefers-reduced-motion: reduce) { .music-widget { transition: none; } }
  `;
  document.head.append(playerStyles);

  const expandButton = document.createElement("button");
  expandButton.className = "music-expand-toggle";
  expandButton.type = "button";
  expandButton.setAttribute("aria-label", "Show music controls");
  expandButton.setAttribute("aria-expanded", "false");
  expandButton.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>';

  const mainControls = document.createElement("div");
  mainControls.className = "music-main";
  mainControls.innerHTML = '<span class="music-note" aria-hidden="true">♫</span><span class="music-title">Westworld Theme Song</span>';
  const seek = document.createElement("input");
  seek.className = "music-seek";
  seek.type = "range";
  seek.min = "0";
  seek.max = "100";
  seek.step = "0.1";
  seek.value = "0";
  seek.setAttribute("aria-label", "Seek through Westworld Theme Song");
  const playButton = document.createElement("button");
  playButton.className = "music-play-toggle";
  playButton.type = "button";
  const muteButton = document.createElement("button");
  muteButton.className = "music-mute-toggle";
  muteButton.type = "button";
  mainControls.append(seek, playButton, muteButton);

  const status = document.createElement("p");
  status.className = "music-status";
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");
  widget.append(expandButton, mainControls, status);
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
    const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
    const progress = duration ? (audio.currentTime / duration) * 100 : 0;
    playButton.innerHTML = playing
      ? '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>'
      : '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m8 5 11 7-11 7z"/></svg>';
    playButton.setAttribute("aria-label", playing ? "Pause Westworld Theme Song" : "Play Westworld Theme Song");
    playButton.setAttribute("aria-pressed", String(playing));
    muteButton.innerHTML = audio.muted
      ? '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M11 5 6 9H3v6h3l5 4zM16 9l5 6M21 9l-5 6"/></svg>'
      : '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M11 5 6 9H3v6h3l5 4zM15 9a5 5 0 0 1 0 6M17.5 6.5a9 9 0 0 1 0 11"/></svg>';
    muteButton.setAttribute("aria-label", audio.muted ? "Unmute Westworld Theme Song" : "Mute Westworld Theme Song");
    muteButton.setAttribute("aria-pressed", String(audio.muted));
    seek.value = String(progress);
    seek.style.setProperty("--seek-progress", `${progress}%`);
    seek.setAttribute("aria-valuetext", duration ? `${Math.floor(audio.currentTime)} seconds of ${Math.floor(duration)} seconds` : "0 seconds");
    if (homeButton) {
      homeButton.textContent = playing ? "Pause Westworld Theme Song" : "Play Westworld Theme Song";
      homeButton.setAttribute("aria-pressed", String(playing));
      audioSection.classList.toggle("is-playing", playing);
    }
    if (homeVisualizer) homeVisualizer.hidden = !playing;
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
  seek.addEventListener("input", () => {
    if (Number.isFinite(audio.duration)) {
      audio.currentTime = (Number(seek.value) / 100) * audio.duration;
      updateControls();
    }
  });
  expandButton.addEventListener("click", () => {
    const expanded = widget.classList.toggle("is-expanded");
    expandButton.setAttribute("aria-expanded", String(expanded));
    expandButton.setAttribute("aria-label", expanded ? "Hide music controls" : "Show music controls");
  });

  audio.addEventListener("timeupdate", () => {
    saveState();
    updateControls();
  });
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
  }, { once: true });

  updateControls();
})();
