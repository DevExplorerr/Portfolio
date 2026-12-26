// ---------- Mobile nav toggle ----------
const hamburger = document.querySelector('.hamburger');
const navLinks = document.querySelector('.nav-links');

if (hamburger && navLinks) {
  hamburger.addEventListener('click', () => {
    const isExpanded = hamburger.classList.toggle('active');
    navLinks.classList.toggle('nav-active', isExpanded);
    if (hamburger instanceof HTMLButtonElement) {
      hamburger.setAttribute('aria-expanded', String(isExpanded));
    }
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      navLinks.classList.remove('nav-active');
      if (hamburger instanceof HTMLButtonElement) {
        hamburger.setAttribute('aria-expanded', 'false');
      }
    });
  });
}

// ---------- Typing effect (hero role cycler) ----------
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const roleEl = document.getElementById('role-text');

const roles = [
  'I build mobile apps with Flutter',
  'Firebase and Node.js backends',
  'AI features inside real apps',
  'Open to remote work'
];

if (roleEl) {
  if (prefersReducedMotion) {
    roleEl.textContent = roles[0];
  } else {
    let roleIndex = 0;
    let charIndex = 0;
    let deleting = false;

    function typeLoop() {
      const current = roles[roleIndex];
      roleEl.textContent = current.substring(0, charIndex);

      let speed = deleting ? 35 : 55;

      if (!deleting && charIndex === current.length) {
        speed = 1400;
        deleting = true;
      } else if (deleting && charIndex === 0) {
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        speed = 400;
      } else {
        charIndex += deleting ? -1 : 1;
      }

      setTimeout(typeLoop, speed);
    }

    typeLoop();
  }
}

// ---------- Scroll reveal ----------
const revealTargets = document.querySelectorAll('.project-card, .timeline-item');

if (prefersReducedMotion) {
  revealTargets.forEach((el) => el.classList.add('revealed'));
} else if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          setTimeout(() => entry.target.classList.add('revealed'), i * 60);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  revealTargets.forEach((el) => observer.observe(el));
} else {
  revealTargets.forEach((el) => el.classList.add('revealed'));
}

// ---------- Active nav link ----------
const currentPage = window.location.pathname.replace(/\/$/, '') || '/';
document.querySelectorAll('.nav-links a').forEach((link) => {
  if (link.getAttribute('href') === currentPage) {
    link.classList.add('active');
  }
});

// ---------- Hero architecture diagram ----------
const heroDiagram = document.querySelector('.hero-architecture');

if (heroDiagram) {
  const pulseMotion = heroDiagram.querySelector('#hero-architecture-pulse-motion');
  const nodes = [...heroDiagram.querySelectorAll('.hero-node')];
  const connectors = [...heroDiagram.querySelectorAll('.hero-connector')];
  const connectedPaths = {
    app: ['app-backend'],
    backend: ['app-backend', 'backend-branch', 'backend-admin', 'backend-ai'],
    admin: ['backend-branch', 'backend-admin'],
    ai: ['backend-branch', 'backend-ai']
  };
  let hoveredNode = null;
  let focusedNode = null;
  let activeNode = null;
  let introComplete = false;
  let pulseStarted = false;
  let pulseHideTimer = 0;
  let pulseStopTimer = 0;
  let pulseRun = 0;

  function replayDiagramPulse() {
    if (prefersReducedMotion || !introComplete) return;
    const currentRun = ++pulseRun;
    window.clearTimeout(pulseHideTimer);
    window.clearTimeout(pulseStopTimer);
    heroDiagram.classList.remove('is-pulsing');
    heroDiagram.classList.remove('has-travel-pulse');
    if (pulseStarted && pulseMotion && typeof pulseMotion.endElement === 'function') {
      pulseMotion.endElement();
    }

    window.requestAnimationFrame(() => {
      if (currentRun !== pulseRun) return;
      heroDiagram.classList.add('is-pulsing', 'has-travel-pulse');
      if (pulseMotion && typeof pulseMotion.beginElement === 'function') {
        pulseMotion.beginElement();
        pulseStarted = true;
      }
      pulseHideTimer = window.setTimeout(() => {
        heroDiagram.classList.remove('has-travel-pulse');
      }, 2200);
      pulseStopTimer = window.setTimeout(() => {
        heroDiagram.classList.remove('is-pulsing');
      }, 3300);
    });
  }

  function setActiveDiagramNode(nextNode) {
    if (nextNode === activeNode) return;
    activeNode = nextNode;

    nodes.forEach((node) => node.classList.toggle('is-active', node === activeNode));
    connectors.forEach((connector) => {
      connector.classList.toggle(
        'is-highlighted',
        Boolean(activeNode && connectedPaths[activeNode.dataset.node].includes(connector.dataset.connection))
      );
    });

    if (nextNode) replayDiagramPulse();
  }

  if (!prefersReducedMotion) {
    heroDiagram.classList.add('is-animating');
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        heroDiagram.classList.add('is-intro');
        window.setTimeout(() => {
          introComplete = true;
          replayDiagramPulse();
        }, 1100);
      });
    });
  }

  nodes.forEach((node) => {
    node.addEventListener('pointerenter', () => {
      hoveredNode = node;
      setActiveDiagramNode(node);
    });

    node.addEventListener('pointerleave', () => {
      hoveredNode = null;
      setActiveDiagramNode(focusedNode);
    });

    node.addEventListener('focus', () => {
      focusedNode = node;
      setActiveDiagramNode(node);
    });

    node.addEventListener('blur', (event) => {
      focusedNode = event.relatedTarget instanceof Element
        ? event.relatedTarget.closest('.hero-node')
        : null;
      setActiveDiagramNode(focusedNode || hoveredNode);
    });
  });
}

const handleMouseMove = (e) => {
  const target = e.currentTarget;
  const rect = target.getBoundingClientRect();

  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  target.style.setProperty("--mouse-x", `${x}px`);
  target.style.setProperty("--mouse-y", `${y}px`);
};

const interactiveCards = document.querySelectorAll(".service-card, .project-card");

if (!prefersReducedMotion) {
  for (const card of interactiveCards) {
    card.addEventListener("mousemove", handleMouseMove);
  }
}

// ---------- Page Transitions ----------
const transitionLinks = document.querySelectorAll('a[href^="/"]');

if (!prefersReducedMotion) {
  transitionLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      if (link.target === '_blank') return;

      const url = new URL(link.href, window.location.origin);
      if (url.pathname === window.location.pathname) return;

      e.preventDefault();
      const targetUrl = link.getAttribute('href');
      document.body.classList.add('fade-out');
      setTimeout(() => {
        window.location.href = targetUrl;
      }, 400);
    });
  });
}

window.addEventListener('pageshow', (event) => {
  if (event.persisted) {
    document.body.classList.remove('fade-out');
  }
});

const servicesPage = document.querySelector('.services-page');
const servicesRevealTargets = servicesPage?.querySelectorAll('.services-reveal-target');

if (servicesPage && servicesRevealTargets?.length && !prefersReducedMotion && 'IntersectionObserver' in window) {
  servicesPage.classList.add('services-reveal-ready');
  const servicesRevealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  servicesRevealTargets.forEach((target) => servicesRevealObserver.observe(target));
}
