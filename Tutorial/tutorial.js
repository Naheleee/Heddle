if (sessionStorage.getItem("page-transition") === "in") {
  document.documentElement.classList.add("is-entering");
  sessionStorage.removeItem("page-transition");
}
window.addEventListener("pageshow", (event) => {
  if (!event.persisted) {
    return;
  }

  document.body.classList.remove("page-leaving");
  document.documentElement.classList.remove("is-entering");
  sessionStorage.removeItem("page-transition");
});

document.addEventListener("DOMContentLoaded", () => {
  const projectName = new URLSearchParams(window.location.search).get("project");
  const weaveUrl = new URL("../Weave/weave.html", window.location.href);
  if (projectName !== null) {
    weaveUrl.searchParams.set("project", projectName);
  }
  const weaveHref = weaveUrl.href;
  if (projectName) {
    document.querySelector("#tutorialProjectName").textContent = projectName;
  }

  const tutorialSteps = [{
      title: "Start",
      description: "Wind the thread into the<br>first slot of the loom.",
      imageAlt: "Wind the thread into the first slot of the loom.",
    },
    {
      title: "Come back",
      description: "Extend the thread to the other end<br>and come back, passing it through<br>the third slot on the heddle.<br><br>Make sure to keep the<br>threads well taut.",
      imageAlt: "Extend the thread to the other end and come back, passing it through the third slot on the heddle.",
    },
    {
      title: "Return",
      description: "Return to the first slot and pass<br>the thread through the second<br>slot of the heddle.",
      imageAlt: "Return to the first slot and pass the thread through the second slot of the heddle.",
    },
    {
      title: "First steps",
      description: "Extend the thread to the other end again<br>and come back, passing it through the<br>fourth slot on the heddle.",
      imageAlt: "Extend the thread to the other end and come back, passing it through the fourth slot on the heddle.",
    },
    {
      title: "Repeat",
      description: "Repeat the process until<br>you have the exact number<br>of warps you need.<br><br>4x, 8x, 16x, 24x …",
      imageAlt: "Repeat the process until you have the exact number of warps you need.",
      image: "../Assets/Images/Tutorial_5.png",
    },
    {
      title: "Wrap up",
      description: "Trim the excess thread with<br>some scissors and you're<br>ready to start!",
      imageAlt: "The completed warp is trimmed with scissors.",
      image: "../Assets/Images/Tutorial_6.png",
    },
    {
      title: "Shuttles",
      description: "Prepare the shuttles with<br>the colors you want to use.",
      imageAlt: "Prepare the thread colors.",
      imageFrames: [
        "../Assets/Images/Tutorial_7.1.png",
        "../Assets/Images/Tutorial_7.2.png",
        "../Assets/Images/Tutorial_7.3.png",
        "../Assets/Images/Tutorial_7.4.png",
        "../Assets/Images/Tutorial_7.5.png",
      ],
    },
  ];
  const circledNumbers = ["①", "②", "③", "④", "⑤", "⑥", "⑦"];
  const stepNumber = document.querySelector("#stepNumber");
  const stepTitle = document.querySelector("#section-title");
  const stepDescription = document.querySelector("#stepDescription");
  const tutorialImage = document.querySelector(".tutorial-image");
  const previousStepButton = document.querySelector("#previousStep");
  const nextStepButton = document.querySelector("#nextStep");
  const skipButton = document.querySelector(".skip-button");
  const nextStepArrow = nextStepButton.querySelector("img");
  const nextStepLabel = document.querySelector(".next-step-label");
  const isLastStep = (stepIndex) => stepIndex === tutorialSteps.length - 1;
  const stepImages = tutorialSteps.map((step, stepIndex) => {
    const paths = step.imageFrames || [step.image || `../Assets/Images/Tutorial_${stepIndex + 1}.png`];
    return paths.map((path, frameIndex) => {
      const image = new Image();
      image.src = path;
      image.addEventListener(
        "error",
        () => console.error(`Failed to preload tutorial image for step ${stepIndex + 1}, frame ${frameIndex + 1}.`), {
          once: true
        }
      );
      return image;
    });
  });
  let currentStep = 0;
  let imageRequest = 0;
  let imageAnimation = null;

  const showStep = (stepIndex) => {
    const step = tutorialSteps[stepIndex];
    if (imageAnimation !== null) {
      window.clearInterval(imageAnimation);
      imageAnimation = null;
    }
    const wasLastStep = isLastStep(currentStep);
    const shouldFadeArrowIn =
      wasLastStep &&
      !isLastStep(stepIndex) &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    currentStep = stepIndex;
    stepNumber.textContent = circledNumbers[stepIndex];
    stepTitle.textContent = step.title;
    stepDescription.textContent = step.description.replace(/<br\s*\/?>/gi, "\n");
    previousStepButton.disabled = stepIndex === 0;
    nextStepButton.disabled = false;
    skipButton.classList.toggle("is-hidden", isLastStep(stepIndex));
    if (shouldFadeArrowIn) {
      nextStepArrow.style.opacity = "0";
    }
    nextStepButton.classList.toggle("is-last-step", isLastStep(stepIndex));
    if (shouldFadeArrowIn) {
      void nextStepArrow.offsetWidth;
      nextStepArrow.addEventListener("transitionend", (event) => {
        if (event.propertyName === "opacity") {
          nextStepArrow.style.removeProperty("opacity");
        }
      }, { once: true });
      window.setTimeout(() => {
        if (isLastStep(currentStep)) {
          nextStepArrow.style.removeProperty("opacity");
          return;
        }
        requestAnimationFrame(() => {
          nextStepArrow.style.opacity = "1";
        });
      }, 100);
    }
    nextStepButton.setAttribute(
      "aria-label",
      isLastStep(stepIndex) ? "Weave!" : "Next step"
    );
    nextStepLabel.classList.toggle("is-visible", stepIndex === 0);

    const requestedImages = stepImages[stepIndex];
    const requestId = ++imageRequest;
    const displayFrame = (frameIndex) => {
      if (requestId !== imageRequest) {
        return;
      }

      tutorialImage.src = requestedImages[frameIndex].src;
      tutorialImage.alt = step.imageAlt;
    };

    const firstFrame = requestedImages[0];
    if (firstFrame.complete) {
      displayFrame(0);
    } else {
      firstFrame.addEventListener("load", () => displayFrame(0), { once: true });
      firstFrame.addEventListener("error", () => displayFrame(0), { once: true });
    }

    if (step.imageFrames) {
      let frameIndex = 0;
      imageAnimation = window.setInterval(() => {
        if (requestId !== imageRequest) {
          return;
        }
        frameIndex = (frameIndex + 1) % requestedImages.length;
        displayFrame(frameIndex);
      }, 900);
    }
  };

  previousStepButton.addEventListener("click", () => {
    showStep(currentStep - 1);
  });
  nextStepButton.addEventListener("click", () => {
    if (isLastStep(currentStep)) {
      sessionStorage.setItem("page-transition", "in");
      document.body.classList.add("page-leaving");
      window.setTimeout(() => {
        window.location.assign(weaveHref);
      }, 350);
      return;
    }
    showStep(currentStep + 1);
  });

  document.addEventListener("keydown", (event) => {
    if (
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.repeat ||
      (event.target instanceof HTMLElement &&
        (event.target.isContentEditable ||
          /^(INPUT|SELECT|TEXTAREA)$/.test(event.target.tagName)))
    ) {
      return;
    }

    if (event.key === "ArrowRight" && !nextStepButton.disabled) {
      event.preventDefault();
      if (isLastStep(currentStep)) {
        sessionStorage.setItem("page-transition", "in");
        document.body.classList.add("page-leaving");
        window.setTimeout(() => {
          window.location.assign(weaveHref);
        }, 350);
      } else {
        showStep(currentStep + 1);
      }
    } else if (event.key === "ArrowLeft" && !previousStepButton.disabled) {
      event.preventDefault();
      showStep(currentStep - 1);
    }
  });

  showStep(0);

  const transitionLinks = document.querySelectorAll(
    'a[href="../index.html"], a[href="../App/app.html"], .skip-button'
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
      const destination = link.classList.contains("skip-button") ? weaveHref : link.href;
      window.setTimeout(() => {
        window.location.assign(destination);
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