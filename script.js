(() => {
  "use strict";

  /**
   * Static form configuration.
   * Leave `endpoint` empty ("") on GitHub Pages unless you intentionally
   * configure an approved form endpoint (see README.md).
   */
  const CONTACT_CONFIG = {
    endpoint: ""
  };

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ----------------------------------------
     Mobile navigation drawer
  ---------------------------------------- */
  const menuToggle = document.getElementById("menuToggle");
  const navMenu = document.getElementById("navMenu");

  function setMenuOpen(isOpen) {
    if (!menuToggle || !navMenu) return;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation menu" : "Open navigation menu"
    );
    navMenu.classList.toggle("is-open", isOpen);
  }

  if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", () => {
      const next = menuToggle.getAttribute("aria-expanded") !== "true";
      setMenuOpen(next);
    });

    navMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navMenu.classList.contains("is-open")) {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });

    document.addEventListener("click", (event) => {
      if (
        navMenu.classList.contains("is-open") &&
        !navMenu.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 780 && navMenu.classList.contains("is-open")) {
        setMenuOpen(false);
      }
    });
  }

  /* ----------------------------------------
     Scroll progress & active nav section
  ---------------------------------------- */
  const progressBar = document.getElementById("scrollProgress");
  const navLinks = Array.from(document.querySelectorAll('.nav-menu a[href^="#"]'));
  const trackedSections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  let scrollTicking = false;

  function updateScrollUI() {
    scrollTicking = false;
    const doc = document.documentElement;
    const maxScroll = doc.scrollHeight - doc.clientHeight;
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, doc.scrollTop / maxScroll)) : 0;

    if (progressBar) {
      progressBar.style.width = `${(ratio * 100).toFixed(2)}%`;
    }

    if (trackedSections.length > 0) {
      const offset = 130;
      let activeId = "";
      for (const section of trackedSections) {
        const rect = section.getBoundingClientRect();
        if (rect.top <= offset && rect.bottom > offset) {
          activeId = section.id;
          break;
        }
      }
      navLinks.forEach((link) => {
        const matches = link.getAttribute("href") === `#${activeId}`;
        link.classList.toggle("is-active", matches);
      });
    }
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(updateScrollUI);
      }
    },
    { passive: true }
  );
  updateScrollUI();

  /* ----------------------------------------
     Purposeful scroll reveal (respects reduced motion)
  ---------------------------------------- */
  const revealNodes = Array.from(document.querySelectorAll(".reveal"));

  function showAllReveals() {
    revealNodes.forEach((el) => el.classList.add("is-visible"));
  }

  function initReveals() {
    if (reducedMotionQuery.matches || !("IntersectionObserver" in window)) {
      document.documentElement.classList.remove("motion-ready");
      showAllReveals();
      return;
    }

    document.documentElement.classList.add("motion-ready");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );

    revealNodes.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.95) {
        el.classList.add("is-visible");
      } else {
        observer.observe(el);
      }
    });

    // Ensure elements above or inside viewport after fast jumps / hash navigation never stay hidden
    const revealPassed = () => {
      revealNodes.forEach((el) => {
        if (el.classList.contains("is-visible")) return;
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.96) {
          el.classList.add("is-visible");
          observer.unobserve(el);
        }
      });
    };
    window.addEventListener("scroll", revealPassed, { passive: true });
    window.addEventListener("hashchange", () => setTimeout(revealPassed, 120));
  }

  initReveals();

  if (typeof reducedMotionQuery.addEventListener === "function") {
    reducedMotionQuery.addEventListener("change", () => {
      if (reducedMotionQuery.matches) {
        document.documentElement.classList.remove("motion-ready");
        showAllReveals();
      }
    });
  }

  /* ----------------------------------------
     Collaboration contact form
  ---------------------------------------- */
  const contactForm = document.getElementById("contactForm");
  const nameInput = document.getElementById("contactName");
  const emailInput = document.getElementById("contactEmail");
  const topicSelect = document.getElementById("contactTopic");
  const messageInput = document.getElementById("contactMessage");
  const charCountEl = document.getElementById("charCount");
  const submitBtn = document.getElementById("submitBtn");
  const resetBtn = document.getElementById("resetBtn");
  const formStatus = document.getElementById("formStatus");
  const copiedBox = document.getElementById("copiedBox");
  const copiedPreview = document.getElementById("copiedPreview");

  const hasEndpoint = Boolean(CONTACT_CONFIG.endpoint && CONTACT_CONFIG.endpoint.trim());

  if (submitBtn) {
    submitBtn.textContent = hasEndpoint ? "Send message" : "Copy message";
  }

  function setFieldError(input, errorId, message) {
    const errorEl = document.getElementById(errorId);
    if (errorEl) {
      errorEl.textContent = message;
    }
    if (input) {
      input.setAttribute("aria-invalid", message ? "true" : "false");
    }
  }

  function showFormStatus(kind, message) {
    if (!formStatus) return;
    formStatus.hidden = false;
    formStatus.className = `form-status is-${kind}`;
    formStatus.textContent = message;
  }

  function clearFormFeedback() {
    if (formStatus) {
      formStatus.hidden = true;
      formStatus.textContent = "";
      formStatus.className = "form-status";
    }
    if (copiedBox) {
      copiedBox.hidden = true;
    }
    if (copiedPreview) {
      copiedPreview.value = "";
    }
  }

  function updateCharCount() {
    if (!messageInput || !charCountEl) return;
    const len = messageInput.value.length;
    const max = messageInput.getAttribute("maxlength") || "600";
    charCountEl.textContent = `${len} / ${max}`;
  }

  function validateEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
  }

  function validateForm() {
    const name = nameInput ? nameInput.value.trim() : "";
    const email = emailInput ? emailInput.value.trim() : "";
    const topic = topicSelect ? topicSelect.value.trim() : "";
    const message = messageInput ? messageInput.value.trim() : "";

    let firstInvalid = null;

    if (!name) {
      setFieldError(nameInput, "nameError", "Please enter your name.");
      firstInvalid = firstInvalid || nameInput;
    } else if (name.length < 2) {
      setFieldError(nameInput, "nameError", "Name must be at least 2 characters.");
      firstInvalid = firstInvalid || nameInput;
    } else {
      setFieldError(nameInput, "nameError", "");
    }

    if (!email) {
      setFieldError(emailInput, "emailError", "Please enter a reply email.");
      firstInvalid = firstInvalid || emailInput;
    } else if (!validateEmail(email)) {
      setFieldError(emailInput, "emailError", "Enter a valid email like name@example.com.");
      firstInvalid = firstInvalid || emailInput;
    } else {
      setFieldError(emailInput, "emailError", "");
    }

    if (!topic) {
      setFieldError(topicSelect, "topicError", "Please choose a topic.");
      firstInvalid = firstInvalid || topicSelect;
    } else {
      setFieldError(topicSelect, "topicError", "");
    }

    if (!message) {
      setFieldError(messageInput, "messageError", "Please write a short message.");
      firstInvalid = firstInvalid || messageInput;
    } else if (message.length < 10) {
      setFieldError(messageInput, "messageError", "Message should be at least 10 characters.");
      firstInvalid = firstInvalid || messageInput;
    } else {
      setFieldError(messageInput, "messageError", "");
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return null;
    }

    return { name, email, topic, message };
  }

  async function copyTextSafely(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Fall back to execCommand below when clipboard permission is restricted
      }
    }

    if (copiedPreview) {
      try {
        copiedBox.hidden = false;
        copiedPreview.value = text;
        copiedPreview.focus();
        copiedPreview.select();
        const ok = document.execCommand("copy");
        return Boolean(ok);
      } catch {
        return false;
      }
    }
    return false;
  }

  if (contactForm) {
    if (messageInput) {
      messageInput.addEventListener("input", () => {
        updateCharCount();
        if (messageInput.value.trim().length >= 10) {
          setFieldError(messageInput, "messageError", "");
        }
      });
      updateCharCount();
    }

    if (nameInput) {
      nameInput.addEventListener("input", () => {
        if (nameInput.value.trim().length >= 2) {
          setFieldError(nameInput, "nameError", "");
        }
      });
    }

    if (emailInput) {
      emailInput.addEventListener("input", () => {
        if (validateEmail(emailInput.value.trim())) {
          setFieldError(emailInput, "emailError", "");
        }
      });
    }

    if (topicSelect) {
      topicSelect.addEventListener("change", () => {
        if (topicSelect.value.trim()) {
          setFieldError(topicSelect, "topicError", "");
        }
      });
    }

    contactForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      clearFormFeedback();

      const payload = validateForm();
      if (!payload) {
        showFormStatus("error", "Please fix the highlighted fields before continuing.");
        return;
      }

      if (hasEndpoint) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending...";
        try {
          const response = await fetch(CONTACT_CONFIG.endpoint, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json"
            },
            body: JSON.stringify(payload)
          });

          if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
          }

          showFormStatus(
            "success",
            "Message delivered via the configured form endpoint. Thanks for reaching out!"
          );
          contactForm.reset();
          updateCharCount();
        } catch {
          showFormStatus(
            "error",
            "Could not reach the configured form endpoint. Please try again or reach out via Instagram or GitHub."
          );
        } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = "Send message";
        }
        return;
      }

      const formatted = [
        `Collaboration Note for Akash Maurya (Coder With BCA)`,
        `Name: ${payload.name}`,
        `Reply Email: ${payload.email}`,
        `Topic: ${payload.topic}`,
        ``,
        payload.message
      ].join("\n");

      if (copiedBox && copiedPreview) {
        copiedPreview.value = formatted;
        copiedBox.hidden = false;
      }

      const copied = await copyTextSafely(formatted);
      if (copied) {
        showFormStatus(
          "success",
          "Copied to clipboard! Nothing was sent automatically because this static site has no server—paste it into an Instagram DM or reach out via GitHub."
        );
      } else {
        showFormStatus(
          "warning",
          "Clipboard access wasn't available here. Copy your formatted message from the box below and send it via Instagram or GitHub."
        );
      }
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        setFieldError(nameInput, "nameError", "");
        setFieldError(emailInput, "emailError", "");
        setFieldError(topicSelect, "topicError", "");
        setFieldError(messageInput, "messageError", "");
        clearFormFeedback();
        if (charCountEl && messageInput) {
          const max = messageInput.getAttribute("maxlength") || "600";
          charCountEl.textContent = `0 / ${max}`;
        }
      });
    }
  }
})();
