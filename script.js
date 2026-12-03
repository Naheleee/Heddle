if (sessionStorage.getItem("page-transition") === "in") {
    document.documentElement.classList.add("is-entering");
    sessionStorage.removeItem("page-transition");
}

document.addEventListener("DOMContentLoaded", () => {
    const patternGrid = document.querySelector(".button-logo");
    const gridSize = 10;
    const halfSize = gridSize / 2;
    const patternCells = [];

    for (let i = 0; i < gridSize * gridSize; i++) {
        const cell = document.createElement("span");
        cell.className = "pattern-cell";
        patternGrid.appendChild(cell);
        patternCells.push(cell);
    }

    function generatePattern() {
        const halfPattern = Array.from({
                length: halfSize
            }, () =>
            Array.from({
                length: halfSize
            }, () => Math.random() < 0.5)
        );

        for (let row = 0; row < gridSize; row++) {
            for (let column = 0; column < gridSize; column++) {
                const mirroredRow = Math.min(row, gridSize - 1 - row);
                const mirroredColumn = Math.min(column, gridSize - 1 - column);
                patternCells[row * gridSize + column].classList.toggle(
                    "is-filled",
                    halfPattern[mirroredRow][mirroredColumn]
                );
            }
        }
    }

    const webAppLinks = document.querySelectorAll(
        '.button2, .section1-nav a[href="App/app.html"]'
    );
    let patternTimer;

    function startPatternAnimation() {
        window.clearInterval(patternTimer);
        generatePattern();
        patternTimer = window.setInterval(generatePattern, 200);
    }

    startPatternAnimation();

    window.addEventListener("pageshow", (event) => {
        if (!event.persisted) {
            return;
        }

        document.body.classList.remove("page-leaving");
        document.documentElement.classList.remove("is-entering");
        sessionStorage.removeItem("page-transition");
        startPatternAnimation();
    });

    webAppLinks.forEach((webAppLink) => webAppLink.addEventListener("click", (event) => {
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

        window.clearInterval(patternTimer);
        sessionStorage.setItem("page-transition", "in");
        document.body.classList.add("page-leaving");
        window.setTimeout(() => {
            window.location.assign(webAppLink.href);
        }, 350);
    }));

    if (document.documentElement.classList.contains("is-entering")) {
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                document.documentElement.classList.remove("is-entering");
            });
        });
    }

    const section1 = document.querySelector(".section1");
    const cursorTrailCanvas = document.querySelector(".cursor-pixel-trail");
    const cursorTrailContext = cursorTrailCanvas.getContext("2d", { desynchronized: true });
    const cursorTrailInput = window.matchMedia("(hover: hover) and (pointer: fine)");
    const cursorTrailReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (cursorTrailContext && cursorTrailInput.matches && !cursorTrailReducedMotion.matches) {
        const gridSize = 5;
        const minimumTrailSpeed = 100;
        const trailLifetime = 50;
        const maxTrailPixels = 160;
        const trailPixels = [];
        const trailPixelsByKey = new Map();
        let lastPointerPosition = null;
        let lastTrailCell = null;
        let trailFrame = 0;
        let trailWidth = 0;
        let trailHeight = 0;
        let trailScale = 1;
        let sectionBounds = section1.getBoundingClientRect();

        const clearCursorTrail = () => {
            if (trailFrame) {
                window.cancelAnimationFrame(trailFrame);
                trailFrame = 0;
            }
            trailPixels.length = 0;
            trailPixelsByKey.clear();
            lastPointerPosition = null;
            lastTrailCell = null;
            cursorTrailContext.clearRect(0, 0, trailWidth, trailHeight);
        };

        const resizeCursorTrail = () => {
            sectionBounds = section1.getBoundingClientRect();
            trailWidth = sectionBounds.width;
            trailHeight = sectionBounds.height;
            trailScale = window.devicePixelRatio || 1;
            cursorTrailCanvas.width = Math.round(trailWidth * trailScale);
            cursorTrailCanvas.height = Math.round(trailHeight * trailScale);
            cursorTrailContext.setTransform(trailScale, 0, 0, trailScale, 0, 0);
            clearCursorTrail();
        };

        const updateCursorTrailBounds = () => {
            sectionBounds = section1.getBoundingClientRect();
        };

        const getTrailPixelBounds = (pixel) => {
            const left = Math.round(pixel.x * gridSize * trailScale) / trailScale;
            const top = Math.round(pixel.y * gridSize * trailScale) / trailScale;
            const right = Math.round((pixel.x + 1) * gridSize * trailScale) / trailScale;
            const bottom = Math.round((pixel.y + 1) * gridSize * trailScale) / trailScale;
            return { left, top, width: right - left, height: bottom - top };
        };

        const clearTrailPixel = (pixel) => {
            const bounds = getTrailPixelBounds(pixel);
            cursorTrailContext.clearRect(bounds.left, bounds.top, bounds.width, bounds.height);
        };

        const drawTrailPixel = (pixel, now) => {
            const bounds = getTrailPixelBounds(pixel);
            const opacity = 1 - (now - pixel.createdAt) / trailLifetime;
            clearTrailPixel(pixel);
            if (opacity <= 0) {
                return false;
            }

            cursorTrailContext.fillStyle = "#000";
            cursorTrailContext.globalAlpha = opacity;
            cursorTrailContext.fillRect(bounds.left, bounds.top, bounds.width, bounds.height);
            cursorTrailContext.globalAlpha = 1;
            return true;
        };

        const addTrailCell = (x, y, createdAt) => {
            const key = `${x},${y}`;
            const existingPixel = trailPixelsByKey.get(key);
            if (existingPixel) {
                existingPixel.createdAt = createdAt;
                drawTrailPixel(existingPixel, createdAt);
                return;
            }

            const pixel = { x, y, key, createdAt };
            trailPixelsByKey.set(key, pixel);
            trailPixels.push(pixel);
            if (trailPixels.length > maxTrailPixels) {
                const removedPixel = trailPixels.shift();
                trailPixelsByKey.delete(removedPixel.key);
                clearTrailPixel(removedPixel);
            }
            drawTrailPixel(pixel, createdAt);
        };

        const addTrailLine = (start, end, createdAt) => {
            let x = start.x;
            let y = start.y;
            const deltaX = Math.abs(end.x - start.x);
            const stepX = start.x < end.x ? 1 : -1;
            const deltaY = -Math.abs(end.y - start.y);
            const stepY = start.y < end.y ? 1 : -1;
            let error = deltaX + deltaY;

            while (true) {
                addTrailCell(x, y, createdAt);
                if (x === end.x && y === end.y) {
                    break;
                }

                const doubledError = 2 * error;
                let movedX = false;
                if (doubledError >= deltaY) {
                    error += deltaY;
                    x += stepX;
                    movedX = true;
                }
                if (doubledError <= deltaX) {
                    if (movedX) {
                        addTrailCell(x, y, createdAt);
                    }
                    error += deltaX;
                    y += stepY;
                }
            }
        };

        const drawCursorTrail = (now) => {
            for (let index = trailPixels.length - 1; index >= 0; index--) {
                const pixel = trailPixels[index];
                if (!drawTrailPixel(pixel, now)) {
                    trailPixelsByKey.delete(pixel.key);
                    trailPixels.splice(index, 1);
                }
            }

            if (trailPixels.length > 0 && !trailFrame) {
                trailFrame = window.requestAnimationFrame(animateCursorTrail);
            }
        };

        const animateCursorTrail = (now) => {
            trailFrame = 0;
            drawCursorTrail(now);
        };

        const handleCursorTrailMove = (event) => {
            if (event.pointerType !== "mouse") {
                return;
            }

            const cell = {
                x: Math.floor((event.clientX - sectionBounds.left) / gridSize),
                y: Math.floor((event.clientY - sectionBounds.top) / gridSize),
            };
            const now = performance.now();
            const pointerTime = event.timeStamp;
            const speed = lastPointerPosition
                ? Math.hypot(
                    event.clientX - lastPointerPosition.x,
                    event.clientY - lastPointerPosition.y
                ) / Math.max(pointerTime - lastPointerPosition.time, 1) * 1000
                : 0;

            if (speed >= minimumTrailSpeed) {
                if (lastTrailCell) {
                    addTrailLine(lastTrailCell, cell, now);
                } else {
                    addTrailCell(cell.x, cell.y, now);
                }
                if (!trailFrame) {
                    trailFrame = window.requestAnimationFrame(animateCursorTrail);
                }
            }

            lastPointerPosition = { x: event.clientX, y: event.clientY, time: pointerTime };
            lastTrailCell = cell;
        };
        const trailMoveEvent = "onpointerrawupdate" in window ? "pointerrawupdate" : "pointermove";
        section1.addEventListener(trailMoveEvent, handleCursorTrailMove, { passive: true });
        section1.addEventListener("pointerleave", () => {
            lastPointerPosition = null;
            lastTrailCell = null;
        });
        window.addEventListener("resize", resizeCursorTrail);
        window.addEventListener("scroll", updateCursorTrailBounds, { passive: true });
        resizeCursorTrail();
    }

    const scrollCueImage = document.querySelector(".section-scroll-cue img");
    const loomSection = document.querySelector(".section3");
    const section3Toggle = document.querySelector(".section3-toggle");
    const section3ToggleLabel = document.querySelector(".section3-toggle-label");
    const section3Dropdown = document.querySelector(".section3-dropdown");
    const nextSection = document.querySelector(".section2");
    const section2Heading = document.querySelector(".section2-heading");
    const carouselSection = document.querySelector(".section2");
    const carouselHeading = document.querySelector(".carousel-heading");
    const section4Heading = document.querySelector(".section4-heading");
    const section5Heading = document.querySelector(".section5-heading");
    const faqQuestions = document.querySelectorAll(".faq-question");

    faqQuestions.forEach((question) => {
        const answer = document.getElementById(question.getAttribute("aria-controls"));

        question.addEventListener("click", () => {
            const isExpanded = question.getAttribute("aria-expanded") !== "true";
            question.setAttribute("aria-expanded", String(isExpanded));
            answer.setAttribute("aria-hidden", String(!isExpanded));
            answer.inert = !isExpanded;
            answer.classList.toggle("is-open", isExpanded);
        });
    });

    section3Toggle.addEventListener("click", () => {
        const isExpanded = section3Toggle.getAttribute("aria-expanded") !== "true";
        section3Toggle.setAttribute("aria-expanded", String(isExpanded));
        section3ToggleLabel.textContent = isExpanded ? "Read more" : "Read more";
        section3Dropdown.setAttribute("aria-hidden", String(!isExpanded));
        section3Dropdown.inert = !isExpanded;

        if (isExpanded) {
            requestAnimationFrame(() => {
                if (section3Toggle.getAttribute("aria-expanded") === "true") {
                    section3Dropdown.classList.add("is-open");
                    if (reducedMotion.matches) {
                        requestAnimationFrame(scrollToSection3DropdownBottom);
                    }
                }
            });
        } else {
            section3Dropdown.classList.remove("is-open");
        }
    });

    const alignSectionHeadings = () => {
        const carouselHeadingTop =
            carouselHeading.getBoundingClientRect().top - carouselSection.getBoundingClientRect().top;
        section2Heading.style.setProperty(
            "--section2-heading-offset",
            `${carouselHeadingTop - section2Heading.offsetTop}px`
        );
        section4Heading.style.setProperty(
            "--section4-heading-offset",
            `${carouselHeadingTop - section4Heading.offsetTop}px`
        );
        section5Heading.style.setProperty(
            "--section5-heading-offset",
            `${carouselHeadingTop - section5Heading.offsetTop}px`
        );
    };

    alignSectionHeadings();
    window.addEventListener("resize", alignSectionHeadings);

    let loomOverlayFrame = 0;
    const updateLoomOverlay = () => {
        if (loomOverlayFrame) {
            return;
        }

        loomOverlayFrame = requestAnimationFrame(() => {
            loomOverlayFrame = 0;
            const section1Progress = Math.min(
                1,
                Math.max(0, (section1.offsetHeight - section1.getBoundingClientRect().bottom) / (section1.offsetHeight / 2))
            );
            scrollCueImage.style.opacity = 1 - section1Progress;

            const sectionHeight = loomSection.offsetHeight;
            const scrolledIntoSection =
                window.innerHeight - loomSection.getBoundingClientRect().top;
            const progress =
                (scrolledIntoSection - sectionHeight / 2) / (sectionHeight / 2);
            const opacity = Math.min(1, Math.max(0, progress));
            loomSection.style.setProperty(
                "--loom-overlay-opacity",
                opacity
            );
            loomSection.style.setProperty(
                "--loom-overlay-offset",
                `${40 * (1 - opacity)}px`
            );
        });
    };

    window.addEventListener("scroll", updateLoomOverlay, {
        passive: true
    });
    window.addEventListener("resize", updateLoomOverlay);
    updateLoomOverlay();

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let targetScrollY = window.scrollY;
    let smoothScrollFrame = 0;
    let isSmoothScrolling = false;
    let smoothScrollFactor = 0.12;
    let sectionScrollFrame = 0;

    const canScrollInsideElement = (target, deltaY) => {
        let element = target instanceof Element ? target : null;

        while (element && element !== document.body && element !== document.documentElement) {
            const overflowY = window.getComputedStyle(element).overflowY;
            const isScrollable = /auto|scroll|overlay/.test(overflowY) &&
                element.scrollHeight > element.clientHeight;

            if (isScrollable) {
                const canScroll = deltaY > 0 ?
                    element.scrollTop + element.clientHeight < element.scrollHeight :
                    element.scrollTop > 0;

                if (canScroll) {
                    return true;
                }
            }

            element = element.parentElement;
        }

        return false;
    };

    const animateSmoothScroll = () => {
        const currentScrollY = window.scrollY;
        const distance = targetScrollY - currentScrollY;

        if (Math.abs(distance) < 1) {
            window.scrollTo(0, targetScrollY);
            smoothScrollFrame = 0;
            isSmoothScrolling = false;
            smoothScrollFactor = 0.12;
            return;
        }

        window.scrollTo(0, currentScrollY + distance * smoothScrollFactor);
        smoothScrollFrame = requestAnimationFrame(animateSmoothScroll);
    };

    const scrollToSection3DropdownBottom = () => {
        const dropdownBottom = section3Dropdown.getBoundingClientRect().bottom + window.scrollY;
        const maxScrollY = document.documentElement.scrollHeight - window.innerHeight;
        targetScrollY = Math.min(maxScrollY, Math.max(0, dropdownBottom - window.innerHeight + 24));

        if (smoothScrollFrame) {
            cancelAnimationFrame(smoothScrollFrame);
        }
        smoothScrollFrame = 0;
        isSmoothScrolling = false;
        if (sectionScrollFrame) {
            cancelAnimationFrame(sectionScrollFrame);
        }
        sectionScrollFrame = 0;

        if (reducedMotion.matches) {
            smoothScrollFactor = 0.12;
            window.scrollTo(0, targetScrollY);
            return;
        }

        smoothScrollFactor = 0.08;
        isSmoothScrolling = true;
        smoothScrollFrame = requestAnimationFrame(animateSmoothScroll);
    };

    section3Dropdown.addEventListener("transitionend", (event) => {
        if (
            event.target === section3Dropdown &&
            event.propertyName === "grid-template-rows" &&
            section3Toggle.getAttribute("aria-expanded") === "true"
        ) {
            scrollToSection3DropdownBottom();
        }
    });

    const scrollToSection = (section) => {
        smoothScrollFactor = 0.12;
        targetScrollY = window.scrollY + section.getBoundingClientRect().top;

        if (smoothScrollFrame) {
            cancelAnimationFrame(smoothScrollFrame);
        }
        smoothScrollFrame = 0;
        isSmoothScrolling = false;
        if (sectionScrollFrame) {
            cancelAnimationFrame(sectionScrollFrame);
            sectionScrollFrame = 0;
        }

        if (reducedMotion.matches) {
            window.scrollTo(0, targetScrollY);
            return;
        }

        const startScrollY = window.scrollY;
        const startTime = performance.now();
        const duration = 1500;
        const animateToSection = (time) => {
            const progress = Math.min((time - startTime) / duration, 1);
            const easedProgress = progress < 0.5
                ? 4 * progress ** 3
                : 1 - Math.pow(-2 * progress + 2, 3) / 2;
            window.scrollTo(
                0,
                startScrollY + (targetScrollY - startScrollY) * easedProgress
            );

            if (progress < 1) {
                sectionScrollFrame = requestAnimationFrame(animateToSection);
            } else {
                sectionScrollFrame = 0;
            }
        };

        sectionScrollFrame = requestAnimationFrame(animateToSection);
    };

    document.querySelector(".section-scroll-cue").addEventListener("click", (event) => {
        event.preventDefault();
        scrollToSection(nextSection);
    });

    document.querySelector(".section1-nav").addEventListener("click", (event) => {
        const navLink = event.target instanceof Element ?
            event.target.closest('a[href="#section2"], a[href="#glossary"], a[href="#about"], a[href="#faq"]') :
            null;

        if (!navLink) {
            return;
        }

        const targetSection = document.getElementById(navLink.hash.slice(1));
        if (!targetSection) {
            return;
        }

        event.preventDefault();
        if (window.location.hash !== navLink.hash) {
            window.history.pushState(null, "", navLink.hash);
        }
        scrollToSection(targetSection);
    });

    window.addEventListener("wheel", (event) => {
        if (
            reducedMotion.matches ||
            event.ctrlKey ||
            event.shiftKey ||
            Math.abs(event.deltaX) > Math.abs(event.deltaY)
        ) {
            return;
        }

        const deltaScale = event.deltaMode === WheelEvent.DOM_DELTA_LINE ?
            16 :
            event.deltaMode === WheelEvent.DOM_DELTA_PAGE ?
            window.innerHeight :
            1;
        const deltaY = event.deltaY * deltaScale;

        if (!deltaY || canScrollInsideElement(event.target, deltaY)) {
            return;
        }

        if (sectionScrollFrame) {
            cancelAnimationFrame(sectionScrollFrame);
            sectionScrollFrame = 0;
        }

        const currentTarget = isSmoothScrolling ? targetScrollY : window.scrollY;
        const maxScrollY = document.documentElement.scrollHeight - window.innerHeight;
        const nextTarget = Math.min(maxScrollY, Math.max(0, currentTarget + deltaY));

        if (nextTarget === currentTarget) {
            return;
        }

        event.preventDefault();
        smoothScrollFactor = 0.12;
        targetScrollY = nextTarget;

        if (!isSmoothScrolling) {
            isSmoothScrolling = true;
            smoothScrollFrame = requestAnimationFrame(animateSmoothScroll);
        }
    }, {
        passive: false
    });

    const carousel = document.querySelector(".carousel");
    const carouselCards = Array.from(carousel.querySelectorAll(".carousel-card"));
    let activeCardIndex = 0;
    let dragStart = null;
    let isDragging = false;
    let dragMoved = false;
    let pointerDownCard = null;
    let suppressNextClick = false;
    let suppressClickTimer = 0;
    let wheelGestureActive = false;
    let wheelGestureDirection = 0;
    let wheelGestureTimer = 0;
    let wheelGestureLastMagnitude = 0;
    let wheelGesturePeakMagnitude = 0;
    let wheelGestureDecelerating = false;

    const renderCarousel = () => {
        const cardWidth = carouselCards[0].offsetWidth;
        const cardStep = cardWidth + Math.max(8, cardWidth * 0.01);

        carouselCards.forEach((card, index) => {
            let offset = (index - activeCardIndex + carouselCards.length) % carouselCards.length;
            if (offset > carouselCards.length / 2) {
                offset -= carouselCards.length;
            }

            const distance = Math.abs(offset);
            card.style.setProperty("--card-offset", `${offset * cardStep}px`);
            card.style.setProperty("--card-scale", Math.max(0.52, 1 - distance * 0.35));
            card.style.setProperty("--card-opacity", Math.max(0, 0.8 - distance * 0.45));
            card.style.setProperty("--card-z", carouselCards.length - distance);
            card.setAttribute("aria-hidden", offset === 0 ? "false" : "true");
            card.setAttribute("aria-label", `${index + 1} of ${carouselCards.length}`);
        });
    };

    const moveCarousel = (direction) => {
        activeCardIndex =
            (activeCardIndex + direction + carouselCards.length) % carouselCards.length;
        renderCarousel();
    };

    const finishWheelGesture = () => {
        wheelGestureActive = false;
        wheelGestureDirection = 0;
        wheelGestureTimer = 0;
        wheelGestureLastMagnitude = 0;
        wheelGesturePeakMagnitude = 0;
        wheelGestureDecelerating = false;
    };

    const resetWheelGestureAfterIdle = () => {
        window.clearTimeout(wheelGestureTimer);
        wheelGestureTimer = window.setTimeout(() => {
            finishWheelGesture();
        }, 1500);
    };

    carouselSection.addEventListener("wheel", (event) => {
        if (event.ctrlKey || event.shiftKey) {
            return;
        }

        const isHorizontalSwipe =
            event.deltaX && Math.abs(event.deltaX) > Math.abs(event.deltaY) * 0.5;

        if (wheelGestureActive) {
            event.preventDefault();
            if (!isHorizontalSwipe) {
                return;
            }

            resetWheelGestureAfterIdle();
            const direction = Math.sign(event.deltaX);
            const magnitude = Math.abs(event.deltaX);

            if (direction !== wheelGestureDirection) {
                wheelGestureDirection = direction;
                wheelGestureLastMagnitude = magnitude;
                wheelGesturePeakMagnitude = magnitude;
                wheelGestureDecelerating = false;
                moveCarousel(wheelGestureDirection);
                return;
            }

            if (magnitude < wheelGesturePeakMagnitude * 0.65) {
                wheelGestureDecelerating = true;
            }

            const isNewSwipeImpulse =
                wheelGestureDecelerating &&
                magnitude > Math.max(
                    wheelGestureLastMagnitude * 1.5,
                    wheelGesturePeakMagnitude * 0.35,
                    8
                );

            if (isNewSwipeImpulse) {
                moveCarousel(wheelGestureDirection);
                wheelGesturePeakMagnitude = magnitude;
                wheelGestureDecelerating = false;
            } else {
                wheelGesturePeakMagnitude = Math.max(
                    wheelGesturePeakMagnitude,
                    magnitude
                );
            }
            wheelGestureLastMagnitude = magnitude;
            return;
        }

        if (!isHorizontalSwipe) {
            return;
        }

        wheelGestureActive = true;
        wheelGestureDirection = Math.sign(event.deltaX);
        wheelGestureLastMagnitude = Math.abs(event.deltaX);
        wheelGesturePeakMagnitude = wheelGestureLastMagnitude;
        wheelGestureDecelerating = false;
        resetWheelGestureAfterIdle();
        event.preventDefault();
        moveCarousel(wheelGestureDirection);
    }, { passive: false });

    carousel.addEventListener("keydown", (event) => {
        if (
            event.altKey ||
            event.ctrlKey ||
            event.metaKey ||
            (event.target instanceof Element &&
                event.target.closest("button, a, input, select, textarea, [contenteditable='true']"))
        ) {
            return;
        }

        if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
            event.preventDefault();
            moveCarousel(event.key === "ArrowRight" ? 1 : -1);
        }
    });

    carousel.addEventListener("pointerdown", (event) => {
        window.clearTimeout(suppressClickTimer);
        suppressClickTimer = 0;
        suppressNextClick = false;
        pointerDownCard = event.target.closest(".carousel-card");

        if (
            event.button !== 0 ||
            event.target.closest("video, button, a, input, select, textarea")
        ) {
            pointerDownCard = null;
            return;
        }

        dragStart = {
            x: event.clientX,
            y: event.clientY
        };
        isDragging = true;
        dragMoved = false;
        carousel.classList.add("is-dragging");
        carousel.setPointerCapture(event.pointerId);
    });
    carousel.addEventListener("pointermove", (event) => {
        if (!dragStart) {
            return;
        }

        const deltaX = event.clientX - dragStart.x;
        const deltaY = event.clientY - dragStart.y;
        if (Math.hypot(deltaX, deltaY) > 6) {
            dragMoved = true;
        }

        carousel.style.setProperty(
            "--drag-offset",
            `${deltaX}px`
        );
    });
    const finishCarouselDrag = (event, shouldAdvance) => {
        if (!dragStart) {
            return;
        }

        const deltaX = event.clientX - dragStart.x;
        const deltaY = event.clientY - dragStart.y;
        const wasDragged = dragMoved;
        dragStart = null;
        isDragging = false;
        dragMoved = false;
        carousel.classList.remove("is-dragging");
        carousel.style.setProperty("--drag-offset", "0px");

        if (wasDragged) {
            suppressNextClick = true;
            suppressClickTimer = window.setTimeout(() => {
                suppressNextClick = false;
                pointerDownCard = null;
            }, 500);
        }

        if (
            shouldAdvance &&
            Math.abs(deltaX) > 50 &&
            Math.abs(deltaX) > Math.abs(deltaY)
        ) {
            moveCarousel(deltaX < 0 ? 1 : -1);
        }
    };
    carousel.addEventListener("click", (event) => {
        if (suppressNextClick) {
            suppressNextClick = false;
            window.clearTimeout(suppressClickTimer);
            pointerDownCard = null;
            return;
        }

        if (event.target.closest("video, button, a, input, select, textarea")) {
            pointerDownCard = null;
            return;
        }

        const clickedCard =
            event.target.closest(".carousel-card") || pointerDownCard;
        pointerDownCard = null;

        const clickedIndex = carouselCards.indexOf(clickedCard);
        if (clickedIndex !== -1 && clickedIndex !== activeCardIndex) {
            activeCardIndex = clickedIndex;
            renderCarousel();
        }
    });
    carousel.addEventListener("pointerup", (event) => {
        finishCarouselDrag(event, true);
    });
    carousel.addEventListener("pointercancel", (event) => {
        finishCarouselDrag(event, false);
    });
    window.addEventListener("resize", renderCarousel);

    renderCarousel();
});
