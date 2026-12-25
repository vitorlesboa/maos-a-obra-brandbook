document.addEventListener("DOMContentLoaded", () => {
  /* =========================================================
     1. CINEMATIC GIFT INTRO CURTAIN
  ========================================================= */
  const curtain = document.getElementById("introCurtain");
  const introSkip = document.getElementById("introSkip");
  const replayBtn = document.getElementById("replayIntroBtn");
  let autoDismissTimer = null;

  function dismissCurtain() {
    if (!curtain) return;
    curtain.classList.add("dismissed");
    clearTimeout(autoDismissTimer);
  }

  function showCurtain() {
    if (!curtain) return;
    curtain.classList.remove("dismissed");
    window.scrollTo({ top: 0, behavior: "smooth" });
    clearTimeout(autoDismissTimer);
    autoDismissTimer = setTimeout(dismissCurtain, 2600);
  }

  if (curtain) {
    autoDismissTimer = setTimeout(dismissCurtain, 2350);
    if (introSkip) introSkip.addEventListener("click", dismissCurtain);
    curtain.addEventListener("click", (e) => {
      if (e.target === curtain) dismissCurtain();
    });
  }
  if (replayBtn) {
    replayBtn.addEventListener("click", showCurtain);
  }

  /* =========================================================
     2. SCROLL PROGRESS BAR & AMBIENT CURSOR GLOW
  ========================================================= */
  const scrollProgress = document.getElementById("scrollProgress");
  window.addEventListener("scroll", () => {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
    if (scrollProgress) scrollProgress.style.width = `${Math.min(100, Math.max(0, pct))}%`;
  }, { passive: true });

  const cursorGlow = document.getElementById("cursorGlow");
  if (cursorGlow && window.matchMedia("(pointer: fine)").matches) {
    let mx = -500, my = -500, gx = -500, gy = -500;
    document.addEventListener("mousemove", (e) => {
      mx = e.clientX;
      my = e.clientY;
      cursorGlow.style.opacity = "1";
    }, { passive: true });

    document.addEventListener("mouseleave", () => {
      cursorGlow.style.opacity = "0";
    });

    (function animateGlow() {
      gx += (mx - gx) * 0.14;
      gy += (my - gy) * 0.14;
      cursorGlow.style.left = `${gx}px`;
      cursorGlow.style.top = `${gy}px`;
      requestAnimationFrame(animateGlow);
    })();
  }

  /* =========================================================
     3. SUBTLE 3D TILT CARDS (Desktop Pointer)
  ========================================================= */
  if (window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".tilt-card").forEach((card) => {
      const maxTilt = parseFloat(card.dataset.tilt || "4");
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * maxTilt).toFixed(2)}deg) rotateY(${(x * maxTilt).toFixed(2)}deg)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  /* =========================================================
     4. TOAST & CLIPBOARD HELPER
  ========================================================= */
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2500);
  }

  async function copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      showToast(successMsg);
    }
  }

  /* =========================================================
     5. INTERACTIVE DRAGGABLE BEFORE / AFTER SLIDER
  ========================================================= */
  const compareStage = document.getElementById("compareStage");
  const beforeWrap = document.getElementById("compareBeforeWrap");
  const divider = document.getElementById("compareDivider");
  const snapBtns = document.querySelectorAll(".cmp-snap-btn");

  let cmpPos = 50;
  let dragging = false;

  function setComparePosition(pct, animate = false) {
    cmpPos = Math.max(3, Math.min(97, pct));
    const rightInset = 100 - cmpPos;
    beforeWrap.style.transition = animate ? "clip-path 0.45s cubic-bezier(0.16, 1, 0.3, 1)" : "none";
    divider.style.transition = animate ? "left 0.45s cubic-bezier(0.16, 1, 0.3, 1)" : "none";
    beforeWrap.style.clipPath = `inset(0 ${rightInset}% 0 0)`;
    divider.style.left = `${cmpPos}%`;
  }

  function updateFromClientX(clientX) {
    const rect = compareStage.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setComparePosition(pct, false);
    snapBtns.forEach((b) => b.classList.remove("active"));
  }

  if (compareStage && beforeWrap && divider) {
    compareStage.addEventListener("pointerdown", (e) => {
      dragging = true;
      compareStage.setPointerCapture(e.pointerId);
      updateFromClientX(e.clientX);
    });
    compareStage.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      updateFromClientX(e.clientX);
    });
    compareStage.addEventListener("pointerup", () => { dragging = false; });
    compareStage.addEventListener("pointercancel", () => { dragging = false; });

    compareStage.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") setComparePosition(cmpPos - 6, true);
      if (e.key === "ArrowRight") setComparePosition(cmpPos + 6, true);
    });

    snapBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        snapBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        setComparePosition(parseFloat(btn.dataset.pos), true);
      });
    });

    // Gentle auto-nudge hint the first time the slider enters viewport
    let hinted = false;
    const hintObs = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && !hinted) {
        hinted = true;
        setTimeout(() => {
          if (!dragging) setComparePosition(34, true);
          setTimeout(() => {
            if (!dragging) setComparePosition(50, true);
          }, 650);
        }, 450);
        hintObs.disconnect();
      }
    }, { threshold: 0.45 });
    hintObs.observe(compareStage);
  }

  /* =========================================================
     6. BLUEPRINT LAYER INSPECTOR
  ========================================================= */
  const bpBox = document.getElementById("blueprintBox");
  const bpBtns = document.querySelectorAll(".bp-btn");

  bpBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      bpBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      if (bpBox) bpBox.dataset.layer = btn.dataset.bp;
    });
  });

  /* =========================================================
     7. INTERACTIVE LOGO PLAYGROUND (6 MODES)
  ========================================================= */
  const VARIANTS = {
    white: {
      stageClass: "stage-white",
      src: "assets/logos/logo-cor-texto-preto.png",
      tag: "PRINCIPAL CLARA"
    },
    dark: {
      stageClass: "stage-dark",
      src: "assets/logos/logo-cor-texto-branco.png",
      tag: "PRINCIPAL ESCURA"
    },
    yellow: {
      stageClass: "stage-yellow",
      src: "assets/logos/logo-preta-1cor.png",
      tag: "ALTO IMPACTO (AMARELO)"
    },
    concrete: {
      stageClass: "stage-concrete",
      src: "assets/logos/logo-cor-texto-branco.png",
      tag: "APLICAÇÃO SOBRE CONCRETO"
    },
    "mono-white": {
      stageClass: "stage-dark",
      src: "assets/logos/logo-branca-1cor.png",
      tag: "MONOCROMÁTICA BRANCA"
    },
    "mono-yellow": {
      stageClass: "stage-dark",
      src: "assets/logos/logo-amarela-1cor.png",
      tag: "MONOCROMÁTICA AMARELA"
    }
  };

  const stage = document.getElementById("logoStage");
  const stageImg = document.getElementById("logoStageImg");
  const stageCaption = document.getElementById("logoStageCaption");
  const stageDl = document.getElementById("logoStageDl");
  const pgBtns = document.querySelectorAll(".pg-btn");

  pgBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cfg = VARIANTS[btn.dataset.variant];
      if (!cfg) return;
      pgBtns.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");

      stage.classList.remove("stage-white", "stage-dark", "stage-yellow", "stage-concrete");
      stage.classList.add(cfg.stageClass);

      stageImg.style.opacity = "0";
      stageImg.style.transform = "scale(0.97)";
      setTimeout(() => {
        stageImg.src = cfg.src;
        stageCaption.querySelector(".stage-tag").textContent = cfg.tag;
        if (stageDl) stageDl.href = cfg.src;
        stageImg.style.opacity = "1";
        stageImg.style.transform = "scale(1)";
      }, 140);
    });
  });

  /* =========================================================
     8. CLICK-TO-COPY COLOR SWATCHES & ANIMATED DOSAGE BARS
  ========================================================= */
  document.querySelectorAll(".swatch-card").forEach((card) => {
    card.addEventListener("click", () => {
      const hex = card.dataset.copy;
      copyText(hex, `✦ Cor ${hex} copiada!`);
    });
  });

  const dosageSection = document.getElementById("dosageSection");
  if (dosageSection) {
    const dosageObs = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        dosageSection.querySelectorAll(".d-seg").forEach((seg) => {
          seg.style.width = seg.dataset.width;
        });
        dosageObs.disconnect();
      }
    }, { threshold: 0.3 });
    dosageObs.observe(dosageSection);
  }

  /* =========================================================
     9. LIVE TYPOGRAPHY LAB PRESETS
  ========================================================= */
  const typeInput = document.getElementById("typeLabInput");
  const typeSub = document.getElementById("typeLabSub");
  const presetChips = document.querySelectorAll(".preset-chip");

  presetChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      presetChips.forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      if (typeInput) typeInput.value = chip.dataset.headline;
      if (typeSub) typeSub.textContent = chip.dataset.sub;
    });
  });

  /* =========================================================
     10. INSTAGRAM AVATAR SIMULATOR & COPY BIO
  ========================================================= */
  const igAvatarPreview = document.getElementById("igAvatarPreview");
  const igPills = document.querySelectorAll(".ig-pill");

  igPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      igPills.forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      igAvatarPreview.src = pill.dataset.avatar;
    });
  });

  const copyBioBtn = document.getElementById("copyBioBtn");
  const bioText = document.getElementById("bioText");
  if (copyBioBtn && bioText) {
    copyBioBtn.addEventListener("click", () => {
      copyText(bioText.textContent.trim(), "✦ Bio otimizada copiada para o Instagram!");
    });
  }

  /* =========================================================
     11. UNIFORM LOOKBOOK FILTERS
  ========================================================= */
  const ufBtns = document.querySelectorAll(".uf-btn");
  const uniformCards = document.querySelectorAll(".uniform-card");

  ufBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      ufBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const filter = btn.dataset.filter;
      uniformCards.forEach((card) => {
        const match = filter === "all" || card.dataset.cat === filter;
        card.classList.toggle("hidden-card", !match);
      });
    });
  });

  /* =========================================================
     12. LIGHTBOX WITH PREV / NEXT NAVIGATION
  ========================================================= */
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxClose = document.getElementById("lightboxClose");
  const lightboxPrev = document.getElementById("lightboxPrev");
  const lightboxNext = document.getElementById("lightboxNext");

  const triggers = Array.from(document.querySelectorAll(".lightbox-trigger"));
  let currentGroupItems = [];
  let currentIdx = 0;

  function renderLightboxItem() {
    const item = currentGroupItems[currentIdx];
    if (!item) return;
    lightboxImg.src = item.dataset.src;
    lightboxImg.alt = item.dataset.caption || "";
    lightboxCaption.textContent = item.dataset.caption || "";
    const multi = currentGroupItems.length > 1;
    lightboxPrev.classList.toggle("hidden-nav", !multi);
    lightboxNext.classList.toggle("hidden-nav", !multi);
  }

  function openLightbox(triggerEl) {
    const grp = triggerEl.dataset.group || "single";
    currentGroupItems = triggers.filter((t) => (t.dataset.group || "single") === grp);
    currentIdx = currentGroupItems.indexOf(triggerEl);
    renderLightboxItem();
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  triggers.forEach((el) => el.addEventListener("click", () => openLightbox(el)));
  lightboxClose.addEventListener("click", closeLightbox);
  lightboxPrev.addEventListener("click", () => {
    currentIdx = (currentIdx - 1 + currentGroupItems.length) % currentGroupItems.length;
    renderLightboxItem();
  });
  lightboxNext.addEventListener("click", () => {
    currentIdx = (currentIdx + 1) % currentGroupItems.length;
    renderLightboxItem();
  });
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft" && currentGroupItems.length > 1) {
      currentIdx = (currentIdx - 1 + currentGroupItems.length) % currentGroupItems.length;
      renderLightboxItem();
    }
    if (e.key === "ArrowRight" && currentGroupItems.length > 1) {
      currentIdx = (currentIdx + 1) % currentGroupItems.length;
      renderLightboxItem();
    }
  });

  /* =========================================================
     13. GOLDEN CONFETTI CELEBRATION ON FULL KIT DOWNLOAD
  ========================================================= */
  const confettiCanvas = document.getElementById("confettiCanvas");
  const dlZipBtn = document.getElementById("downloadZipBtn");

  function launchGoldenConfetti() {
    if (!confettiCanvas) return;
    const ctx = confettiCanvas.getContext("2d");
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;

    const colors = ["#F5B400", "#FFD859", "#FFFFFF", "#D49B00", "#2A2D35"];
    const particles = Array.from({ length: 110 }, () => ({
      x: confettiCanvas.width * (0.25 + Math.random() * 0.5),
      y: confettiCanvas.height * 0.65,
      vx: (Math.random() - 0.5) * 16,
      vy: -Math.random() * 16 - 7,
      w: 6 + Math.random() * 7,
      h: 4 + Math.random() * 5,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.25,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1
    }));

    let frame = 0;
    function tick() {
      ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      let alive = false;
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.42;
        p.vx *= 0.99;
        p.rot += p.vrot;
        if (frame > 55) p.alpha -= 0.02;
        if (p.alpha > 0 && p.y < confettiCanvas.height + 40) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }
      });
      frame++;
      if (alive && frame < 140) {
        requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      }
    }
    requestAnimationFrame(tick);
  }

  if (dlZipBtn) {
    dlZipBtn.addEventListener("click", () => {
      launchGoldenConfetti();
      showToast("✦ Baixando o Kit Completo da Mãos à Obra Serviços!");
    });
  }

  const printBtn = document.getElementById("printPdfBtn");
  if (printBtn) {
    printBtn.addEventListener("click", () => window.print());
  }

  /* =========================================================
     14. SCROLL REVEAL & ACTIVE NAV / RAIL HIGHLIGHT
  ========================================================= */
  const reveals = document.querySelectorAll(".reveal");
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  reveals.forEach((el) => revealObs.observe(el));

  const sections = document.querySelectorAll("section[id]");
  const navLinks = document.querySelectorAll(".topbar-nav a[data-nav]");
  const railLinks = document.querySelectorAll(".chapter-rail a[data-rail]");

  const navObs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach((a) => a.classList.toggle("active", a.dataset.nav === id));
        railLinks.forEach((a) => a.classList.toggle("active", a.dataset.rail === id));
      }
    });
  }, { rootMargin: "-38% 0px -50% 0px" });
  sections.forEach((s) => navObs.observe(s));
});
