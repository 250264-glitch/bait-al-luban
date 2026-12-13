/* =========================================================
   Bait Al Luban – main.js (shared by all pages)
   Each feature uses getElementById() to find an element and
   changes the page when the user clicks or submits something.
   ========================================================= */

/* Mobile menu */

const menuButton = document.getElementById("nav-toggle");
const menu = document.getElementById("site-nav");

if (menuButton && menu) {
    menuButton.addEventListener("click", function() {
        const isOpen = menu.classList.toggle("is-open");
        menuButton.setAttribute("aria-expanded", String(isOpen));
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

/* فلترة الأطباق حسب الزر المختار */
const filterGroup = document.getElementById("menu-filters");
const menuGrid = document.getElementById("menu-grid");
const menuCount = document.getElementById("menu-count");

// تحديث عدد الأطباق الظاهرة
function updateMenuCount() {
  if (!menuGrid || !menuCount) {
    return;
  }

  const shown = menuGrid.querySelectorAll(".dish-card:not(.is-hidden)").length;

  if (document.documentElement.lang === "ar") {
    menuCount.textContent = "عدد الأطباق المعروضة: " + shown;
  } else {
    menuCount.textContent = "Showing " + shown + " dishes";
  }
}

if (filterGroup && menuGrid) {
  filterGroup.addEventListener("click", function (event) {
    const button = event.target.closest(".filter-btn");

    if (!button) {
      return;
    }

    const category = button.dataset.filter;

    // تمييز الزر المختار
    filterGroup.querySelectorAll(".filter-btn").forEach(function (btn) {
      btn.classList.toggle("is-active", btn === button);
    });

    // إظهار الأطباق المناسبة
    menuGrid.querySelectorAll(".dish-card").forEach(function (card) {
      if (category === "all" || card.dataset.category === category) {
        card.classList.remove("is-hidden");
      } else {
        card.classList.add("is-hidden");
      }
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
