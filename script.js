/* ==============================
   DIVINE DEVS - SHARED SCRIPT
   Used by every page. Each part checks that its
   elements exist, so it is safe on all pages.
================================ */

// Tells the CSS that JavaScript is working (scroll animations depend on it)
document.documentElement.classList.add("js");

document.addEventListener("DOMContentLoaded", () => {
  initNavigation();     // all pages
  initScrollReveal();   // services, contact
  initBackToTop();      // contact
  initPortfolioFilter();// portfolio
  initContactForm();    // contact
});


/* ---------- NAVIGATION (all pages) ---------- */

function initNavigation() {
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  const header = document.querySelector(".header");

  if (!menuToggle || !navLinks) return;

  const menuIcon = menuToggle.querySelector("i");

  // Open and close the mobile menu
  function setMenuOpen(isOpen) {
    navLinks.classList.toggle("show", isOpen);

    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation menu" : "Open navigation menu"
    );

    if (menuIcon) {
      menuIcon.classList.toggle("fa-bars", !isOpen);
      menuIcon.classList.toggle("fa-xmark", isOpen);
    }
  }

  // Mobile menu toggle button
  menuToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.contains("show");
    setMenuOpen(!isOpen);
  });

  // Close menu after clicking a navigation link
  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      setMenuOpen(false);

      navLinks.querySelectorAll("a").forEach((item) => {
        item.classList.remove("active");
      });

      link.classList.add("active");
    });
  });

  // Close menu when clicking outside the navbar
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".navbar")) {
      setMenuOpen(false);
    }
  });

  // Close menu using Escape key
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setMenuOpen(false);
      menuToggle.focus();
    }
  });

  // Close mobile menu when switching to desktop screen
  window.addEventListener("resize", () => {
    if (window.innerWidth > 850) {
      setMenuOpen(false);
    }
  });

  // Sticky navbar scroll effect
  function updateHeaderOnScroll() {
    if (header) {
      header.classList.toggle("scrolled", window.scrollY > 50);
    }
  }

  updateHeaderOnScroll();

  window.addEventListener("scroll", updateHeaderOnScroll, {
    passive: true
  });
}


/* ---------- SCROLL REVEAL ---------- */

function initScrollReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!items.length) return;

  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("in"));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  items.forEach((el, i) => {
    el.style.transitionDelay = (i % 4) * 90 + "ms";
    observer.observe(el);
  });
}


/* ---------- BACK TO TOP BUTTON ---------- */

function initBackToTop() {
  const toTop = document.getElementById("toTop");
  if (!toTop) return;

  window.addEventListener("scroll", () => {
    toTop.classList.toggle("show", window.scrollY > 400);
  }, { passive: true });

  toTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}


/* ---------- PORTFOLIO FILTER ---------- */

function initPortfolioFilter() {
  const buttons = document.querySelectorAll(".filter-btn");
  const cards = document.querySelectorAll(".project-card[data-category]");
  const emptyMessage = document.getElementById("noResults");
  if (!buttons.length) return;

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      let visibleCount = 0;

      // Show or hide each card based on its data-category
      cards.forEach((card) => {
        const match = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("hide", !match);

        if (match) {
          visibleCount++;

          // Restart the fade-in animation
          card.style.animation = "none";
          card.offsetHeight; // force reflow
          card.style.animation = "";
        }
      });

      // Highlight the clicked button
      buttons.forEach((btn) => btn.classList.remove("active"));
      button.classList.add("active");

      // Show message if nothing matches
      if (emptyMessage) {
        emptyMessage.classList.toggle("show", visibleCount === 0);
      }
    });
  });
}


/* ---------- CONTACT FORM ---------- */

function initContactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;

  // Earliest allowed start date is today
  const dateInput = document.getElementById("startDate");
  if (dateInput) {
    const d = new Date();
    dateInput.min =
      d.getFullYear() + "-" +
      String(d.getMonth() + 1).padStart(2, "0") + "-" +
      String(d.getDate()).padStart(2, "0");
  }

  const btn = document.getElementById("submitBtn");
  const btnText = btn.querySelector(".btn-text");
  const errorBox = document.getElementById("formError");
  const success = document.getElementById("formSuccess");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }

    errorBox.hidden = true;
    btn.disabled = true;
    btn.classList.add("sending");
    btnText.textContent = "Sending...";

    fetch(form.action, {
      method: "POST",
      body: new FormData(form),
      headers: { Accept: "application/json" }
    })
      .then((response) => {
        if (!response.ok) { throw new Error("Request failed"); }
        form.reset();
        form.hidden = true;
        success.hidden = false;
        success.scrollIntoView({ behavior: "smooth", block: "center" });
        if (typeof gtag === "function") { gtag("event", "contact_form_submit"); }
      })
      .catch(() => {
        errorBox.hidden = false;
      })
      .then(() => {
        btn.disabled = false;
        btn.classList.remove("sending");
        btnText.textContent = "Send Message";
      });
  });
}