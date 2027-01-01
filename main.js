(() => {
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [
    ...root.querySelectorAll(selector),
  ];
  const menu = $("#mobile-menu");
  const toggle = $(".menu-toggle");
  const form = $("#project-form");
  const prepared = $("#prepared");
  const output = $("textarea", prepared);
  const emailDraft = $("#email-draft");
  const mailbox = (window.ZEROFOLD?.publicEmail || "").trim();
  const hasMailbox = /^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(mailbox);
  let downloadURL = "";
  $("#year").textContent = new Date().getFullYear();

  // Native modal dialogs make the rest of the page inert and contain keyboard focus.
  $$("dialog").forEach((dialog) => {
    $(".close", dialog).addEventListener("click", () => dialog.close());
    dialog.addEventListener("keydown", (event) => {
      if (event.key !== "Tab") return;
      const focusable = $$(
        'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex="0"]',
        dialog,
      ).filter((element) => element.getClientRects().length > 0);
      const first = focusable[0];
      const last = focusable.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    });
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog || dialog === menu) return;
      const rect = dialog.getBoundingClientRect();
      if (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      )
        dialog.close();
    });
  });
  toggle.addEventListener("click", () => {
    menu.showModal();
    toggle.setAttribute("aria-expanded", "true");
  });
  menu.addEventListener("close", () => {
    toggle.setAttribute("aria-expanded", "false");
    toggle.focus({ preventScroll: true });
  });
  $$("#mobile-menu nav a").forEach((link) =>
    link.addEventListener("click", () => {
      menu.close();
      const target = $(link.hash);
      target.setAttribute("tabindex", "-1");
      requestAnimationFrame(() => target.focus({ preventScroll: true }));
    }),
  );
  matchMedia("(min-width: 761px)").addEventListener("change", (event) => {
    if (event.matches && menu.open) menu.close();
  });
  $("#open-concepts").addEventListener("click", () =>
    $("#concepts").showModal(),
  );
  $("#open-privacy").addEventListener("click", () => $("#privacy").showModal());
  const navigation = $$(".desktop-nav a");
  const activeObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navigation.forEach((link) => {
          if (link.hash === `#${entry.target.id}`)
            link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        });
      });
    },
    { rootMargin: "-15% 0px -65% 0px" },
  );
  navigation.forEach((link) => activeObserver.observe($(link.hash)));
  activeObserver.observe($("#home"));

  function edit() {
    form.hidden = false;
    prepared.hidden = true;
    $("#copy-status").textContent = "";
  }
  $$("[data-service], [data-brief]").forEach((link) =>
    link.addEventListener("click", () => {
      const service =
        link.dataset.service ||
        (link.dataset.brief?.includes("AI")
          ? "IT & automation"
          : "Custom software");
      if ($("#concepts").open) $("#concepts").close();
      edit();
      form.elements.service.value = service;
      if (link.hasAttribute("data-brief")) {
        $("#contact").scrollIntoView({
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "instant"
            : "smooth",
        });
        form.elements.name.focus({ preventScroll: true });
      }
    }),
  );
  if (hasMailbox) {
    const email = $("[data-inbox]");
    email.href = `mailto:${mailbox}`;
    email.textContent = mailbox;
    email.hidden = false;
    $("#handling").textContent =
      `Prepare your brief, then open your email app to send it to ${mailbox}. Nothing is sent automatically.`;
    $("#sharing").textContent =
      `Your brief is ready. Open your email app and send it to ${mailbox}, or copy or download it. No message has been sent yet.`;
  }
  const required = ["name", "email", "description"];
  function validate(name) {
    const field = form.elements[name];
    const value = field.value.trim();
    const message = !value
      ? {
          name: "Please enter your name.",
          email: "Please enter your email address.",
          description: "Tell us a little about your project.",
        }[name]
      : name === "email" && !field.validity.valid
        ? "Please enter a valid email address."
        : "";
    field.setAttribute("aria-invalid", String(Boolean(message)));
    $(`#${name}-error`).textContent = message;
    return !message;
  }
  required.forEach((name) => {
    form.elements[name].addEventListener("blur", () => {
      if (form.elements[name].dataset.edited === "true") validate(name);
    });
    form.elements[name].addEventListener("input", () => {
      form.elements[name].dataset.edited = "true";
      if (form.elements[name].getAttribute("aria-invalid") === "true")
        validate(name);
    });
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const invalid = required.filter((name) => !validate(name));
    if (invalid.length) {
      $("#form-status").textContent = "Please check the highlighted fields.";
      form.elements[invalid[0]].focus();
      return;
    }
    $("#form-status").textContent = "";
    const values = Object.fromEntries(new FormData(form));
    output.value = `ZEROFOLD — PROJECT BRIEF\n\nName: ${values.name.trim()}\nEmail: ${values.email.trim()}\nCompany: ${values.company.trim() || "Not specified"}\nProject type: ${values.service}\n\n${values.description.trim()}\n`;
    if (downloadURL) URL.revokeObjectURL(downloadURL);
    downloadURL = URL.createObjectURL(
      new Blob([output.value], { type: "text/plain;charset=utf-8" }),
    );
    $("#save-brief").href = downloadURL;
    if (hasMailbox) {
      emailDraft.href = `mailto:${mailbox}?subject=${encodeURIComponent("Project enquiry — " + values.name.trim())}&body=${encodeURIComponent(output.value)}`;
      emailDraft.hidden = false;
    }
    form.hidden = true;
    prepared.hidden = false;
    $("h3", prepared).focus();
  });
  $("#edit-brief").addEventListener("click", () => {
    edit();
    form.elements.name.focus();
  });
  $("#reset-brief").addEventListener("click", () => {
    form.reset();
    output.value = "";
    if (downloadURL) URL.revokeObjectURL(downloadURL);
    downloadURL = "";
    $("#save-brief").removeAttribute("href");
    emailDraft.removeAttribute("href");
    required.forEach((name) => {
      form.elements[name].removeAttribute("aria-invalid");
      delete form.elements[name].dataset.edited;
      $(`#${name}-error`).textContent = "";
    });
    edit();
    form.elements.name.focus();
  });
  $("#copy-brief").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(output.value);
      $("#copy-status").textContent = "Brief copied.";
    } catch {
      output.focus();
      output.select();
      $("#copy-status").textContent =
        "Brief selected. Use Copy on your device.";
    }
  });
  addEventListener("pagehide", () => {
    if (downloadURL) URL.revokeObjectURL(downloadURL);
  });
  $('button[type="submit"]', form).disabled = false;
})();
