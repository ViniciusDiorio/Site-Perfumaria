/**
 * CM Consultoria — Interações leves e configuração de canais
 * Para ativar WhatsApp e Instagram reais, basta preencher os campos abaixo.
 */
const CM_CONFIG = {
  // Exemplo: "5511999999999" (código do país + DDD + número, somente dígitos)
  whatsappNumber: "",
  whatsappMessage:
    "Olá! Vim pelo site da CM Consultoria e gostaria de conversar sobre desenvolvimento cosmético e perfumaria.",
  // Exemplo: "cmconsultoriacosmeticos" (sem @)
  instagramHandle: "",
};

document.documentElement.classList.add("js-ready");

document.addEventListener("DOMContentLoaded", () => {
  initYear();
  initChannels();
  initHeaderScroll();
  initMobileMenu();
  initOlfactoryTabs();
  initPyramidControls();
  initProductOrderLinks();
  initCopyEmail();
  initReveal();
  initActiveNav();
});

function initYear() {
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

function initChannels() {
  const waLink = document.getElementById("whatsapp-contact-link");
  const waFab = document.getElementById("whatsapp-fab");
  const waLabel = document.getElementById("whatsapp-status-label");

  if (CM_CONFIG.whatsappNumber) {
    const cleanNumber = CM_CONFIG.whatsappNumber.replace(/\D/g, "");
    const url = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(CM_CONFIG.whatsappMessage)}`;
    if (waLink) {
      waLink.href = url;
      waLink.target = "_blank";
    }
    if (waFab) {
      waFab.href = url;
      waFab.target = "_blank";
    }
    if (waLabel) {
      waLabel.textContent = "Conversar agora";
    }
  } else {
    const handlePending = (event) => {
      event.preventDefault();
      showToast("Nosso WhatsApp será disponibilizado em breve. Por enquanto, fale conosco pelos e-mails abaixo.");
      const contactEl = document.getElementById("contato");
      if (contactEl) {
        contactEl.scrollIntoView({ behavior: "smooth" });
      }
    };
    waLink?.addEventListener("click", handlePending);
    waFab?.addEventListener("click", handlePending);
  }

  const igLink = document.getElementById("instagram-contact-link");
  const igLabel = document.getElementById("instagram-status-label");

  if (CM_CONFIG.instagramHandle) {
    const handle = CM_CONFIG.instagramHandle.replace(/^@/, "");
    if (igLink) {
      igLink.href = `https://instagram.com/${handle}`;
      igLink.target = "_blank";
    }
    if (igLabel) {
      igLabel.textContent = `@${handle}`;
    }
  } else {
    igLink?.addEventListener("click", (event) => {
      event.preventDefault();
      showToast("Nosso perfil no Instagram será divulgado em breve.");
    });
  }
}

function initHeaderScroll() {
  const header = document.getElementById("topo");
  const progressBar = document.getElementById("scroll-progress");
  if (!header && !progressBar) return;

  let ticking = false;
  const update = () => {
    const scrollY = window.scrollY;
    if (header) {
      header.classList.toggle("is-scrolled", scrollY > 24);
    }
    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
    }
    ticking = false;
  };

  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };

  update();
  window.addEventListener("scroll", onScroll, { passive: true });
}

function initMobileMenu() {
  const toggleBtn = document.getElementById("menu-toggle");
  const drawer = document.getElementById("mobile-drawer");
  if (!toggleBtn || !drawer) return;

  const closeTriggers = drawer.querySelectorAll("[data-close-menu]");

  const openMenu = () => {
    drawer.hidden = false;
    requestAnimationFrame(() => {
      drawer.classList.add("is-open");
    });
    toggleBtn.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
    const firstLink = drawer.querySelector(".mobile-nav-link");
    firstLink?.focus();
  };

  const closeMenu = () => {
    drawer.classList.remove("is-open");
    toggleBtn.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    window.setTimeout(() => {
      if (!drawer.classList.contains("is-open")) {
        drawer.hidden = true;
      }
    }, 320);
    toggleBtn.focus();
  };

  toggleBtn.addEventListener("click", () => {
    const isOpen = toggleBtn.getAttribute("aria-expanded") === "true";
    if (isOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  closeTriggers.forEach((el) => {
    el.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !drawer.hidden) {
      closeMenu();
    }
  });
}

function initOlfactoryTabs() {
  const tabs = document.querySelectorAll(".tab-btn");
  const cards = document.querySelectorAll(".creation-spread");
  if (!tabs.length || !cards.length) return;

  let replayTimers = [];

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const filter = tab.dataset.filter;

      replayTimers.forEach((id) => window.clearTimeout(id));
      replayTimers = [];

      tabs.forEach((btn) => {
        const isCurrent = btn === tab;
        btn.classList.toggle("is-active", isCurrent);
        btn.setAttribute("aria-selected", String(isCurrent));
      });

      const visibleCards = [];
      cards.forEach((card) => {
        const match = filter === "todos" || card.dataset.category === filter;
        card.hidden = !match;
        if (match) {
          card.classList.add("is-resetting");
          card.classList.remove("is-visible", "is-entering");
          visibleCards.push(card);
        }
      });

      if (!visibleCards.length) return;

      // Força reflow para reiniciar o estado inicial da animação antes de disparar novamente
      void visibleCards[0].offsetWidth;

      visibleCards.forEach((card, index) => {
        card.classList.remove("is-resetting");
        const timerId = window.setTimeout(() => {
          card.classList.add("is-visible");
        }, 30 + index * 160);
        replayTimers.push(timerId);
      });
    });
  });
}

function initPyramidControls() {
  const pyramids = document.querySelectorAll("[data-pyramid]");
  pyramids.forEach((pyramid) => {
    const buttons = pyramid.querySelectorAll(".pyramid-btn");
    const panels = pyramid.querySelectorAll("[data-stage-panel]");

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const stage = btn.dataset.stage;

        buttons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", String(active));
        });

        panels.forEach((panel) => {
          panel.hidden = panel.getAttribute("data-stage-panel") !== stage;
        });
      });
    });
  });
}

function initProductOrderLinks() {
  const orderLinks = document.querySelectorAll("[data-product]");
  const commercialEmail = document.getElementById("commercial-email-link");
  const waLink = document.getElementById("whatsapp-contact-link");
  if (!orderLinks.length) return;

  const baseEmail = "adriana.diorio@cmconsultoriacosmeticos.com.br";

  orderLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const product = link.getAttribute("data-product");
      if (!product) return;

      if (commercialEmail) {
        const subject = encodeURIComponent(`Encomenda CM Artesanais - Body Splash ${product}`);
        const body = encodeURIComponent(
          `Olá! Gostaria de encomendar o Body Splash ${product} (160ml) da linha CM Artesanais.`
        );
        commercialEmail.href = `mailto:${baseEmail}?subject=${subject}&body=${body}`;
      }

      if (waLink && CM_CONFIG.whatsappNumber) {
        const cleanNumber = CM_CONFIG.whatsappNumber.replace(/\D/g, "");
        const message = `Olá! Gostaria de encomendar o Body Splash ${product} (160ml) da linha CM Artesanais.`;
        waLink.href = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
      }

      showToast(`Body Splash ${product} selecionado. Envie seu pedido pelos canais abaixo.`);
    });
  });
}

function initCopyEmail() {
  const buttons = document.querySelectorAll("[data-copy-email]");
  buttons.forEach((button) => {
    button.addEventListener("click", async () => {
      const email = button.getAttribute("data-copy-email");
      if (!email) return;

      const originalText = button.textContent;
      try {
        await navigator.clipboard.writeText(email);
        button.textContent = "Copiado!";
        showToast(`E-mail copiado: ${email}`);
      } catch {
        showToast(`Copie o e-mail: ${email}`);
      }

      window.setTimeout(() => {
        button.textContent = originalText;
      }, 2200);
    });
  });
}

function initReveal() {
  const elements = Array.from(
    document.querySelectorAll("[data-reveal], [data-reveal-stagger], [data-reveal-media]")
  );
  if (!elements.length) return;

  if (!("IntersectionObserver" in window)) {
    elements.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.16, rootMargin: "0px 0px -12% 0px" }
  );

  elements.forEach((el) => {
    if (el.getBoundingClientRect().top <= window.innerHeight * 0.85) {
      el.classList.add("is-visible");
    } else {
      observer.observe(el);
    }
  });
}

function initActiveNav() {
  const navLinks = Array.from(document.querySelectorAll(".main-nav .nav-link"));
  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute("href")?.replace("#", "");
      return id ? document.getElementById(id) : null;
    })
    .filter(Boolean);

  if (!sections.length || !("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        navLinks.forEach((link) => {
          link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
        });
      });
    },
    { rootMargin: "-35% 0px -55% 0px" }
  );

  sections.forEach((section) => observer.observe(section));
}

let toastTimer = null;
function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;

  toast.textContent = message;
  toast.hidden = false;

  if (toastTimer) {
    window.clearTimeout(toastTimer);
  }
  toastTimer = window.setTimeout(() => {
    toast.hidden = true;
  }, 3200);
}
