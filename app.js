/* ==========================================================================
   ERS Pilot School Webpage — Lightweight Interactive Controller
   Replaces the 20-slide PDF with scannable progressive disclosure
   ========================================================================== */

(function () {
  const state = {
    lang: "de", // Defaults to German to match ernaehrungsrat-stuttgart.de
    filter: "all",
    openModules: new Set([1]), // Module 1 open by default so visitors immediately see the detail pattern
    openFaqs: new Set([1]) // FAQ 1 open by default
  };

  function data() {
    return window.ERS_PAGE_CONTENT[state.lang];
  }

  function renderText() {
    const d = data();
    document.documentElement.lang = state.lang;
    document.getElementById("langSwitchBtn").textContent = d.langBtn;

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (d.ui[key] !== undefined) {
        el.textContent = d.ui[key];
      }
    });
  }

  function renderBenefits() {
    const container = document.getElementById("benefitsList");
    container.innerHTML = data()
      .benefits.map(
        (b) => `
        <article class="benefit-row">
          <h3>${b.title}</h3>
          <p>${b.text}</p>
        </article>
      `
      )
      .join("");
  }

  function renderSemesters() {
    const sem = data().semesters;
    document.getElementById("sem1List").innerHTML = sem.first.map((item) => `<li>${item}</li>`).join("");
    document.getElementById("sem2List").innerHTML = sem.second.map((item) => `<li>${item}</li>`).join("");
  }

  function getFilteredModules() {
    const all = data().modules;
    if (state.filter === "all") return all;
    return all.filter((m) => m.type === state.filter);
  }

  function updateExpandAllLabel() {
    const visible = getFilteredModules();
    const allOpen = visible.length > 0 && visible.every((m) => state.openModules.has(m.id));
    const btn = document.getElementById("toggleAllModules");
    btn.textContent = allOpen ? data().ui.btnCollapseAll : data().ui.btnExpandAll;
  }

  function renderModules() {
    const container = document.getElementById("modulesAccordion");
    const labels = data().moduleLabels;
    const modules = getFilteredModules();

    container.innerHTML = modules
      .map((m) => {
        const isOpen = state.openModules.has(m.id);
        const badgeClass = m.type === "core" ? "is-core" : "is-optional";
        const badgeText = m.type === "core" ? labels.coreBadge : labels.optBadge;

        return `
          <article class="module-item ${isOpen ? "is-open" : ""}" data-module-id="${m.id}">
            <button
              type="button"
              class="module-trigger"
              aria-expanded="${isOpen}"
              aria-controls="mod-panel-${m.id}"
            >
              <span class="module-trigger-left">
                <span class="module-num-label">${labels.modulePrefix} ${m.id}</span>
                <span class="module-name">${m.title}</span>
              </span>
              <span class="module-trigger-right">
                <span class="status-badge ${badgeClass}">${badgeText}</span>
                <span class="accordion-plus" aria-hidden="true">+</span>
              </span>
            </button>

            <div class="module-panel" id="mod-panel-${m.id}">
              <p class="module-intro">${m.intro}</p>
              <div class="module-cols">
                <div class="module-box">
                  <h4>${labels.aboutTitle}</h4>
                  <p>${m.about}</p>
                </div>
                <div class="module-box">
                  <h4>${labels.criteriaTitle}</h4>
                  <ul class="criteria-list">
                    ${m.criteria.map((c) => `<li>${c}</li>`).join("")}
                  </ul>
                </div>
              </div>
              <div class="module-tip">
                <strong>${labels.tipLabel}</strong> ${m.tip}
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    container.querySelectorAll(".module-trigger").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const card = trigger.closest(".module-item");
        const id = Number(card.getAttribute("data-module-id"));
        if (state.openModules.has(id)) {
          state.openModules.delete(id);
        } else {
          state.openModules.add(id);
        }
        renderModules();
      });
    });

    updateExpandAllLabel();
  }

  function renderInitiatives() {
    const container = document.getElementById("initiativesList");
    if (!container) return;
    const moreLbl = data().ui.moreInfoLink;

    container.innerHTML = data()
      .initiatives.map(
        (item) => `
        <article class="initiative-card">
          <div class="initiative-head">
            <h3>${item.title}</h3>
            <span class="initiative-stat">${item.stat}</span>
          </div>
          <p>${item.text}</p>
          <a href="${item.url}" target="_blank" rel="noopener noreferrer" class="initiative-link">${moreLbl}</a>
        </article>
      `
      )
      .join("");
  }

  function updateExpandFaqLabel() {
    const faqs = data().faqs;
    const allOpen = faqs.length > 0 && faqs.every((f) => state.openFaqs.has(f.id));
    const btn = document.getElementById("toggleAllFaq");
    if (btn) {
      btn.textContent = allOpen ? data().ui.btnCollapseFaq : data().ui.btnExpandFaq;
    }
  }

  function renderFaqs() {
    const container = document.getElementById("faqAccordion");
    if (!container) return;

    container.innerHTML = data()
      .faqs.map((f) => {
        const isOpen = state.openFaqs.has(f.id);
        const paragraphs = f.a.map((p) => `<p>${p}</p>`).join("");
        const uohMarkup = f.showUohLogo
          ? `<div class="faq-uoh-inline"><img src="assets/uni-hohenheim-logo.svg" alt="Universität Hohenheim Logo" /><span>${f.uohBadgeText}</span></div>`
          : "";

        return `
          <article class="faq-item ${isOpen ? "is-open" : ""}" data-faq-id="${f.id}">
            <button
              type="button"
              class="faq-trigger"
              aria-expanded="${isOpen}"
              aria-controls="faq-panel-${f.id}"
            >
              <span class="faq-question">${f.q}</span>
              <span class="accordion-plus" aria-hidden="true">+</span>
            </button>
            <div class="faq-panel" id="faq-panel-${f.id}">
              ${paragraphs}
              ${uohMarkup}
            </div>
          </article>
        `;
      })
      .join("");

    container.querySelectorAll(".faq-trigger").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const card = trigger.closest(".faq-item");
        const id = Number(card.getAttribute("data-faq-id"));
        if (state.openFaqs.has(id)) {
          state.openFaqs.delete(id);
        } else {
          state.openFaqs.add(id);
        }
        renderFaqs();
      });
    });

    updateExpandFaqLabel();
  }

  function setupScrollSpy() {
    const sections = Array.from(document.querySelectorAll(".content-block"));
    const tocLinks = Array.from(document.querySelectorAll(".toc-link"));
    const sidebar = document.querySelector("._2col_image-wrapper");
    let userScrollingSidebarUntil = 0;

    if (sidebar) {
      const pauseAutoSync = () => {
        userScrollingSidebarUntil = Date.now() + 1800;
      };
      sidebar.addEventListener("wheel", pauseAutoSync, { passive: true });
      sidebar.addEventListener("touchstart", pauseAutoSync, { passive: true });
      sidebar.addEventListener("pointerdown", pauseAutoSync, { passive: true });
    }

    function updateOnScroll() {
      // 1. Highlight the current section in the Table of Contents
      const triggerY = window.innerHeight * 0.28;
      let activeId = sections[0] ? sections[0].getAttribute("id") : null;

      for (const sec of sections) {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= triggerY) {
          activeId = sec.getAttribute("id");
        }
      }

      tocLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("data-section") === activeId);
      });

      // 2. Smoothly scroll the sticky left sidebar proportionally with the main page
      if (sidebar && window.innerWidth > 991 && Date.now() > userScrollingSidebarUntil) {
        const maxPageScroll = Math.max(
          1,
          document.documentElement.scrollHeight - window.innerHeight
        );
        const maxSidebarScroll = Math.max(0, sidebar.scrollHeight - sidebar.clientHeight);
        if (maxSidebarScroll > 0) {
          const progress = Math.min(1, Math.max(0, window.scrollY / maxPageScroll));
          sidebar.scrollTop = progress * maxSidebarScroll;
        }
      }
    }

    let rafPending = false;
    window.addEventListener(
      "scroll",
      () => {
        if (!rafPending) {
          rafPending = true;
          window.requestAnimationFrame(() => {
            updateOnScroll();
            rafPending = false;
          });
        }
      },
      { passive: true }
    );

    window.addEventListener("resize", updateOnScroll, { passive: true });
    updateOnScroll();
  }

  function bindEvents() {
    // Signature ERS orange navbar button toggles DE <-> EN live
    document.getElementById("langSwitchBtn").addEventListener("click", () => {
      state.lang = state.lang === "de" ? "en" : "de";
      renderAll();
    });

    // Mobile hamburger menu + click/tap dropdown accordions
    const mobileBtn = document.getElementById("mobileMenuBtn");
    const mainNav = document.getElementById("mainNav");
    const dropdowns = Array.from(document.querySelectorAll(".nav-dropdown"));

    function closeAllDropdowns(except) {
      dropdowns.forEach((dd) => {
        if (dd !== except) {
          dd.classList.remove("is-open");
          const btn = dd.querySelector(".nav-dropdown-toggle");
          if (btn) btn.setAttribute("aria-expanded", "false");
        }
      });
    }

    mobileBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = mainNav.classList.toggle("is-open");
      mobileBtn.setAttribute("aria-expanded", String(open));
      if (!open) closeAllDropdowns(null);
    });

    dropdowns.forEach((dd) => {
      const toggleBtn = dd.querySelector(".nav-dropdown-toggle");
      if (!toggleBtn) return;
      toggleBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const willOpen = !dd.classList.contains("is-open");
        closeAllDropdowns(dd);
        dd.classList.toggle("is-open", willOpen);
        toggleBtn.setAttribute("aria-expanded", String(willOpen));
      });
    });

    // Close mobile menu/dropdowns when clicking outside
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".navbar_component")) {
        closeAllDropdowns(null);
        mainNav.classList.remove("is-open");
        mobileBtn.setAttribute("aria-expanded", "false");
      }
    });

    // Print overview button
    document.getElementById("printPageBtn").addEventListener("click", () => {
      window.print();
    });

    // Module filter buttons
    document.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.filter = btn.getAttribute("data-filter");
        document.querySelectorAll(".filter-btn").forEach((b) => {
          b.classList.toggle("active", b === btn);
        });
        renderModules();
      });
    });

    // Expand / Collapse all visible modules
    document.getElementById("toggleAllModules").addEventListener("click", () => {
      const visible = getFilteredModules();
      const allOpen = visible.every((m) => state.openModules.has(m.id));
      visible.forEach((m) => {
        if (allOpen) {
          state.openModules.delete(m.id);
        } else {
          state.openModules.add(m.id);
        }
      });
      renderModules();
    });

    // Expand / Collapse all FAQs
    const toggleFaqBtn = document.getElementById("toggleAllFaq");
    if (toggleFaqBtn) {
      toggleFaqBtn.addEventListener("click", () => {
        const faqs = data().faqs;
        const allOpen = faqs.every((f) => state.openFaqs.has(f.id));
        faqs.forEach((f) => {
          if (allOpen) {
            state.openFaqs.delete(f.id);
          } else {
            state.openFaqs.add(f.id);
          }
        });
        renderFaqs();
      });
    }
  }

  function renderAll() {
    renderText();
    renderBenefits();
    renderSemesters();
    renderModules();
    renderInitiatives();
    renderFaqs();
  }

  document.addEventListener("DOMContentLoaded", () => {
    bindEvents();
    renderAll();
    setupScrollSpy();
  });
})();
