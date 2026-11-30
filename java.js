document.addEventListener("DOMContentLoaded", function () {
  const toggle = document.getElementById("nav-toggle");
  const nav = document.getElementById("nav-links");
  const header = document.querySelector(".site-header");
  if (!toggle || !nav) return;

  // initialize aria
  toggle.setAttribute("aria-expanded", "false");

  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    if (header) header.classList.toggle("nav-open", isOpen);
    toggle.setAttribute("aria-expanded", String(isOpen));
    // add class for CSS animation (hamburger -> X) and update label
    toggle.classList.toggle("open", isOpen);
    toggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation" : "Open navigation",
    );
  });

  // Close nav when a link is clicked (mobile)
  nav.addEventListener("click", (e) => {
    if (e.target.tagName === "A") {
      nav.classList.remove("open");
      if (header) header.classList.remove("nav-open");
      toggle.setAttribute("aria-expanded", "false");
    }
  });

  // Theme toggle logic
  const themeToggle = document.getElementById("theme-toggle");
  const root = document.documentElement;

  function applyTheme(theme) {
    if (theme === "dark") root.classList.add("dark");
    else root.classList.remove("dark");
    if (themeToggle) {
      themeToggle.textContent = root.classList.contains("dark") ? "☀️" : "🌙";
      themeToggle.setAttribute(
        "aria-pressed",
        String(root.classList.contains("dark")),
      );
    }
  }

  // initialize theme from localStorage or system preference
  const stored = localStorage.getItem("theme");
  if (stored) {
    applyTheme(stored);
  } else if (
    window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  ) {
    applyTheme("dark");
  } else {
    applyTheme("light");
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const isDark = root.classList.toggle("dark");
      applyTheme(isDark ? "dark" : "light");
      localStorage.setItem("theme", isDark ? "dark" : "light");
    });
  }
});

/* =========================================
   DIGITAL PUBLICATION PDF VIEWER
   ========================================= */

const publicationFrame = document.getElementById("publication-frame");

if (publicationFrame) {
  const publications = {
    final: {
      file: "PDF/publication-final.pdf",
      title: "Final publication design",
      pages: 3,
    },
    wireframes: {
      file: "PDF/publication-wireframes.pdf",
      title: "Original publication wireframes",
      pages: 3,
    },
  };

  let activePublication = "final";
  let currentPage = 1;

  const pageLabel = document.getElementById("publication-page-label");

  const prevButton = document.getElementById("publication-prev");

  const nextButton = document.getElementById("publication-next");

  const tabs = document.querySelectorAll(".publication-tab");

  function updatePublication() {
    const publication = publications[activePublication];

    publicationFrame.src = `${publication.file}#page=${currentPage}&toolbar=0`;

    publicationFrame.title = publication.title;

    pageLabel.textContent = `Page ${currentPage} of ${publication.pages}`;

    prevButton.disabled = currentPage === 1;

    nextButton.disabled = currentPage === publication.pages;

    tabs.forEach((tab) => {
      const isActive = tab.dataset.pdf === activePublication;

      tab.classList.toggle("active", isActive);

      tab.setAttribute("aria-pressed", String(isActive));
    });
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      activePublication = tab.dataset.pdf;
      currentPage = 1;
      updatePublication();
    });
  });

  prevButton.addEventListener("click", () => {
    if (currentPage > 1) {
      currentPage--;
      updatePublication();
    }
  });

  nextButton.addEventListener("click", () => {
    if (currentPage < publications[activePublication].pages) {
      currentPage++;
      updatePublication();
    }
  });

  updatePublication();
}

/* =========================================
   HUSKY UNITED IMAGE CAROUSEL
   ========================================= */

const huCarousel = document.getElementById("hu-carousel");

if (huCarousel) {
  const huSlides = [
    {
      src: "HU-Photos/husky-login.png",
      title: "Sign In",
      alt: "Husky United sign-in page with account and guest browsing options",
    },
    {
      src: "HU-Photos/husky-home.png",
      title: "Home Dashboard",
      alt: "Husky United home dashboard displaying upcoming events, friend requests, and messages",
    },
    {
      src: "HU-Photos/husky-events.png",
      title: "Campus Events",
      alt: "Campus events page with category filters and event information cards",
    },
    {
      src: "HU-Photos/husky-journal.png",
      title: "Personal Journal",
      alt: "Journal page with an entry form, privacy settings, and mood tracker",
    },
    {
      src: "HU-Photos/husky-chats.png",
      title: "Public and Private Chats",
      alt: "Chat interface featuring interest-based public channels and private conversations",
    },
    {
      src: "HU-Photos/husky-profile.png",
      title: "Student Profile",
      alt: "Guest preview of student profiles, interests, connections, and personal activity",
    },
    {
      src: "HU-Photos/husky-map.png",
      title: "Interactive Campus Map",
      alt: "Interactive UConn campus map displaying event locations and an event list",
    },
  ];

  const huImage = document.getElementById("hu-carousel-image");
  const huCaption = document.getElementById("hu-caption");
  const huPrev = document.getElementById("hu-prev");
  const huNext = document.getElementById("hu-next");
  const huDots = document.getElementById("hu-dots");
  const huAutoplay = document.getElementById("hu-autoplay");

  let huCurrentSlide = 0;
  let huTimer = null;

  const huReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  let huIsPlaying = !huReducedMotion.matches;
  let huIsHovering = false;

  /* Preload screenshots */

  huSlides.forEach((slide) => {
    const image = new Image();
    image.src = slide.src;
  });

  /* Create navigation dots */

  huSlides.forEach((slide, index) => {
    const dot = document.createElement("button");

    dot.type = "button";
    dot.className = "hu-dot";

    dot.setAttribute(
      "aria-label",
      `Show screenshot ${index + 1}: ${slide.title}`
    );

    dot.addEventListener("click", () => {
      huPause();
      huShowSlide(index);
    });

    huDots.appendChild(dot);
  });

  /* Update current screenshot */

  function huShowSlide(index) {
    huCurrentSlide =
      (index + huSlides.length) % huSlides.length;

    const slide = huSlides[huCurrentSlide];

    huImage.classList.remove("hu-carousel-image-enter");

    huImage.src = slide.src;
    huImage.alt = slide.alt;

    // Restart fade animation
    void huImage.offsetWidth;

    huImage.classList.add("hu-carousel-image-enter");

    huCaption.textContent =
      `${slide.title} — ${huCurrentSlide + 1} of ${huSlides.length}`;

    huDots.querySelectorAll(".hu-dot").forEach((dot, i) => {
      const isActive = i === huCurrentSlide;

      dot.classList.toggle("active", isActive);

      dot.setAttribute("aria-pressed", String(isActive));
    });
  }

  /* Stop automatic rotation */

  function huStopTimer() {
    clearInterval(huTimer);
    huTimer = null;
  }

  /* Start automatic rotation */

  function huStartTimer() {
    huStopTimer();

    if (!huIsPlaying || huIsHovering || document.hidden) {
      return;
    }

    huTimer = setInterval(() => {
      huShowSlide(huCurrentSlide + 1);
    }, 5000);
  }

  /* Update pause/play button */

  function huUpdateAutoplay() {
    huAutoplay.textContent = huIsPlaying ? "Pause" : "Play";

    huCaption.setAttribute(
      "aria-live",
      huIsPlaying ? "off" : "polite"
    );
  }

  /* Pause carousel */

  function huPause() {
    huIsPlaying = false;
    huStopTimer();
    huUpdateAutoplay();
  }

  /* Previous screenshot */

  huPrev.addEventListener("click", () => {
    huPause();
    huShowSlide(huCurrentSlide - 1);
  });

  /* Next screenshot */

  huNext.addEventListener("click", () => {
    huPause();
    huShowSlide(huCurrentSlide + 1);
  });

  /* Pause/play button */

  huAutoplay.addEventListener("click", () => {
    huIsPlaying = !huIsPlaying;

    huUpdateAutoplay();
    huStartTimer();
  });

  /* Temporarily pause when hovering */

  huCarousel.addEventListener("mouseenter", () => {
    huIsHovering = true;
    huStopTimer();
  });

  huCarousel.addEventListener("mouseleave", () => {
    huIsHovering = false;
    huStartTimer();
  });

  /* Pause when navigating with a keyboard */

  huCarousel.addEventListener("focusin", huPause);

  /* Keyboard arrow navigation */

  huCarousel.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      huPause();
      huShowSlide(huCurrentSlide - 1);
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      huPause();
      huShowSlide(huCurrentSlide + 1);
    }
  });

  /* Pause when browser tab is inactive */

  document.addEventListener("visibilitychange", () => {
    huStartTimer();
  });

  /* Respect changes to reduced motion preferences */

  huReducedMotion.addEventListener("change", (event) => {
    if (event.matches) {
      huPause();
    }
  });

  /* Initialize carousel */

  huShowSlide(0);
  huUpdateAutoplay();
  huStartTimer();
}
