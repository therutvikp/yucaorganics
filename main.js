/* =========================================================
   Yuca Organics — interactions
   Vanilla JS, no dependencies. Progressive and accessible.
   ========================================================= */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Mobile nav ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".nav");
  if (toggle && nav) {
    var closeNav = function () {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      document.body.style.removeProperty("overflow");
    };
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.style.overflow = open ? "hidden" : "";
    });
    nav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", closeNav);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        closeNav();
        toggle.focus();
      }
    });
  }

  /* ---------- Header gains shadow on scroll ---------- */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      if (window.scrollY > 8) header.classList.add("is-scrolled");
      else header.classList.remove("is-scrolled");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Scroll reveals with stagger ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var io = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var sibs = el.parentElement
          ? Array.prototype.slice.call(el.parentElement.querySelectorAll(":scope > .reveal"))
          : [el];
        var idx = sibs.indexOf(el);
        var delay = Math.min(idx, 8) * 55;
        setTimeout(function () { el.classList.add("is-visible"); }, delay);
        obs.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Count-up stats ---------- */
  var counters = Array.prototype.slice.call(document.querySelectorAll("[data-count]"));
  var runCount = function (el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var suffix = el.getAttribute("data-suffix") || "";
    var decimals = (target % 1 !== 0) ? 1 : 0;
    if (reduceMotion) {
      el.textContent = target.toFixed(decimals) + suffix;
      return;
    }
    var start = null;
    var dur = 1400;
    var step = function (ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(decimals) + suffix;
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = target.toFixed(decimals) + suffix;
    };
    requestAnimationFrame(step);
  };
  if (counters.length) {
    if (!("IntersectionObserver" in window)) {
      counters.forEach(runCount);
    } else {
      var co = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            runCount(entry.target);
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.6 });
      counters.forEach(function (el) { co.observe(el); });
    }
  }

  /* ---------- "Add to list" pantry buttons ---------- */
  document.querySelectorAll(".add-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var added = btn.classList.toggle("is-added");
      var name = btn.getAttribute("data-name") || "item";
      if (added) {
        btn.dataset.label = btn.textContent;
        btn.textContent = "On your list ✓";
        btn.setAttribute("aria-label", name + " added to your list");
      } else {
        btn.textContent = btn.dataset.label || "Add to list";
        btn.setAttribute("aria-label", "Add " + name + " to your list");
      }
    });
  });

  /* ---------- Newsletter signup validation ---------- */
  var signup = document.querySelector("[data-signup]");
  if (signup) {
    var emailField = signup.querySelector("input[type='email']");
    var emailWrap = signup.querySelector(".field-line");
    var msg = signup.querySelector(".field-msg");
    signup.addEventListener("submit", function (e) {
      e.preventDefault();
      var val = (emailField.value || "").trim();
      var re = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      if (val === "") {
        emailWrap.classList.add("has-error");
        msg.classList.remove("is-ok");
        msg.textContent = "Please add an email so we can write back.";
        emailField.focus();
        return;
      }
      if (!re.test(val)) {
        emailWrap.classList.add("has-error");
        msg.classList.remove("is-ok");
        msg.textContent = "That email looks off. Check the spelling.";
        emailField.focus();
        return;
      }
      emailWrap.classList.remove("has-error");
      msg.classList.add("is-ok");
      msg.textContent = "You are on the list. Look for a note soon.";
      signup.reset();
    });
    emailField.addEventListener("input", function () {
      if (emailWrap.classList.contains("has-error")) {
        emailWrap.classList.remove("has-error");
        msg.textContent = "";
      }
    });
  }

  /* ---------- Contact form validation ---------- */
  var form = document.querySelector("[data-contact]");
  if (form) {
    var status = form.querySelector(".form__status");
    var setError = function (field, text) {
      var wrap = field.closest(".field");
      wrap.classList.add("has-error");
      var m = wrap.querySelector(".field__msg");
      if (m) m.textContent = text;
      field.setAttribute("aria-invalid", "true");
    };
    var clearError = function (field) {
      var wrap = field.closest(".field");
      wrap.classList.remove("has-error");
      var m = wrap.querySelector(".field__msg");
      if (m) m.textContent = "";
      field.removeAttribute("aria-invalid");
    };

    form.querySelectorAll("input, select, textarea").forEach(function (f) {
      f.addEventListener("input", function () { clearError(f); });
      f.addEventListener("change", function () { clearError(f); });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true;
      var first = null;
      var name = form.querySelector("#name");
      var email = form.querySelector("#email");
      var subject = form.querySelector("#subject");
      var message = form.querySelector("#message");
      var re = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

      if (!name.value.trim()) { setError(name, "Tell us who you are."); ok = false; first = first || name; }
      if (!email.value.trim()) {
        setError(email, "We need an email to reply.");
        ok = false; first = first || email;
      } else if (!re.test(email.value.trim())) {
        setError(email, "That email looks off. Check the spelling.");
        ok = false; first = first || email;
      }
      if (!subject.value) { setError(subject, "Pick a subject so we route it right."); ok = false; first = first || subject; }
      if (message.value.trim().length < 12) {
        setError(message, "A few more words helps us help you.");
        ok = false; first = first || message;
      }

      if (!ok) {
        if (status) status.hidden = true;
        if (first) first.focus();
        return;
      }

      if (status) {
        status.hidden = false;
        status.textContent = "Thank you, " + name.value.trim().split(" ")[0] +
          ". Your note reached the Tampa pantry. We reply within two working days.";
      }
      form.reset();
    });
  }

  /* ---------- Footer year ---------- */
  var yr = document.querySelector("[data-year]");
  if (yr) yr.textContent = new Date().getFullYear();
})();
