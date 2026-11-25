document.addEventListener("DOMContentLoaded", () => {
  const projectName = new URLSearchParams(window.location.search).get("project");
  if (projectName) {
    document.querySelector("#tutorialProjectName").textContent = projectName;
  }

  const KEY = "loomsketch-studio-v1";
  let project = null;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    project = saved?.pattern || null;
  } catch (error) {
    console.error("Could not restore the active weaving project.", error);
  }

  const width = Math.min(Math.max(Number(project?.w) || 16, 4), 64);
  const height = Math.min(Math.max(Number(project?.h) || 16, 4), 200);
  const stretch = Math.min(Math.max(Number(project?.stretch) || 1, 0.1), 1);
  const cells = Array.from({ length: height }, (_, rowIndex) =>
    Array.from({ length: width }, (_, columnIndex) => {
      const color = project?.cells?.[rowIndex]?.[columnIndex];
      return typeof color === "string" ? color : null;
    })
  );

  let currentRow = height - 1;
  let lastRenderedRow = null;
  const canvas = document.querySelector("#weaveRowCanvas");
  const context = canvas.getContext("2d");
  const projectOverviewCanvas = document.querySelector("#projectOverviewCanvas");
  const projectOverviewContext = projectOverviewCanvas.getContext("2d");
  const warpGuides = document.querySelector("#warpGuides");
  const rowDirectionGuides = document.querySelector("#rowDirectionGuides");
  const rowViewport = document.querySelector(".row-viewport");
  const previousRowButton = document.querySelector("#previousRow");
  const nextRowButton = document.querySelector("#nextRow");
  const rowCount = document.querySelector("#rowCount");
  const projectDimensions = document.querySelector("#projectDimensions");
  const rowDetails = document.querySelector(".row-details");
  const weaveStage = document.querySelector(".weave-stage");
  const mainBackgroundChannels = getComputedStyle(document.querySelector("main"))
    .backgroundColor.match(/\d+/g).map(Number);
  const colorToRgbChannels = (color) => {
    const channels = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(color);
    return channels ? channels.slice(1).map((channel) => parseInt(channel, 16)) : null;
  };
  const isSimilarToBackground = (color) => {
    const channels = colorToRgbChannels(color);
    return channels !== null &&
      Math.hypot(...channels.map((channel, index) => channel - mainBackgroundChannels[index])) <= 45;
  };

  projectDimensions.textContent = `${width} warp × ${height} rows`;
  warpGuides.replaceChildren(...Array.from({ length: width }, (_, index) => {
    const guide = document.createElement("div");
    guide.className = "warp-guide";
    const number = document.createElement("span");
    number.className = "warp-guide__number";
    number.textContent = String(index + 1);
    const line = document.createElement("span");
    line.className = "warp-guide__line";
    guide.append(number, line);
    return guide;
  }));

  const renderDirectionPasses = (rowColors, renderedWidth, cellSize, shouldFade, movesLeft) => {
    rowDirectionGuides.replaceChildren(...rowColors.map((color) => {
      const directionRow = document.createElement("div");
      directionRow.className = "row-direction-row";
      directionRow.style.width = `${renderedWidth + 64}px`;
      directionRow.style.setProperty("--circle-shift", `-${renderedWidth + 46}px`);

      const line = document.createElement("div");
      line.className = "row-direction-line";
      line.style.gridTemplateColumns = `repeat(${width}, minmax(0, 1fr))`;
      line.replaceChildren(...Array.from({ length: width }, (_, columnIndex) => {
        const arrow = document.createElement("img");
        arrow.src = cells[currentRow][columnIndex] === color
          ? "../Assets/Icons/Arrow_up.svg"
          : "../Assets/Icons/Arrow_down.svg";
        arrow.alt = "";
        arrow.setAttribute("aria-hidden", "true");
        const arrowSize = Math.min(18, cellSize);
        arrow.style.width = `${arrowSize}px`;
        arrow.style.height = `${arrowSize}px`;
        return arrow;
      }));

      const marker = document.createElement("span");
      marker.className = "row-direction-color";
      marker.style.background = color;
      marker.classList.toggle("has-stroke", isSimilarToBackground(color));
      if (movesLeft) marker.classList.add("at-left");
      if (shouldFade) marker.classList.add("fade-in");
      directionRow.append(line, marker);
      return directionRow;
    }));
  };

  const renderRow = () => {
    const rowChanged = lastRenderedRow !== null && lastRenderedRow !== currentRow;
    const movesLeft = (height - 1 - currentRow) % 2 === 1;
    const shouldFade =
      rowChanged && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const viewportWidth = Math.max(rowViewport.clientWidth - 64, 1);
    const cellSize = Math.max(1, Math.min(viewportWidth / width, 68));
    const guideHeight = 130;
    const renderedWidth = cellSize * width;
    const dpr = window.devicePixelRatio || 1;

    canvas.width = Math.round(renderedWidth * dpr);
    canvas.height = Math.round(cellSize * dpr);
    canvas.style.width = `${renderedWidth}px`;
    canvas.style.height = `${cellSize}px`;
    warpGuides.style.width = `${renderedWidth}px`;
    warpGuides.style.height = `${guideHeight}px`;
    warpGuides.style.bottom = `calc(50% + ${cellSize / 2}px)`;
    warpGuides.style.gridTemplateColumns = `repeat(${width}, minmax(0, 1fr))`;
    rowDirectionGuides.style.width = `${renderedWidth + 64}px`;
    rowDirectionGuides.style.top = `calc(50% + ${cellSize / 2}px + 50px)`;
    const rowColors = [...new Set(cells[currentRow].filter(Boolean).reverse())];
    renderDirectionPasses(rowColors, renderedWidth, cellSize, shouldFade, movesLeft);
    renderProjectOverview(Math.max(weaveStage.clientWidth - 32, 1));
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.clearRect(0, 0, renderedWidth, cellSize);

    cells[currentRow].forEach((color, columnIndex) => {
      if (color) {
        context.fillStyle = color;
        context.fillRect(columnIndex * cellSize, 0, cellSize, cellSize);
      }
      context.strokeStyle = "#b5b5b5";
      context.lineWidth = 1;
      context.strokeRect(
        columnIndex * cellSize + 0.5,
        0.5,
        cellSize - 1,
        cellSize - 1
      );
    });

    const visibleRow = height - currentRow;
    rowCount.textContent = `Row ${visibleRow} of ${height}`;
    previousRowButton.disabled = currentRow === height - 1;
    nextRowButton.disabled = currentRow === 0;
    lastRenderedRow = currentRow;
  };

  const renderProjectOverview = (viewportWidth) => {
    const availablePreviewWidth = Math.max(
      1,
      Math.min(200, viewportWidth - rowDetails.offsetWidth - 20)
    );
    const overviewCellSize = Math.min(
      4.5,
      availablePreviewWidth / width,
      90 / (height * stretch),
      viewportWidth / width
    );
    const overviewCellHeight = overviewCellSize * stretch;
    const overviewWidth = overviewCellSize * width;
    const overviewHeight = overviewCellHeight * height;
    const dpr = window.devicePixelRatio || 1;

    projectOverviewCanvas.width = Math.ceil(overviewWidth * dpr);
    projectOverviewCanvas.height = Math.ceil(overviewHeight * dpr);
    projectOverviewCanvas.style.width = `${overviewWidth}px`;
    projectOverviewCanvas.style.height = `${overviewHeight}px`;
    projectOverviewCanvas.style.maxWidth = `${Math.max(1, viewportWidth)}px`;
    projectOverviewContext.setTransform(dpr, 0, 0, dpr, 0, 0);
    projectOverviewContext.fillStyle = "#fff";
    projectOverviewContext.fillRect(0, 0, overviewWidth, overviewHeight);

    cells.forEach((row, rowIndex) => {
      projectOverviewContext.globalAlpha = rowIndex >= currentRow ? 1 : 0.5;
      row.forEach((color, columnIndex) => {
        const x = columnIndex * overviewCellSize;
        const y = rowIndex * overviewCellHeight;
        if (color) {
          projectOverviewContext.fillStyle = color;
          projectOverviewContext.fillRect(x, y, overviewCellSize, overviewCellHeight);
        }
        projectOverviewContext.strokeStyle = "#00000024";
        projectOverviewContext.lineWidth = 0.25;
        projectOverviewContext.strokeRect(x, y, overviewCellSize, overviewCellHeight);
      });
    });
    projectOverviewContext.globalAlpha = 1;
  };

  previousRowButton.addEventListener("click", () => {
    if (currentRow < height - 1) {
      currentRow += 1;
      renderRow();
    }
  });

  nextRowButton.addEventListener("click", () => {
    if (currentRow > 0) {
      currentRow -= 1;
      renderRow();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.repeat) {
      return;
    }
    if (event.key === "ArrowDown" && !previousRowButton.disabled) {
      event.preventDefault();
      previousRowButton.click();
    } else if (event.key === "ArrowUp" && !nextRowButton.disabled) {
      event.preventDefault();
      nextRowButton.click();
    }
  });

  window.addEventListener("resize", renderRow);
  renderRow();

  const transitionLinks = document.querySelectorAll(
    '.toolbar a[href="../index.html"], .tutorial-footer a[href="../App/app.html"]'
  );
  transitionLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      if (
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      event.preventDefault();
      if (document.body.classList.contains("page-leaving")) {
        return;
      }

      sessionStorage.setItem("page-transition", "in");
      document.body.classList.add("page-leaving");
      window.setTimeout(() => {
        window.location.assign(link.href);
      }, 350);
    });
  });

  if (document.documentElement.classList.contains("is-entering")) {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.documentElement.classList.remove("is-entering");
      });
    });
  }
});
