/* =========================================================
   Bait Al Luban – main.js (shared by all pages)
   Each feature uses getElementById() to find an element and
   changes the page when the user clicks or submits something.
   ========================================================= */

/* ---------- 1. Mobile navigation toggle ---------- */
const navToggle = document.getElementById("nav-toggle");
const siteNav = document.getElementById("site-nav");

if (navToggle && siteNav) {
  navToggle.addEventListener("click", function () {
    const isOpen = siteNav.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });
}

/* ---------- 2. Arabic / English language switch ----------
   Elements with a data-ar attribute hold their Arabic text.
   The English text is saved in data-en the first time. */
const langButton = document.getElementById("lang-toggle");

function setLanguage(lang) {
  const html = document.documentElement;
  html.lang = lang;
  html.dir = lang === "ar" ? "rtl" : "ltr";

  document.querySelectorAll("[data-ar]").forEach(function (el) {
    if (el.dataset.en === undefined) {
      el.dataset.en = el.textContent;
    }
    el.textContent = lang === "ar" ? el.dataset.ar : el.dataset.en;
  });

  document.querySelectorAll("[data-ar-placeholder]").forEach(function (el) {
    if (el.dataset.enPlaceholder === undefined) {
      el.dataset.enPlaceholder = el.placeholder;
    }
    el.placeholder = lang === "ar" ? el.dataset.arPlaceholder : el.dataset.enPlaceholder;
  });

  // The button always offers the other language
  if (langButton) {
    langButton.textContent = lang === "ar" ? "English" : "عربي";
    langButton.lang = lang === "ar" ? "en" : "ar";
  }

  // Remember the choice so the next page opens in the same language
  try {
    localStorage.setItem("bal-lang", lang);
  } catch (error) {
    // Storage can be blocked; the switch still works on this page
  }

  updateMenuCount();
}

if (langButton) {
  langButton.addEventListener("click", function () {
    const next = document.documentElement.lang === "ar" ? "en" : "ar";
    setLanguage(next);
  });
}

/* ---------- 3. Menu category filter (menu.html) ---------- */
const filterGroup = document.getElementById("menu-filters");
const menuGrid = document.getElementById("menu-grid");
const menuCount = document.getElementById("menu-count");

function updateMenuCount() {
  if (!menuGrid || !menuCount) {
    return;
  }
  const shown = menuGrid.querySelectorAll(".dish-card:not(.is-hidden)").length;
  menuCount.textContent = document.documentElement.lang === "ar"
    ? "عدد الأطباق المعروضة: " + shown
    : "Showing " + shown + (shown === 1 ? " dish" : " dishes");
}

if (filterGroup && menuGrid) {
  filterGroup.addEventListener("click", function (event) {
    const button = event.target.closest(".filter-btn");
    if (!button) {
      return;
    }
    const category = button.dataset.filter;

    // Highlight the chosen button
    filterGroup.querySelectorAll(".filter-btn").forEach(function (btn) {
      const active = btn === button;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    // Show only the cards in that category
    menuGrid.querySelectorAll(".dish-card").forEach(function (card) {
      const match = category === "all" || card.dataset.category === category;
      card.classList.toggle("is-hidden", !match);
    });

    updateMenuCount();
  });
}

/* ---------- 4. Reservation form (reservations.html) ----------
   The browser checks the HTML5 rules first (required, type,
   min, max, pattern). The submit event only runs when every
   field is valid; then the confirmation replaces the form. */
const bookingForm = document.getElementById("booking-form");
const confirmation = document.getElementById("confirmation");
const confirmSummary = document.getElementById("confirm-summary");
const dateInput = document.getElementById("date");

// Do not allow dates in the past
if (dateInput) {
  const today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  dateInput.min = today.toISOString().slice(0, 10);
}

if (bookingForm && confirmation && confirmSummary) {
  bookingForm.addEventListener("submit", function (event) {
    event.preventDefault(); // demo site: nothing is sent to a server

    const name = document.getElementById("name").value.trim();
    const date = document.getElementById("date").value;
    const time = document.getElementById("time").value;
    const guests = document.getElementById("guests").value;

    confirmSummary.textContent = document.documentElement.lang === "ar"
      ? "شكراً " + name + ". طلب حجز لـ " + guests + " ضيوف بتاريخ " + date + " الساعة " + time + "."
      : "Thank you, " + name + ". Table for " + guests + " on " + date + " at " + time + ".";

    bookingForm.hidden = true;
    confirmation.hidden = false;
    confirmation.focus();
  });
}

/* ---------- 5. Footer year ---------- */
const yearSpan = document.getElementById("year");
if (yearSpan) {
  yearSpan.textContent = new Date().getFullYear();
}

/* ---------- Start-up: reopen the language the visitor chose ---------- */
let savedLang = "en";
try {
  savedLang = localStorage.getItem("bal-lang") || "en";
} catch (error) {
  savedLang = "en";
}
if (savedLang === "ar") {
  setLanguage("ar");
}
