(() => {
  const storageKey = "hector-hub-dedication-seen";
  const isHome = document.body.classList.contains("home-page");
  const isDedication = document.body.classList.contains("dedication-page");

  if (isHome) {
    try {
      if (sessionStorage.getItem(storageKey) !== "true") {
        window.location.replace("dedication.html");
      }
    } catch (_) {
      // Keep the homepage usable when session storage is unavailable.
    }
  }

  if (isDedication) {
    try {
      sessionStorage.setItem(storageKey, "true");
    } catch (_) {
      // The dedication remains available even when session storage is unavailable.
    }
  }

  document.querySelectorAll("[data-dedication-enter]").forEach((link) => {
    link.addEventListener("click", () => {
      try {
        sessionStorage.setItem(storageKey, "true");
      } catch (_) {
        // Navigation remains available when session storage is unavailable.
      }
    });
  });
})();
