// ---------- Mobile nav toggle ----------
const hamburger = document.querySelector('.hamburger');
const navLinks = document.querySelector('.nav-links');

if (hamburger && navLinks) {
  const closeNavigation = () => {
    hamburger.classList.remove('active');
    navLinks.classList.remove('nav-active');
    hamburger.setAttribute('aria-expanded', 'false');
  };

  hamburger.addEventListener('click', () => {
    const isExpanded = hamburger.classList.toggle('active');
    navLinks.classList.toggle('nav-active', isExpanded);
    hamburger.setAttribute('aria-expanded', String(isExpanded));
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeNavigation);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navLinks.classList.contains('nav-active')) {
      closeNavigation();
      hamburger.focus();
    }
  });

  const mobileNavigation = window.matchMedia('(max-width: 768px)');
  const handleNavigationBreakpoint = (event) => {
    if (!event.matches) closeNavigation();
  };
  if (typeof mobileNavigation.addEventListener === 'function') {
    mobileNavigation.addEventListener('change', handleNavigationBreakpoint);
  } else {
    mobileNavigation.addListener(handleNavigationBreakpoint);
  }
}

// ---------- Contact form ----------
const contactForm = document.querySelector('.contact-form');

if (contactForm instanceof HTMLFormElement) {
  const fields = [
    {
      input: contactForm.elements.namedItem('name'),
      error: document.getElementById('name-error'),
      message: 'Enter your name.'
    },
    {
      input: contactForm.elements.namedItem('email'),
      error: document.getElementById('email-error'),
      message: 'Enter a valid email, like you@example.com.'
    },
    {
      input: contactForm.elements.namedItem('message'),
      error: document.getElementById('message-error'),
      message: 'Enter a message.'
    }
  ];
  const submitButton = contactForm.querySelector('button[type="submit"]');
  const status = contactForm.querySelector('.form-status');
  const emailValidator = document.createElement('input');
  emailValidator.type = 'email';

  if (
    fields.some((field) => !(field.input instanceof HTMLInputElement || field.input instanceof HTMLTextAreaElement)
      || !(field.error instanceof HTMLElement))
    || !(submitButton instanceof HTMLButtonElement)
    || !(status instanceof HTMLElement)
  ) {
    throw new Error('Contact form markup is incomplete.');
  }

  contactForm.noValidate = true;

  function getErrorMessage(field) {
    const value = field.input.value.trim();
    if (!value) return field.message;
    if (field.input.name === 'email') {
      emailValidator.value = value;
      if (emailValidator.validity.typeMismatch) return field.message;
    }
    return '';
  }

  function updateFieldError(field) {
    const message = getErrorMessage(field);
    field.error.textContent = message;
    field.error.hidden = !message;
    if (message) {
      field.input.setAttribute('aria-invalid', 'true');
    } else {
      field.input.removeAttribute('aria-invalid');
    }
    return Boolean(message);
  }

  fields.forEach((field) => {
    field.input.addEventListener('input', () => {
      if (!field.error.hidden) updateFieldError(field);
      status.textContent = '';
      delete status.dataset.state;
    });
  });

  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    status.textContent = '';
    delete status.dataset.state;

    const invalidFields = fields.filter((field) => updateFieldError(field));
    if (invalidFields.length) {
      invalidFields[0].input.focus();
      return;
    }

    const originalButtonText = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.textContent = 'Sending…';
    contactForm.setAttribute('aria-busy', 'true');

    try {
      const formData = new FormData(contactForm);
      fields.forEach((field) => formData.set(field.input.name, field.input.value.trim()));

      const response = await fetch(contactForm.action, {
        method: contactForm.method,
        body: formData,
        headers: { Accept: 'application/json' }
      });
      const result = await response.json();

      if (!response.ok || result.success !== true) {
        throw new Error('Web3Forms rejected the submission.');
      }

      contactForm.reset();
      fields.forEach((field) => {
        field.error.textContent = '';
        field.error.hidden = true;
        field.input.removeAttribute('aria-invalid');
      });
      status.textContent = 'Thanks, your message was sent. I’ll reply by email.';
      status.dataset.state = 'success';
    } catch {
      status.textContent = 'Your message didn’t send. Try again, or email hello@saadjamal.dev.';
      status.dataset.state = 'error';
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = originalButtonText;
      contactForm.removeAttribute('aria-busy');
    }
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
      if (link.closest('.not-found-page')) return;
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

// ---------- Not-found route diagram ----------
const routeDiagram = document.querySelector('.route-diagram');

if (routeDiagram) {
  const routeStart = routeDiagram.querySelector('.route-start');
  const routeError = routeDiagram.querySelector('.route-error');
  const routeSvg = routeDiagram.querySelector('.route-wires');
  const startWire = routeDiagram.querySelector('.route-wire--broken-start');
  const endWire = routeDiagram.querySelector('.route-wire--broken-end');
  const routePulse = routeDiagram.querySelector('.route-pulse');
  const previewLine = routeDiagram.querySelector('.route-preview-line');
  const previewPulse = routeDiagram.querySelector('.route-preview-pulse');
  const pathLabel = document.getElementById('requested-path');
  const routeLinks = [...routeDiagram.querySelectorAll('.route-node-link')];
  const destinationLinks = [...document.querySelectorAll('[data-route-destination]')];

  if (
    !(routeStart instanceof HTMLElement)
    || !(routeError instanceof HTMLElement)
    || !(routeSvg instanceof SVGSVGElement)
    || !(startWire instanceof SVGPathElement)
    || !(endWire instanceof SVGPathElement)
    || !(routePulse instanceof SVGPathElement)
    || !(previewLine instanceof SVGPathElement)
    || !(previewPulse instanceof SVGPathElement)
    || !(pathLabel instanceof HTMLElement)
  ) {
    throw new Error('Not-found route diagram markup is incomplete.');
  }

  const requestedPath = window.location.pathname || '/';
  const pathCharacters = Array.from(requestedPath);
  pathLabel.textContent = pathCharacters.length > 48
    ? `${pathCharacters.slice(0, 45).join('')}…`
    : requestedPath;
  pathLabel.setAttribute('aria-label', requestedPath);

  const destinationNodes = new Map(
    routeLinks.map((link) => [link.dataset.routeDestination, link])
  );
  let hoveredLink = null;
  let focusedLink = null;
  let activeDestination = null;

  function centerOf(element, diagramBounds) {
    const bounds = element.getBoundingClientRect();
    return {
      x: bounds.left + bounds.width / 2 - diagramBounds.left,
      y: bounds.top + bounds.height / 2 - diagramBounds.top,
      width: bounds.width,
      height: bounds.height
    };
  }

  function edgePoint(from, to) {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const distance = Math.hypot(dx, dy) || 1;
    const unitX = dx / distance;
    const unitY = dy / distance;
    const fromScale = Math.min(
      unitX ? from.width / 2 / Math.abs(unitX) : Infinity,
      unitY ? from.height / 2 / Math.abs(unitY) : Infinity
    );
    return {
      x: from.x + unitX * fromScale,
      y: from.y + unitY * fromScale
    };
  }

  function pathBetween(fromElement, toElement, diagramBounds) {
    const from = centerOf(fromElement, diagramBounds);
    const to = centerOf(toElement, diagramBounds);
    const start = edgePoint(from, to);
    const end = edgePoint(to, from);
    return {
      start,
      end,
      direction: {
        x: (end.x - start.x) / (Math.hypot(end.x - start.x, end.y - start.y) || 1),
        y: (end.y - start.y) / (Math.hypot(end.x - start.x, end.y - start.y) || 1)
      }
    };
  }

  function setPath(path, start, end) {
    path.setAttribute('d', `M ${start.x} ${start.y} L ${end.x} ${end.y}`);
  }

  function updateRouteDiagram() {
    const bounds = routeDiagram.getBoundingClientRect();
    const mainPath = pathBetween(routeStart, routeError, bounds);
    const midpoint = {
      x: (mainPath.start.x + mainPath.end.x) / 2,
      y: (mainPath.start.y + mainPath.end.y) / 2
    };
    const breakSize = 7;
    const breakStart = {
      x: midpoint.x - mainPath.direction.x * breakSize,
      y: midpoint.y - mainPath.direction.y * breakSize
    };
    const breakEnd = {
      x: midpoint.x + mainPath.direction.x * breakSize,
      y: midpoint.y + mainPath.direction.y * breakSize
    };

    routeSvg.setAttribute('viewBox', `0 0 ${bounds.width} ${bounds.height}`);
    setPath(startWire, mainPath.start, breakStart);
    setPath(routePulse, mainPath.start, breakStart);
    setPath(endWire, breakEnd, mainPath.end);

    if (activeDestination) {
      const target = destinationNodes.get(activeDestination);
      if (target) {
        const previewPath = pathBetween(routeStart, target, bounds);
        setPath(previewLine, previewPath.start, previewPath.end);
        setPath(previewPulse, previewPath.start, previewPath.end);
      }
    }
  }

  function activateLink(link) {
    const destination = link?.dataset.routeDestination || null;
    if (destination === activeDestination) return;
    activeDestination = destination;
    routeLinks.forEach((node) => {
      node.classList.toggle('is-active', node.dataset.routeDestination === destination);
    });
    routeDiagram.classList.toggle('is-previewing', Boolean(destination));
    updateRouteDiagram();
    if (destination && !prefersReducedMotion) {
      routeDiagram.classList.remove('is-previewing');
      window.requestAnimationFrame(() => routeDiagram.classList.add('is-previewing'));
    }
  }

  destinationLinks.forEach((link) => {
    link.addEventListener('pointerenter', () => {
      hoveredLink = link;
      activateLink(focusedLink || hoveredLink);
    });
    link.addEventListener('pointerleave', () => {
      hoveredLink = null;
      activateLink(focusedLink);
    });
    link.addEventListener('focus', () => {
      focusedLink = link;
      activateLink(focusedLink);
    });
    link.addEventListener('blur', () => {
      focusedLink = null;
      activateLink(hoveredLink);
    });
  });

  updateRouteDiagram();
  if (!prefersReducedMotion) routeDiagram.classList.add('has-intro-motion');
  if ('ResizeObserver' in window) {
    new ResizeObserver(updateRouteDiagram).observe(routeDiagram);
  } else {
    window.addEventListener('resize', updateRouteDiagram);
  }
}
