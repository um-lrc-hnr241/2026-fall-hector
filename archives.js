(() => {
  const interfacePanel = document.getElementById("consciousness-interface");
  if (!interfacePanel) return;

  const nodes = Array.from(interfacePanel.querySelectorAll(".build-node"));
  const indicators = Array.from(document.querySelectorAll("[data-indicator]"));
  const radialGroup = interfacePanel.querySelector(".neural-radials");
  const radialConnections = [];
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
  nodeCoordinates.forEach((point, index) => {
    const radial = document.createElementNS("http://www.w3.org/2000/svg", "path");
    radial.classList.add("neural-radial");
    radial.dataset.build = String(index + 1);
    radial.setAttribute("d", `M${center.x} ${center.y} L${point}`);
    radialConnections.push(radial);
    radialGroup.append(radial);
  });
  const pathway = `M${nodeCoordinates.join(" L")} Z`;
  interfacePanel.querySelectorAll(".neural-pathway, .neural-pathway-glow").forEach((path) => {
    path.setAttribute("d", pathway);
  });
  const progressSegments = Array.from(document.querySelectorAll("[data-progress-segment]"));
  const progressLabel = document.getElementById("progress-label");
  const dossierHeading = document.getElementById("dossier-heading");
  const recordNumber = document.getElementById("record-number");
  const dossierTitle = document.getElementById("dossier-title");
  const dossierPreview = document.getElementById("dossier-preview");
  const dossierImage = document.getElementById("dossier-image");
  const openLink = document.getElementById("open-build-link");
  const explored = new Set();
  let currentBuild = 1;

  function selectBuild(number) {
    const node = nodes.find((item) => Number(item.dataset.build) === number);
    if (!node) return;

    currentBuild = number;
    explored.add(number);
    radialConnections.forEach((connection) => {
      const selected = Number(connection.dataset.build) === number;
      connection.classList.toggle("is-selected", selected);
      connection.classList.toggle("is-explored", explored.has(Number(connection.dataset.build)));
    });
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
    recordNumber.textContent = String(number).padStart(2, "0");
    dossierTitle.textContent = node.dataset.title;
    dossierPreview.textContent = node.dataset.preview || "Select this record to open its Build page.";
    const buildImage = node.querySelector("img");
    if (buildImage) {
      dossierImage.src = buildImage.src;
      dossierImage.alt = `Build ${number} landscape preview`;
    }
    openLink.href = `build-${number}.html`;
    progressSegments.forEach((segment) => {
      segment.classList.toggle("is-explored", explored.has(Number(segment.dataset.progressSegment)));
    });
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

  selectBuild(1);

  document.getElementById("trace-toggle").addEventListener("click", (event) => {
    const button = event.currentTarget;
    const enabled = button.getAttribute("aria-pressed") !== "true";
    button.setAttribute("aria-pressed", String(enabled));
    interfacePanel.classList.toggle("is-tracing", enabled);
  });
})();
