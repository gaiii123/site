(() => {
  "use strict";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  if (window.ZEROFOLD?.motion === false)
    document.documentElement.dataset.motion = "off";
  const hero = document.querySelector(".hero");
  const art = document.querySelector(".sculpture-wrap");
  const process = document.querySelector("#process");
  const steps = [...document.querySelectorAll(".process-steps li")];
  const line = document.querySelector("#process-line");
  const ghost = document.querySelector("#process-ghost");
  const labels = [
    "Understand the complexity",
    "Find the essential",
    "Give the idea structure",
    "Connect the pieces",
    "Clarity, delivered",
  ];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  let frame = 0;
  function enabled() {
    return !reduced.matches && window.ZEROFOLD?.motion !== false;
  }
  function draw() {
    frame = 0;
    if (document.hidden) return;
    const motion = enabled();
    const heroRect = hero.getBoundingClientRect();
    const stepTops = steps.map((step) => step.getBoundingClientRect().top);
    const about = document.querySelector("#about").getBoundingClientRect();
    const progress = clamp(-heroRect.top / heroRect.height);
    art.style.setProperty(
      "--sculpture-y",
      motion ? `${progress * 24}px` : "0px",
    );
    const active = stepTops.reduce(
      (result, top, i) => (top < innerHeight * 0.62 ? i : result),
      0,
    );
    steps.forEach((step, i) => step.classList.toggle("active", i === active));
    document.querySelector("#process-phase").textContent = labels[active];
    document.querySelector("#process-count").textContent =
      `0${active + 1} / 05`;
    const first = stepTops[0];
    const last = stepTops[4];
    const amount = motion
      ? clamp((innerHeight * 0.62 - first) / Math.max(1, last - first))
      : 1;
    const points = [];
    for (let i = 0; i <= 150; i++) {
      const t = i / 150;
      const x = 50 + 400 * t + Math.sin(t * Math.PI * 6) * 65 * (1 - amount);
      const y = 155 + Math.sin(t * Math.PI * 5) * 100 * (1 - amount);
      points.push(`${i ? "L" : "M"}${x.toFixed(2)},${y.toFixed(2)}`);
    }
    line.setAttribute("d", points.join(""));
    ghost.setAttribute("d", points.join(""));
    const fold = document.querySelector("#process-fold");
    const assembled = clamp((amount - 0.35) / 0.65);
    fold.setAttribute("opacity", clamp((amount - 0.35) / 0.3));
    [...fold.children].forEach((panel, index) => {
      const spread = (1 - assembled) * (index - 1);
      panel.setAttribute(
        "transform",
        `translate(${spread * 90},${spread * 35}) rotate(${spread * 18},250,155)`,
      );
    });
    const lineOpacity = 1 - clamp((amount - 0.45) / 0.45);
    line.style.opacity = lineOpacity;
    ghost.style.opacity = lineOpacity;
    process.style.setProperty(
      "--process-dash",
      motion ? (1 - amount) * 0.55 : 0,
    );
    const clarity = motion
      ? clamp((innerHeight - about.top) / (innerHeight + about.height))
      : 1;
    const path = [];
    for (let i = 0; i <= 100; i++) {
      const t = i / 100;
      path.push(
        `${i ? "L" : "M"}${t * 1200},${50 + Math.sin(t * 31) * Math.sin(t * Math.PI) * 42 * (1 - clarity)}`,
      );
    }
    document.querySelector("#clarity-path").setAttribute("d", path.join(""));
  }
  function schedule() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(draw);
  }
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule);
  reduced.addEventListener("change", schedule);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else schedule();
  });
  const observer = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          if (enabled()) entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
      }),
    { threshold: 0.12 },
  );
  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
  document.querySelectorAll(".magnetic").forEach((button) => {
    button.addEventListener("pointermove", (event) => {
      if (
        !enabled() ||
        !matchMedia("(pointer: fine)").matches ||
        event.pointerType !== "mouse"
      )
        return;
      const rect = button.getBoundingClientRect();
      button.style.transform = `translate(${clamp((event.clientX - rect.left - rect.width / 2) * 0.08, -6, 6)}px,${clamp((event.clientY - rect.top - rect.height / 2) * 0.12, -4, 4)}px)`;
    });
    button.addEventListener("pointerleave", () => {
      button.style.transform = "";
    });
    button.addEventListener("blur", () => {
      button.style.transform = "";
    });
  });
  const glassButtons = [...document.querySelectorAll(".glass-button")];
  const visibleButtons = new Set();
  function updateGlassMotion() {
    glassButtons.forEach((button) => {
      button.style.animationPlayState =
        enabled() && !document.hidden && visibleButtons.has(button)
          ? "running"
          : "paused";
      if (!enabled())
        button
          .querySelectorAll(".glass-ripple")
          .forEach((ripple) => ripple.remove());
    });
  }
  const glassObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) =>
      entry.isIntersecting
        ? visibleButtons.add(entry.target)
        : visibleButtons.delete(entry.target),
    );
    updateGlassMotion();
  });
  glassButtons.forEach((button) => {
    glassObserver.observe(button);
    button.addEventListener("pointermove", (event) => {
      if (!enabled() || button.disabled || event.pointerType !== "mouse")
        return;
      const rect = button.getBoundingClientRect();
      button.style.setProperty(
        "--glow-x",
        `${((event.clientX - rect.left) / rect.width) * 100}%`,
      );
      button.style.setProperty(
        "--glow-y",
        `${((event.clientY - rect.top) / rect.height) * 100}%`,
      );
    });
    button.addEventListener("pointerleave", () => {
      button.style.removeProperty("--glow-x");
      button.style.removeProperty("--glow-y");
    });
    button.addEventListener("click", (event) => {
      if (!enabled() || button.disabled) return;
      button
        .querySelectorAll(".glass-ripple")
        .forEach((ripple) => ripple.remove());
      const rect = button.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 2;
      const ripple = document.createElement("span");
      ripple.className = "glass-ripple";
      ripple.setAttribute("aria-hidden", "true");
      const x = event.detail ? event.clientX - rect.left : rect.width / 2;
      const y = event.detail ? event.clientY - rect.top : rect.height / 2;
      Object.assign(ripple.style, {
        width: `${size}px`,
        height: `${size}px`,
        left: `${x - size / 2}px`,
        top: `${y - size / 2}px`,
      });
      button.append(ripple);
      const animation = ripple.animate(
        [
          { transform: "scale(0)", opacity: 0.8 },
          { transform: "scale(1)", opacity: 0 },
        ],
        { duration: 650, easing: "cubic-bezier(.2,.7,.3,1)" },
      );
      animation.onfinish = () => ripple.remove();
    });
  });
  reduced.addEventListener("change", updateGlassMotion);
  document.addEventListener("visibilitychange", updateGlassMotion);
  updateGlassMotion();
  draw();
})();
