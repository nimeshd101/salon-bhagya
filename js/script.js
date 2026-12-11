(() => {
  const readPreference = (key, defaultValue) => {
    try {
      const value = window.localStorage.getItem(key);
      return value === null ? defaultValue : value;
    } catch (error) {
      console.warn(`Unable to read preference "${key}".`, error);
      return defaultValue;
    }
  };

  const savePreference = (key, value) => {
    try {
      window.localStorage.setItem(key, value);
    } catch (error) {
      console.warn(`Unable to save preference "${key}".`, error);
    }
  };

  const themeToggle = document.querySelector(".theme-toggle");
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const storedTheme = readPreference("salon-bhagya-theme", "light");
  const applyTheme = (theme) => {
    const dark = theme === "dark";
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    if (themeToggle) {
      themeToggle.setAttribute(
        "aria-label",
        dark ? "Switch to light theme" : "Switch to dark theme",
      );
      themeToggle.title = dark ? "Switch to light theme" : "Switch to dark theme";
    }
    if (themeColor) themeColor.content = dark ? "#19151B" : "#FFFBFD";
  };

  applyTheme(storedTheme);
  themeToggle?.addEventListener("click", () => {
    const theme =
      document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(theme);
    savePreference("salon-bhagya-theme", theme);
  });

  const siteHeader = document.querySelector(".site-header");
  if (siteHeader) {
    const updateHeaderOnScroll = () => {
      siteHeader.classList.toggle("is-scrolled", window.scrollY > 10);
    };
    window.addEventListener("scroll", updateHeaderOnScroll, { passive: true });
    updateHeaderOnScroll();
  }

  const heroVideo = document.querySelector(".hero-video");
  if (heroVideo) {
    heroVideo.addEventListener("canplay", () => {
      heroVideo.classList.add("is-ready");
    });
    heroVideo.addEventListener("error", () => {
      heroVideo.classList.remove("is-ready");
      heroVideo.hidden = true;
    });
  }

  const showcaseVideos = [
    ...document.querySelectorAll(".work-video-card video"),
  ];
  if (
    showcaseVideos.length &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    let playbackFrame;
    const pauseShowcaseVideos = () =>
      showcaseVideos.forEach((video) => video.pause());
    const isVideoVisible = (video) => {
      const rect = video.getBoundingClientRect();
      const area = rect.width * rect.height;
      if (!area) return false;

      const visibleWidth = Math.max(
        0,
        Math.min(rect.right, window.innerWidth) - Math.max(rect.left, 0),
      );
      const visibleHeight = Math.max(
        0,
        Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0),
      );
      return (visibleWidth * visibleHeight) / area >= 0.5;
    };
    const updateShowcasePlayback = () => {
      showcaseVideos.forEach((video) => {
        if (isVideoVisible(video)) {
          if (video.paused) {
            video.play().catch((error) => {
              if (
                error.name !== "AbortError" &&
                error.name !== "NotAllowedError"
              ) {
                console.warn("Unable to autoplay showcase video.", error);
              }
            });
          }
        } else if (!video.paused) {
          video.pause();
        }
      });
    };
    const scheduleShowcasePlayback = () => {
      window.cancelAnimationFrame(playbackFrame);
      playbackFrame = window.requestAnimationFrame(updateShowcasePlayback);
    };

    window.addEventListener("scroll", scheduleShowcasePlayback, {
      passive: true,
    });
    window.addEventListener("resize", scheduleShowcasePlayback);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        window.cancelAnimationFrame(playbackFrame);
        pauseShowcaseVideos();
      } else {
        scheduleShowcasePlayback();
      }
    });
    scheduleShowcasePlayback();
  }

  const pageUp = document.querySelector(".page-up");
  if (pageUp) {
    const updatePageUp = () => {
      pageUp.classList.toggle("is-visible", window.scrollY > 400);
    };
    window.addEventListener("scroll", updatePageUp, { passive: true });
    updatePageUp();
  }

  const snowToggle = document.querySelector(".snow-toggle");
  const snowfallLayer = document.querySelector(".snowfall-layer");
  if (snowToggle && snowfallLayer) {
    const snowStatus = snowToggle.querySelector(".snow-toggle-status");
    const snowEnabled =
      readPreference("salon-bhagya-snowfall", "true") === "true";

    const applySnowfall = (enabled) => {
      snowToggle.setAttribute("aria-pressed", String(enabled));
      snowToggle.setAttribute(
        "aria-label",
        enabled ? "Turn snowfall off" : "Turn snowfall on",
      );
      if (snowStatus) snowStatus.textContent = enabled ? "On" : "Off";
      snowfallLayer.classList.toggle("is-active", enabled);
    };

    for (let i = 0; i < 28; i += 1) {
      const snowflake = document.createElement("span");
      snowflake.className = "snowflake";
      snowflake.style.setProperty("--flake-left", `${Math.random() * 100}%`);
      snowflake.style.setProperty("--flake-top", `${Math.random() * 100}vh`);
      snowflake.style.setProperty("--flake-size", `${3 + Math.random() * 4}px`);
      snowflake.style.setProperty(
        "--flake-duration",
        `${8 + Math.random() * 9}s`,
      );
      snowflake.style.setProperty("--flake-delay", `${Math.random() * -16}s`);
      snowflake.style.setProperty(
        "--flake-drift",
        `${Math.random() * 90 - 45}px`,
      );
      snowfallLayer.append(snowflake);
    }

    applySnowfall(snowEnabled);
    snowToggle.addEventListener("click", () => {
      const enabled = snowToggle.getAttribute("aria-pressed") !== "true";
      applySnowfall(enabled);
      savePreference("salon-bhagya-snowfall", String(enabled));
    });
  }

  const offerDialog = document.querySelector(".offer-dialog");
  if (offerDialog) {
    offerDialog
      .querySelector(".offer-close")
      ?.addEventListener("click", () => offerDialog.close());
    offerDialog
      .querySelector("[data-close-offer]")
      ?.addEventListener("click", () => offerDialog.close());
    document
      .querySelector(".booking-offer-trigger")
      ?.addEventListener("click", () => {
        if (!offerDialog.open) offerDialog.showModal();
      });
    offerDialog.addEventListener("click", (event) => {
      if (event.target === offerDialog) offerDialog.close();
    });
    document
      .querySelectorAll('a[href="#booking"]:not([data-close-offer])')
      .forEach((link) => {
        link.addEventListener("click", () => {
          if (offerDialog.open) return;
          offerDialog.showModal();
        });
      });
    window.setTimeout(() => {
      if (!offerDialog.open) offerDialog.showModal();
    }, 850);
  }

  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector("#primary-nav");

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      nav.classList.toggle("open", open);
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open menu");
        nav.classList.remove("open");
      });
    });
  }

  // Load each gallery tile's background photo when available
  document.querySelectorAll(".gallery-tile").forEach((tile) => {
    const src = tile.dataset.gallery;
    if (!src) return;
    const image = new Image();
    image.onload = () => {
      tile.style.backgroundImage = `url("${src}")`;
      tile.classList.add("has-image");
    };
    image.onerror = () => tile.classList.remove("has-image");
    image.src = src;
  });

  // Lightbox modal for gallery tiles
  const dialog = document.querySelector(".lightbox");
  const lightboxImage = dialog?.querySelector("img");
  const lightboxCaption = dialog?.querySelector(".lightbox-caption");

  document.querySelectorAll(".gallery-tile").forEach((tile) => {
    tile.addEventListener("click", () => {
      const src = tile.dataset.gallery;
      if (!src) return;
      const image = new Image();
      image.onload = () => {
        if (!dialog || !lightboxImage) return;
        lightboxImage.src = src;
        lightboxImage.alt =
          tile.dataset.alt || "Salon Bhagya gallery photograph";
        if (lightboxCaption) {
          lightboxCaption.textContent =
            tile.dataset.alt || "Salon Bhagya Unisex";
        }
        dialog.showModal();
      };
      image.src = src;
    });
  });

  dialog
    ?.querySelector(".lightbox-close")
    ?.addEventListener("click", () => dialog.close());
  dialog?.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog?.addEventListener("close", () => {
    if (lightboxImage) lightboxImage.src = "";
  });

  const developerProfile = document.querySelector("#developer-profile-dialog");
  if (developerProfile) {
    document
      .querySelector(".developer-credit-trigger")
      ?.addEventListener("click", () => developerProfile.showModal());
    developerProfile
      .querySelector(".developer-profile-close")
      ?.addEventListener("click", () => developerProfile.close());
    developerProfile.addEventListener("click", (event) => {
      if (event.target === developerProfile) developerProfile.close();
    });
  }

  // Pre-select service when clicking a card link
  document.querySelectorAll(".card-link[data-service]").forEach((link) => {
    link.addEventListener("click", () => {
      const select = document.querySelector("#service");
      if (select) select.value = link.dataset.service;
    });
  });

  // Messenger booking form submission
  const form = document.querySelector("#booking-form");
  const error = document.querySelector("#form-error");
  const bookingConfirmation = document.querySelector("#booking-confirmation");
  const messengerLink = document.querySelector("#open-messenger");
  const dayInput = form?.querySelector("#day");
  const formatLocalDate = (date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

  if (dayInput) dayInput.min = formatLocalDate(new Date());

  bookingConfirmation
    ?.querySelector("#booking-confirmation-close")
    ?.addEventListener("click", () => bookingConfirmation.close());
  bookingConfirmation?.addEventListener("click", (event) => {
    if (event.target === bookingConfirmation) bookingConfirmation.close();
  });
  messengerLink?.addEventListener("click", () => {
    bookingConfirmation?.close();
    form?.reset();
    if (error) error.textContent = "";
    window.location.hash = "home";
  });

  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    if (error) error.textContent = "";

    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const mobile = String(data.get("mobile") || "").trim();
    const branch = String(data.get("branch") || "").trim();
    const service = String(data.get("service") || "").trim();
    const preferredDay = String(data.get("day") || "").trim();
    const preferredTime = String(data.get("time") || "").trim();
    const message = String(data.get("message") || "")
      .trim()
      .replace(/\s+/g, " ");

    if (name.length < 2) {
      if (error)
        error.textContent = "Please enter your name (at least 2 characters).";
      form.elements.name.focus();
      return;
    }
    if (!/^07\d{8}$/.test(mobile)) {
      if (error)
        error.textContent =
          "Enter a valid 10-digit mobile number starting with 07.";
      form.elements.mobile.focus();
      return;
    }
    if (!branch) {
      if (error) error.textContent = "Please choose a branch.";
      form.elements.branch.focus();
      return;
    }
    if (!service) {
      if (error) error.textContent = "Please choose a service.";
      form.elements.service.focus();
      return;
    }
    if (!preferredDay) {
      if (error) error.textContent = "Please choose an appointment date.";
      form.elements.day.focus();
      return;
    }
    if (preferredDay < formatLocalDate(new Date())) {
      if (error) error.textContent = "Choose a date that is today or later.";
      form.elements.day.focus();
      return;
    }
    if (!preferredTime) {
      if (error) error.textContent = "Please choose an appointment time.";
      form.elements.time.focus();
      return;
    }
    if (preferredTime < "09:00" || preferredTime > "19:00") {
      if (error)
        error.textContent = "Choose a time between 9:00 AM and 7:00 PM.";
      form.elements.time.focus();
      return;
    }
    if (new Date(`${preferredDay}T${preferredTime}`) <= new Date()) {
      if (error)
        error.textContent = "Please choose an appointment time in the future.";
      form.elements.time.focus();
      return;
    }

    if (event.submitter?.value === "call") {
      window.location.href = "tel:+94777184568";
      return;
    }

    const dayDate = new Date(`${preferredDay}T00:00:00`);
    const formattedDay = dayDate.toLocaleDateString("en-GB", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    const [hours, minutes] = preferredTime.split(":").map(Number);
    const timeDate = new Date();
    timeDate.setHours(hours, minutes, 0, 0);
    const formattedTime = timeDate.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });

    const fields = [
      "Hello Salon Bhagya,",
      "",
      "I would like to enquire about an appointment.",
      "",
      `Name: ${name}`,
      `Mobile: ${mobile}`,
      `Branch: ${branch}`,
      `Service: ${service}`,
      `Preferred date: ${formattedDay}`,
      `Preferred time: ${formattedTime}`,
      ...(message ? [`Additional details: ${message}`] : []),
      "",
      "Thank you.",
    ];

    const appointmentMessage = fields.join("\r\n");
    if (messengerLink) {
      const encodedMessage = encodeURIComponent(appointmentMessage);
      messengerLink.href = `https://m.me/BhagyaSalon?text=${encodedMessage}`;
    }
    if (bookingConfirmation && !bookingConfirmation.open)
      bookingConfirmation.showModal();
  });
})();
