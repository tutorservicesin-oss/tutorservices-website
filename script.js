document.addEventListener("DOMContentLoaded", () => {
  const themeToggle = document.querySelector(".theme-toggle");
  const backToTop = document.querySelector(".back-to-top");
  const demoButtons = document.querySelectorAll("[data-demo-open]");
  const inquiry = document.querySelector(".floating-inquiry");
  const chat = document.querySelector(".live-chat");
  const exitPopup = document.querySelector(".exit-popup");
  const exitClose = document.querySelector(".exit-close");

  ["pointerdown", "keydown"].forEach((eventName) => {
    window.addEventListener(eventName, ensureTutorservicesAnalytics, { once: true, passive: true });
  });

  document.addEventListener("click", trackLeadActionClick);

  document.querySelectorAll(".navbar-toggler[data-bs-target]").forEach((button) => {
    const target = document.querySelector(button.dataset.bsTarget);
    button.setAttribute("aria-expanded", "false");
    button.addEventListener("click", () => {
      const isOpen = target?.classList.toggle("show") || false;
      button.setAttribute("aria-expanded", String(isOpen));
    });
  });

  document.querySelectorAll(".accordion-button[data-bs-target]").forEach((button) => {
    const panel = document.querySelector(button.dataset.bsTarget);
    button.addEventListener("click", () => {
      const accordion = button.closest(".accordion");
      const willOpen = !panel?.classList.contains("show");

      accordion?.querySelectorAll(".accordion-collapse.show").forEach((openPanel) => {
        openPanel.classList.remove("show");
        const openButton = accordion.querySelector(`[data-bs-target="#${openPanel.id}"]`);
        openButton?.classList.add("collapsed");
        openButton?.setAttribute("aria-expanded", "false");
      });

      panel?.classList.toggle("show", willOpen);
      button.classList.toggle("collapsed", !willOpen);
      button.setAttribute("aria-expanded", String(willOpen));
    });
  });

  document.querySelectorAll(".carousel").forEach((carousel) => {
    const slides = [...carousel.querySelectorAll(".carousel-item")];
    if (slides.length < 2) return;
    let activeIndex = Math.max(0, slides.findIndex((slide) => slide.classList.contains("active")));
    const showSlide = (nextIndex) => {
      slides[activeIndex].classList.remove("active");
      activeIndex = (nextIndex + slides.length) % slides.length;
      slides[activeIndex].classList.add("active");
    };
    carousel.querySelector(".carousel-control-prev")?.addEventListener("click", () => showSlide(activeIndex - 1));
    carousel.querySelector(".carousel-control-next")?.addEventListener("click", () => showSlide(activeIndex + 1));
  });

  const openModal = (modal) => {
    if (!modal) return;
    modal.style.display = "block";
    modal.classList.add("show");
    modal.setAttribute("aria-modal", "true");
    modal.removeAttribute("aria-hidden");
    document.body.classList.add("modal-open");
  };

  const closeModal = (modal) => {
    if (!modal) return;
    modal.classList.remove("show");
    modal.style.display = "none";
    modal.setAttribute("aria-hidden", "true");
    modal.removeAttribute("aria-modal");
    document.body.classList.remove("modal-open");
  };

  if (localStorage.getItem("tutorservices-theme") === "dark") {
    document.body.classList.add("dark-mode");
  }

  themeToggle?.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    localStorage.setItem("tutorservices-theme", document.body.classList.contains("dark-mode") ? "dark" : "light");
  });

  if (backToTop) {
    let scrollUpdateQueued = false;
    window.addEventListener("scroll", () => {
      if (scrollUpdateQueued) return;
      scrollUpdateQueued = true;
      requestAnimationFrame(() => {
        backToTop.classList.toggle("show", window.scrollY > 500);
        scrollUpdateQueued = false;
      });
    }, { passive: true });
  }

  backToTop?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  demoButtons.forEach((button) => {
    button.addEventListener("click", () => {
      openModal(document.getElementById("demoModal"));
    });
  });

  document.querySelectorAll('[data-bs-dismiss="modal"]').forEach((button) => {
    button.addEventListener("click", () => closeModal(button.closest(".modal")));
  });

  document.querySelectorAll(".modal").forEach((modal) => {
    modal.addEventListener("click", (event) => {
      if (event.target === modal) closeModal(modal);
    });
  });

  inquiry?.querySelector(".inquiry-tab")?.addEventListener("click", () => {
    inquiry.classList.toggle("open");
  });

  chat?.querySelector(".chat-toggle")?.addEventListener("click", () => {
    chat.classList.toggle("open");
  });

  let exitShown = sessionStorage.getItem("tutorservices-exit") === "shown";
  document.addEventListener("mouseleave", (event) => {
    if (!exitShown && event.clientY <= 0 && exitPopup) {
      exitPopup.classList.add("show");
      sessionStorage.setItem("tutorservices-exit", "shown");
      exitShown = true;
    }
  });
  exitClose?.addEventListener("click", () => exitPopup?.classList.remove("show"));
  exitPopup?.addEventListener("click", (event) => {
    if (event.target === exitPopup) exitPopup.classList.remove("show");
  });

  document.querySelectorAll(".needs-validation").forEach((form) => {
    const leadFormKind = getLeadFormKind(form);
    if (leadFormKind) {
      form.addEventListener("focusin", () => {
        if (form.dataset.analyticsStarted === "true") return;
        form.dataset.analyticsStarted = "true";
        trackConversionEvent(`${leadFormKind}_started`, {
          form_type: getFormType(form)
        });
      });
    }

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (form.dataset.submissionState === "sending" || form.dataset.submissionState === "sent") {
        showToast(form.dataset.submissionState === "sent" ? "This enquiry has already been sent." : "Your enquiry is being sent.");
        return;
      }
      form.classList.add("was-validated");
      if (form.checkValidity()) {
        const submitButton = form.querySelector('[type="submit"]');
        const originalButtonText = submitButton?.textContent;
        const inquiryPackage = createInquiryPackage(form);

        form.dataset.submissionState = "sending";

        if (submitButton) {
          submitButton.disabled = true;
          submitButton.textContent = "Sending...";
        }

        try {
          await sendInquiryAutomatically(inquiryPackage);
          form.dataset.submissionState = "sent";
          if (leadFormKind) {
            trackConversionEvent(`${leadFormKind}_submitted`, {
              form_type: getFormType(form)
            });
          }
          showInquiryResultPanel(inquiryPackage, true);
          maybeOpenSmsComposer(inquiryPackage);
          form.reset();
          form.classList.remove("was-validated");
          showToast("Enquiry sent. SMS draft opens on mobile.");
        } catch (error) {
          form.dataset.submissionState = "idle";
          showInquiryResultPanel(inquiryPackage, false);
          maybeOpenSmsComposer(inquiryPackage);
          showToast("Automatic sending failed. Please tap the green WhatsApp button to send it.");
        } finally {
          if (submitButton) {
            const wasSent = form.dataset.submissionState === "sent";
            submitButton.disabled = wasSent;
            submitButton.textContent = wasSent ? "Enquiry Sent" : originalButtonText;
          }
        }
      }
    });
  });

  const courseSearch = document.getElementById("courseSearch");
  const filterButtons = document.querySelectorAll(".filter-btn");
  const courseItems = document.querySelectorAll(".course-item");

  const filterCourses = () => {
    const activeFilter = document.querySelector(".filter-btn.active")?.dataset.filter || "all";
    const query = (courseSearch?.value || "").trim().toLowerCase();
    courseItems.forEach((item) => {
      const matchesFilter = activeFilter === "all" || item.dataset.category === activeFilter;
      const matchesSearch = !query || (item.dataset.name || "").includes(query);
      item.classList.toggle("is-hidden", !(matchesFilter && matchesSearch));
    });
  };

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      filterButtons.forEach((btn) => btn.classList.remove("active"));
      button.classList.add("active");
      filterCourses();
    });
  });
  courseSearch?.addEventListener("input", filterCourses);

  const blogSearch = document.getElementById("blogSearch");
  blogSearch?.addEventListener("input", () => {
    const query = blogSearch.value.trim().toLowerCase();
    document.querySelectorAll(".blog-item").forEach((item) => {
      item.classList.toggle("is-hidden", query && !(item.dataset.title || "").includes(query));
    });
  });
});

const TUTORSERVICES_GA4_ID = "G-KNFJRWMJHZ";

function ensureTutorservicesAnalytics() {
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function gtag() {
    window.dataLayer.push(arguments);
  };

  if (window.tutorservicesAnalyticsLoaded) return;
  if (typeof window.loadTutorservicesAnalytics === "function") {
    window.loadTutorservicesAnalytics();
    return;
  }

  window.tutorservicesAnalyticsLoaded = true;
  const tag = document.createElement("script");
  tag.async = true;
  tag.src = `https://www.googletagmanager.com/gtag/js?id=${TUTORSERVICES_GA4_ID}`;
  document.head.appendChild(tag);
  window.gtag("js", new Date());
  window.gtag("config", TUTORSERVICES_GA4_ID);
}

function trackConversionEvent(eventName, parameters = {}) {
  ensureTutorservicesAnalytics();
  window.gtag("event", eventName, {
    page_path: window.location.pathname,
    transport_type: "beacon",
    ...parameters
  });
}

function getFormType(form) {
  return (form.dataset.inquiryType || "website_enquiry")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function getLeadFormKind(form) {
  const inquiryType = (form.dataset.inquiryType || "").toLowerCase();
  if (inquiryType.includes("contact page")) return "contact_form";
  if (/homepage|floating|free demo|student registration/.test(inquiryType)) return "tutor_request";
  return "";
}

function trackLeadActionClick(event) {
  const link = event.target.closest("a, button");
  if (!link) return;

  const href = link.getAttribute("href") || "";
  const label = (link.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
  const commonParameters = {
    cta_location: link.closest("header") ? "header" : link.closest("footer") ? "footer" : link.closest(".modal") ? "modal" : "page"
  };

  if (/wa\.me\//i.test(href)) {
    trackConversionEvent("whatsapp_clicked", commonParameters);
  } else if (href.toLowerCase().startsWith("tel:")) {
    trackConversionEvent("phone_clicked", commonParameters);
  } else if (href.toLowerCase().startsWith("mailto:")) {
    trackConversionEvent("email_clicked", commonParameters);
  }

  if (link.matches("[data-demo-open]") || /book (free )?demo|request demo/.test(label)) {
    trackConversionEvent("book_free_demo_clicked", commonParameters);
  }
}

function showToast(message) {
  const toast = document.createElement("div");
  toast.textContent = message;
  toast.style.cssText = "position:fixed;left:50%;bottom:1.4rem;transform:translateX(-50%);z-index:2200;background:#0B2447;color:#fff;padding:.9rem 1.2rem;border-radius:8px;box-shadow:0 18px 40px rgba(0,0,0,.22);font-weight:700;max-width:calc(100% - 2rem);text-align:center;";
  document.body.appendChild(toast);
  window.setTimeout(() => toast.remove(), 3200);
}

function createInquiryPackage(form) {
  const notificationEmail = "tutorservices.in@gmail.com";
  const notificationPhone = "+917011090796";
  const inquiryType = form.dataset.inquiryType || "tutorservices Inquiry";
  const details = collectInquiryDetails(form, inquiryType);
  const subject = `${inquiryType} - ${details.primaryName || "New Lead"}`;
  const body = formatInquiryMessage(details);
  const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(notificationEmail)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const smsUrl = createSmsUrl(notificationPhone, body);

  return { notificationEmail, notificationPhone, gmailUrl, smsUrl, subject, body, details };
}

function createSmsUrl(phone, message) {
  const separator = /iPad|iPhone|iPod/i.test(navigator.userAgent) ? "&" : "?";
  return `sms:${phone}${separator}body=${encodeURIComponent(message)}`;
}

function maybeOpenSmsComposer(inquiryPackage) {
  if (!/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)) return;

  window.setTimeout(() => {
    window.location.href = inquiryPackage.smsUrl;
  }, 900);
}

async function sendInquiryAutomatically(inquiryPackage) {
  const endpoint = "https://formsubmit.co/ajax/tutorservices.in@gmail.com";
  const payload = {
    _subject: inquiryPackage.subject,
    _template: "table",
    _captcha: "false",
    inquiry_type: inquiryPackage.details.inquiryType,
    submitted_at: inquiryPackage.details.submittedAt,
    page: inquiryPackage.details.page,
    page_url: inquiryPackage.details.url,
    full_message: inquiryPackage.body
  };

  inquiryPackage.details.fields.forEach((field) => {
    payload[toSafeFieldName(field.label)] = field.value;
  });

  const response = await tsFetchWithTimeout(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Accept": "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error("Automatic enquiry email failed.");
  }

  const result = await response.json().catch(() => ({}));
  // FormSubmit answers 200 with success "false" when the inbox is not activated or the send was refused
  if (result && String(result.success) === "false") {
    throw new Error(result.message || "Automatic enquiry email failed.");
  }
  return result;
}

/* fetch that gives up after 20 seconds, so a slow form service never leaves the button stuck on "Sending..." */
function tsFetchWithTimeout(url, options, ms) {
  if (typeof AbortController !== "function") return fetch(url, options);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms || 20000);
  return fetch(url, Object.assign({}, options, { signal: controller.signal })).finally(() => clearTimeout(timer));
}

function showInquiryResultPanel(inquiryPackage, wasSent) {
  document.querySelector(".inquiry-draft-popup")?.remove();

  const title = wasSent ? "Enquiry sent" : "Use Gmail backup";
  const description = wasSent
    ? `Your enquiry has been emailed to tutorservices. On mobile, an SMS draft to ${inquiryPackage.notificationPhone} will also open with the same details. Tap Send in your SMS app.`
    : `Automatic email could not complete. Open Gmail or SMS below; the message is already written with all form details for ${inquiryPackage.notificationPhone}.`;

  const popup = document.createElement("div");
  popup.className = "inquiry-draft-popup show";
  popup.dataset.sent = wasSent ? "true" : "false";
  popup.innerHTML = `
    <div class="inquiry-draft-card" role="dialog" aria-modal="true" aria-labelledby="inquiryDraftTitle">
      <button class="inquiry-draft-close" type="button" aria-label="Close inquiry draft popup">&times;</button>
      <h2 id="inquiryDraftTitle">${title}</h2>
      <p>${description}</p>
      <div class="inquiry-draft-actions">
        <a class="btn btn-brand" href="${escapeHtml(inquiryPackage.gmailUrl)}" target="_blank" rel="noopener">Open Gmail Backup</a>
        <a class="btn btn-outline-brand" href="${escapeHtml(inquiryPackage.smsUrl)}">Open SMS Draft</a>
      </div>
      <textarea class="form-control mt-3" rows="7" readonly>${escapeHtml(inquiryPackage.body)}</textarea>
    </div>
  `;

  document.body.appendChild(popup);

  const closePopup = () => popup.remove();
  popup.querySelector(".inquiry-draft-close").addEventListener("click", closePopup);
  popup.addEventListener("click", (event) => {
    if (event.target === popup) closePopup();
  });
}

function toSafeFieldName(label) {
  return label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "") || "detail";
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function collectInquiryDetails(form, inquiryType) {
  const fields = [];
  const controls = form.querySelectorAll("input, select, textarea");

  controls.forEach((control) => {
    if (["submit", "button", "reset"].includes(control.type)) return;

    const label = getControlLabel(control);
    let value = "";

    if (control.type === "file") {
      value = control.files?.length ? [...control.files].map((file) => file.name).join(", ") : "";
    } else if (control.tagName === "SELECT") {
      value = control.selectedOptions?.[0]?.textContent?.trim() || control.value.trim();
    } else {
      value = control.value.trim();
    }

    if (label && value) {
      fields.push({ label, value });
    }
  });

  return {
    inquiryType,
    primaryName: fields.find((field) => /name/i.test(field.label))?.value,
    fields,
    page: document.title,
    url: window.location.href,
    submittedAt: new Date().toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short"
    })
  };
}

function getControlLabel(control) {
  if (control.dataset.label) return control.dataset.label;
  if (control.id) {
    const explicitLabel = document.querySelector(`label[for="${control.id}"]`);
    if (explicitLabel) return explicitLabel.textContent.trim();
  }
  const wrapperLabel = control.closest("div")?.querySelector("label");
  if (wrapperLabel) return wrapperLabel.textContent.trim();
  if (control.placeholder) return control.placeholder.trim();
  if (control.name) {
    return control.name
      .replace(/[_-]/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  }
  return "Detail";
}

function formatInquiryMessage(details) {
  const lines = [
    "New tutorservices Inquiry",
    "",
    `Inquiry Type: ${details.inquiryType}`,
    `Submitted At: ${details.submittedAt}`,
    `Page: ${details.page}`,
    `URL: ${details.url}`,
    "",
    "Lead Details:"
  ];

  details.fields.forEach((field) => {
    lines.push(`${field.label}: ${field.value}`);
  });

  lines.push("", "Note: If a resume was selected, this static website can include the file name only. Ask the tutor to email the resume as an attachment.");

  return lines.join("\n");
};
/* ---- Form helpers: accept +91 / spaces / leading 0 in phone numbers, explain what is missing, wire the newsletter box ---- */
(function () {
  if (window.__tsForms) return; window.__tsForms = true;
  function cleanPhone(v) {
    var d = String(v || "").replace(/\D/g, "");
    // +91 / 91 / 091 / 0091 country prefix, then an optional leading 0
    if (d.length > 10) d = d.replace(/^0{0,2}91(?=\d{10,11}$)/, "");
    if (d.length === 11 && d.charAt(0) === "0") d = d.slice(1);
    return d;
  }
  function isPhone(el) { return /^(phone|mobile)$/.test(el.name) || el.type === "tel" || el.getAttribute("pattern") === "[0-9]{10}"; }
  function label(el) {
    var id = el.id && document.querySelector('label[for="' + el.id + '"]');
    var t = (id && id.textContent) || el.getAttribute("aria-label") || el.placeholder || el.name || "this field";
    return t.replace(/\s+/g, " ").trim();
  }
  function hint(el) {
    if (isPhone(el)) return "Enter a 10-digit mobile number";
    if (el.type === "email") return "Enter a valid email address";
    return el.tagName === "SELECT" ? "Please choose an option" : "Please fill this in";
  }
  function note(el, msg) {
    var n = el.parentElement && el.parentElement.querySelector(".ts-field-error");
    if (!msg) { if (n) n.remove(); el.removeAttribute("aria-invalid"); return; }
    if (!n) { n = document.createElement("div"); n.className = "ts-field-error"; n.setAttribute("role", "alert"); el.insertAdjacentElement("afterend", n); }
    n.textContent = msg; el.setAttribute("aria-invalid", "true");
  }
  var st = document.createElement("style");
  st.textContent = ".ts-field-error{color:#ff6b6b;font-size:.82rem;font-weight:600;margin:.3rem 0 .2rem;text-align:left}" +
    "form [aria-invalid=true]{border-color:#ff6b6b!important;box-shadow:0 0 0 3px rgba(255,107,107,.18)!important}";
  (document.head || document.documentElement).appendChild(st);

  // runs before each form's own submit handler (capture phase on document)
  document.addEventListener("submit", function (e) {
    var form = e.target;
    if (!form || !form.classList || !form.classList.contains("needs-validation")) return;
    Array.prototype.forEach.call(form.querySelectorAll('input[name="phone"], input[name="mobile"], input[type="tel"], input[pattern="[0-9]{10}"]'), function (p) {
      if (p.value) p.value = cleanPhone(p.value);
    });
    var bad = Array.prototype.filter.call(form.elements, function (el) { return el.willValidate && !el.checkValidity(); });
    Array.prototype.forEach.call(form.elements, function (el) { if (el.willValidate) note(el, null); });
    if (bad.length) {
      bad.forEach(function (el) { note(el, hint(el)); });
      bad[0].focus({ preventScroll: true });
      bad[0].scrollIntoView({ block: "center", behavior: "smooth" });
    }
  }, true);
  document.addEventListener("input", function (e) {
    var el = e.target;
    if (el && el.getAttribute && el.getAttribute("aria-invalid") === "true") {
      if (isPhone(el)) { if (cleanPhone(el.value).length === 10) note(el, null); }
      else if (el.checkValidity()) note(el, null);
    }
  }, true);

  // newsletter signup box (footer): send to the same inbox
  document.addEventListener("submit", function (e) {
    var form = e.target;
    if (!form || !form.classList || !form.classList.contains("newsletter-form")) return;
    e.preventDefault();
    var input = form.querySelector('input[type="email"]');
    var btn = form.querySelector('[type="submit"]');
    if (!input || !input.value || !input.checkValidity()) { if (input) { note(input, "Enter a valid email address"); input.focus(); } return; }
    note(input, null);
    if (btn) btn.disabled = true;
    window.tsSendWeb3({ subject: "Newsletter signup - " + input.value, email: input.value, page_url: location.href }).catch(function () { return tsFetchWithTimeout("https://formsubmit.co/ajax/tutorservices.in@gmail.com", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({ _subject: "Newsletter signup - " + input.value, _template: "table", _captcha: "false", email: input.value, page_url: location.href })
    }).then(function (r) { if (!r.ok) throw new Error("failed"); return r.json(); }).then(function (j) { if (j && String(j.success) === "false") throw new Error("failed"); return j; }); }).then(function () {
      form.innerHTML = '<p class="ts-news-ok" role="status" style="margin:0;font-weight:600">Thank you! You are subscribed.</p>';
    }).catch(function () {
      if (btn) btn.disabled = false;
      note(input, "Could not subscribe right now. Please WhatsApp us on +91 70110 90796.");
    });
  }, true);
})();;
/* ---- If automatic email fails, offer a one-tap WhatsApp message with the same details ---- */
(function () {
  if (window.__tsWa) return; window.__tsWa = true;
  function enhance(popup) {
    if (!popup || popup.querySelector(".ts-wa-send")) return;
    var gmail = popup.querySelector('a[href*="mail.google.com"]');
    if (!gmail) return;
    // the success panel also contains an "Open Gmail Backup" button, so read the flag, not the text
    var failed = popup.dataset.sent ? popup.dataset.sent !== "true" : /could not/i.test(popup.textContent);
    var body = "";
    try { body = new URL(gmail.href).searchParams.get("body") || ""; } catch (e) {}
    var a = document.createElement("a");
    a.className = "ts-wa-send";
    a.href = "https://wa.me/917011090796?text=" + encodeURIComponent(body);
    a.target = "_blank"; a.rel = "noopener";
    a.textContent = failed ? "Send on WhatsApp (recommended)" : "Also send on WhatsApp";
    a.style.cssText = "display:block;margin:.9rem 0 .6rem;padding:.9rem 1rem;border-radius:999px;background:#22C55E;color:#fff;font-weight:700;text-align:center;text-decoration:none;font-size:1rem";
    var anchor = gmail.parentElement && gmail.parentElement !== popup ? gmail.parentElement : gmail;
    anchor.parentNode.insertBefore(a, anchor);
    if (failed) {
      var p = document.createElement("p");
      p.style.cssText = "margin:.4rem 0 0;font-weight:600";
      p.textContent = "Our email form is busy. Tap the green button to send your details to us on WhatsApp instead. It takes 2 seconds.";
      a.parentNode.insertBefore(p, a);
    }
  }
  new MutationObserver(function (muts) {
    muts.forEach(function (m) {
      Array.prototype.forEach.call(m.addedNodes, function (n) {
        if (n.nodeType === 1 && n.classList.contains("inquiry-draft-popup")) enhance(n);
      });
    });
  }).observe(document.documentElement, { childList: true, subtree: true });
})();;
/* ---- Enquiry delivery: Web3Forms first, FormSubmit as backup (WhatsApp button appears if both fail) ---- */
(function () {
  if (window.__tsWeb3) return; window.__tsWeb3 = true;
  var KEY = "43a6d1c7-e4a6-4639-8786-302dfb8e59d3";
  window.tsSendWeb3 = function (data) {
    var payload = { access_key: KEY, from_name: "TutorServices Website" };
    for (var k in data) if (Object.prototype.hasOwnProperty.call(data, k)) payload[k] = data[k];
    return tsFetchWithTimeout("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(payload)
    }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) {
      if (!r.ok || j.success === false) throw new Error((j && j.message) || "Web3Forms failed");
      return j;
    }); });
  };
  var original = window.sendInquiryAutomatically;
  if (typeof original !== "function") return;
  window.sendInquiryAutomatically = function (pkg) {
    var data = {
      subject: pkg.subject,
      inquiry_type: pkg.details.inquiryType,
      submitted_at: pkg.details.submittedAt,
      page: pkg.details.page,
      page_url: pkg.details.url
    };
    (pkg.details.fields || []).forEach(function (f) {
      var key = f.label, n = 2;
      while (Object.prototype.hasOwnProperty.call(data, key)) key = f.label + " (" + n++ + ")";
      data[key] = f.value;
      if (!data.replyto && /e-?mail/i.test(f.label) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value)) data.replyto = f.value;
    });
    data.full_message = pkg.body;
    return window.tsSendWeb3(data).catch(function () { return original(pkg); });
  };
})();
