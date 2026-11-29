(() => {
  const interfacePanel = document.getElementById("consciousness-interface");
  if (!interfacePanel) return;

  const nodes = Array.from(interfacePanel.querySelectorAll(".build-node"));
  const indicators = Array.from(document.querySelectorAll("[data-indicator]"));
  const selectedConnection = interfacePanel.querySelector(".neural-selected-connection");
  const center = { x: 50, y: 50 };
  const radius = 38;
  const connectionEndpoints = {};
  const nodeCoordinates = nodes.map((node, index) => {
    const angle = (-90 + index * 45) * (Math.PI / 180);
    const x = center.x + radius * Math.cos(angle);
    const y = center.y + radius * Math.sin(angle);
    node.style.left = `${x}%`;
    node.style.top = `${y}%`;
    connectionEndpoints[index + 1] = `${x.toFixed(3)} ${y.toFixed(3)}`;
    return connectionEndpoints[index + 1];
  });
  interfacePanel.querySelector(".neural-spokes").setAttribute(
    "d",
    nodeCoordinates.map((point) => `M50 50 L${point}`).join(" ")
  );
  interfacePanel.querySelector(".neural-pathway").setAttribute(
    "d",
    `M${nodeCoordinates.join(" L")} Z`
  );
  selectedConnection.setAttribute("d", `M${center.x} ${center.y} L${connectionEndpoints[1]}`);
  const progress = document.getElementById("build-progress");
  const progressLabel = document.getElementById("progress-label");
  const dossierHeading = document.getElementById("dossier-heading");
  const dossierTitle = document.getElementById("dossier-title");
  const dossierPreview = document.getElementById("dossier-preview");
  const openLink = document.getElementById("open-build-link");
  const explored = new Set();
  let currentBuild = 1;

  function selectBuild(number) {
    const node = nodes.find((item) => Number(item.dataset.build) === number);
    if (!node) return;

    currentBuild = number;
    explored.add(number);
    selectedConnection.setAttribute("d", `M${center.x} ${center.y} L${connectionEndpoints[number]}`);
    nodes.forEach((item) => {
      const selected = item === node;
      item.classList.toggle("is-selected", selected);
      item.setAttribute("aria-pressed", String(selected));
    });
    indicators.forEach((indicator) => {
      if (Number(indicator.dataset.indicator) === number) {
        indicator.setAttribute("aria-current", "true");
      } else {
        indicator.removeAttribute("aria-current");
      }
    });

    dossierHeading.textContent = `BUILD ${number}`;
    dossierTitle.textContent = node.dataset.title;
    dossierPreview.textContent = node.dataset.preview;
    openLink.href = `build-${number}.html`;
    progress.value = explored.size;
    progressLabel.textContent = `${explored.size} / 8 EXPLORED`;
  }

  nodes.forEach((node) => {
    node.addEventListener("click", () => selectBuild(Number(node.dataset.build)));
  });

  indicators.forEach((indicator) => {
    indicator.addEventListener("click", () => selectBuild(Number(indicator.dataset.indicator)));
  });

  document.getElementById("previous-build").addEventListener("click", () => {
    selectBuild(currentBuild === 1 ? 8 : currentBuild - 1);
  });

  document.getElementById("next-build").addEventListener("click", () => {
    selectBuild(currentBuild === 8 ? 1 : currentBuild + 1);
  });

  document.getElementById("trace-toggle").addEventListener("click", (event) => {
    const button = event.currentTarget;
    const enabled = button.getAttribute("aria-pressed") !== "true";
    button.setAttribute("aria-pressed", String(enabled));
    interfacePanel.classList.toggle("is-tracing", enabled);
  });
})();
