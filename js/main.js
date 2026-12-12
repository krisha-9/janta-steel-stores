document.addEventListener('DOMContentLoaded', () => {
  initLenis();
  initIntroLoader();
  initMobileMenu();
  initSearchOverlay();
  initScrollAnimations();
  initHorizontalScrollTimeline();
  initTiltCards();
  initSwiperCarousels();
  initLightGalleryElements();
  initCommonInteractions();
});

/* ==========================================================================
   LENIS SMOOTH SCROLLER
   ========================================================================== */
let lenisInstance;
function initLenis() {
  if (typeof Lenis === 'undefined') return;

  lenisInstance = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // Apple/GSAP smooth ease
    orientation: 'vertical',
    gestureOrientation: 'vertical',
    smoothWheel: true,
    wheelMultiplier: 1.0,
    touchMultiplier: 1.5,
    infinite: false,
  });
  window.lenis = lenisInstance;

  function raf(time) {
    lenisInstance.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);
}

/* ==========================================================================
   CINEMATIC INTRO LOADER (SPARKS + FORGING GLOW)
   ========================================================================== */
function initIntroLoader() {
  const loader = document.getElementById('page-loader');
  const navbar = document.querySelector('.navbar');
  if (!loader) {
    if (navbar) {
      navbar.style.transition = 'none';
      navbar.style.opacity = '1';
      navbar.style.pointerEvents = 'auto';
    }
    return;
  }

  const sparksContainer = document.querySelector('.loader-sparks-wrap');
  const assembly = loader.querySelector('.loader-assembly');
  const logoForge = loader.querySelector('.loader-logo-forge');
  const logoJanta = loader.querySelector('.loader-janta');
  const logoSteel = loader.querySelector('.loader-steel');
  const subtitle = loader.querySelector('.loader-subtitle');

  console.log('Loader Title:', document.querySelector('.loader-title'));
  console.log('Exists:', !!document.querySelector('.loader-title'));
  console.log('HTML:', document.querySelector('.loader-title')?.outerHTML);
  console.log('Computed Style:', document.querySelector('.loader-title') ? getComputedStyle(document.querySelector('.loader-title')) : null);
  if (document.querySelector('.loader-title')) {
    const style = getComputedStyle(document.querySelector('.loader-title'));
    console.log('Opacity:', style.opacity);
    console.log('Display:', style.display);
    console.log('Visibility:', style.visibility);
    console.log('Z-Index:', style.zIndex);
  }

  const sessionPlayed = sessionStorage.getItem('jantaIntroPlayed') === 'true';
  if (sessionPlayed) {
    loader.style.display = 'none';
    if (navbar) {
      navbar.style.transition = 'none';
      navbar.style.opacity = '1';
      navbar.style.pointerEvents = 'auto';
    }
    requestAnimationFrame(() => animateHeroContent());
    return;
  }

  // Force hidden state at start if loader is playing
  if (navbar) {
    navbar.style.opacity = '0';
    navbar.style.pointerEvents = 'none';
  }

  function fadeInNavbar() {
    if (navbar) {
      navbar.style.transition = 'opacity 1.2s cubic-bezier(0.16, 1, 0.3, 1)';
      navbar.style.opacity = '1';
      navbar.style.pointerEvents = 'auto';
    }
  }

  const globeState = {
    wrapper: null,
    renderer: null,
    scene: null,
    camera: null,
    mesh: null,
    frameId: null,
    resizeHandler: null
  };

  function loadThreeScript(callback) {
    if (window.THREE) {
      callback();
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r152/three.min.js';
    script.onload = callback;
    script.onerror = () => {
      const fallback = document.createElement('script');
      fallback.src = 'https://unpkg.com/three@0.152.2/build/three.min.js';
      fallback.onload = callback;
      fallback.onerror = () => console.error('Three.js fallback failed', fallback.src);
      document.head.appendChild(fallback);
    };
    document.head.appendChild(script);
  }

  function createGlobe() {

    if (!assembly) {
      console.error('Loader assembly container is missing for globe rendering.');
      return;
    }
    if (!window.THREE) {
      console.error('Three.js is not available for globe rendering.');
      return;
    }

    globeState.wrapper = document.createElement('div');
    globeState.wrapper.className = 'loader-globe-wrapper';
    globeState.wrapper.style.position = 'absolute';
    globeState.wrapper.style.inset = '0';
    globeState.wrapper.style.pointerEvents = 'none';
    globeState.wrapper.style.zIndex = '1';

    const canvas = document.createElement('canvas');
    canvas.className = 'loader-globe-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.position = 'absolute';
    canvas.style.inset = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.zIndex = '1';
    canvas.style.pointerEvents = 'none';
    canvas.style.transform = 'translateZ(0)';
    canvas.style.opacity = '1';
    globeState.wrapper.appendChild(canvas);
    assembly.appendChild(globeState.wrapper);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance'
      });
    } catch (error) {
      console.error('Three.js WebGLRenderer initialization failed:', error);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    const width = window.innerWidth;
    const height = window.innerHeight;
    renderer.setSize(width, height, true);
    renderer.setClearColor(0x000000, 0);
    globeState.renderer = renderer;

    const scene = new THREE.Scene();
    globeState.scene = scene;

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 1000);
    camera.position.set(0, 0, 6);
    camera.lookAt(0, 0, 0);
    globeState.camera = camera;
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.75);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0xffffff, 0.35);
    pointLight.position.set(5, 5, 5);
    scene.add(pointLight);

    const globeGeometry = new THREE.SphereGeometry(0.6, 48, 48);
    const globeMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      wireframe: true,
      opacity: 0.12,
      transparent: true,
      toneMapped: false
    });

    const globeMesh = new THREE.Mesh(globeGeometry, globeMaterial);
    globeMesh.position.set(0, 0, 0);
    globeMesh.scale.set(1.13, 1.13, 1.13);
    globeState.mesh = globeMesh;
    scene.add(globeMesh);

    globeState.resizeHandler = () => {
      if (!globeState.renderer || !globeState.camera) return;
      const newWidth = window.innerWidth;
      const newHeight = window.innerHeight;
      globeState.renderer.setSize(newWidth, newHeight, false);
      globeState.camera.aspect = newWidth / newHeight;
      globeState.camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', globeState.resizeHandler);

    setTimeout(() => {
      globeState.wrapper?.classList.add('active');
    }, 500);

    setTimeout(() => {
      startGlobeRender();
    }, 1000);
  }

  function startGlobeRender() {
    if (!globeState.renderer || globeState.frameId) {
      console.warn('startGlobeRender aborted', { renderer: globeState.renderer, frameId: globeState.frameId });
      return;
    }
    globeState.frameId = requestAnimationFrame(renderGlobe);
  }

  function renderGlobe() {
    if (!globeState.mesh || !globeState.renderer) {
      console.warn('renderGlobe aborted', { mesh: globeState.mesh, renderer: globeState.renderer });
      return;
    }
    globeState.mesh.rotation.y += 0.0028;
    globeState.mesh.rotation.x += 0.0014;
    globeState.renderer.render(globeState.scene, globeState.camera);
    globeState.frameId = requestAnimationFrame(renderGlobe);
  }

  function destroyGlobe() {
    if (globeState.frameId) cancelAnimationFrame(globeState.frameId);
    if (globeState.resizeHandler) window.removeEventListener('resize', globeState.resizeHandler);

    if (globeState.mesh) {
      if (globeState.mesh.geometry) globeState.mesh.geometry.dispose();
      const material = globeState.mesh.material;
      if (material) {
        if (Array.isArray(material)) {
          material.forEach((mat) => mat.dispose());
        } else {
          material.dispose();
        }
      }
    }

    if (globeState.renderer) {
      globeState.renderer.dispose();
      if (globeState.renderer.forceContextLoss) globeState.renderer.forceContextLoss();
    }

    if (globeState.wrapper && globeState.wrapper.parentNode) {
      globeState.wrapper.parentNode.removeChild(globeState.wrapper);
    }
    globeState.wrapper = null;
    globeState.renderer = null;
    globeState.scene = null;
    globeState.camera = null;
    globeState.mesh = null;
    globeState.frameId = null;
    globeState.resizeHandler = null;
  }

  if (sparksContainer) {
    const numSparks = 35;
    for (let i = 0; i < numSparks; i++) {
      const spark = document.createElement('div');
      spark.className = 'loader-spark';
      const angle = Math.random() * Math.PI * 2;
      const dist = 120 + Math.random() * 280;
      const tx = Math.cos(angle) * dist + 'px';
      const ty = Math.sin(angle) * dist + 'px';
      const rot = (angle * 180) / Math.PI + 90 + 'deg';
      const delay = (Math.random() * 2.2).toFixed(2) + 's';
      spark.style.setProperty('--angle', rot);
      spark.style.setProperty('--tx', tx);
      spark.style.setProperty('--ty', ty);
      spark.style.animationDelay = delay;
      spark.style.left = '50vw';
      spark.style.top = '50vh';
      sparksContainer.appendChild(spark);
    }
  }

  const textDelay = 1.5;
  if (logoForge) logoForge.style.setProperty('--loader-text-delay', `${textDelay}s`);
  if (subtitle) subtitle.style.setProperty('--loader-text-delay', `${textDelay}s`);

  function animateLoaderLogo() {
    if (typeof gsap === 'undefined' || !logoForge || !logoJanta || !logoSteel) return;

    gsap.set(logoForge, {
      opacity: 0
    });

    gsap.set([logoJanta, logoSteel], {
      opacity: 1,
      color: '#ffffff',
      textShadow: 'none'
    });

    const logoTimeline = gsap.timeline({ delay: 1.5 });
    logoTimeline.to(logoForge, {
      opacity: 1,
      duration: 0.8,
      ease: 'power3.out'
    });
    logoTimeline.to(logoJanta, {
      color: '#C8102E',
      textShadow: '0 0 12px rgba(200,16,46,0.55), 0 0 30px rgba(200,16,46,0.35), 0 0 55px rgba(200,16,46,0.18)',
      duration: 0.75,
      ease: 'power2.out'
    }, '+=0.9');
  }

  loadThreeScript(createGlobe);
  animateLoaderLogo();

  window.addEventListener('load', () => {
    setTimeout(() => {
      destroyGlobe();
      loader.classList.add('slide-up');
      sessionStorage.setItem('jantaIntroPlayed', 'true');
      fadeInNavbar();
      setTimeout(() => {
        animateHeroContent();
      }, 700);
    }, 5800);
  });

  setTimeout(() => {
    if (!loader.classList.contains('slide-up')) {
      destroyGlobe();
      loader.classList.add('slide-up');
      sessionStorage.setItem('jantaIntroPlayed', 'true');
      fadeInNavbar();
      setTimeout(() => {
        animateHeroContent();
      }, 700);
    }
  }, 7600);
}



/* ==========================================================================
   MOBILE FULLSCREEN MENU DRAWER
   ========================================================================== */
function initMobileMenu() {
  const toggle = document.querySelector('.menu-toggle');
  if (!toggle) return;

  let backdrop = document.querySelector('.mobile-menu-backdrop');
  if (!backdrop) {
    backdrop = document.createElement('div');
    backdrop.className = 'mobile-menu-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.appendChild(backdrop);
  }

  let drawer = document.querySelector('.mobile-menu-drawer');
  if (!drawer) {
    drawer = document.createElement('div');
    drawer.className = 'mobile-menu-drawer';
    drawer.setAttribute('aria-hidden', 'true');
    
    // Dynamically clone primary links to avoid manual synchronization issues
    const primaryLinks = document.querySelectorAll('.nav-links > li > a');
    let linksHtml = '';
    primaryLinks.forEach(link => {
      if (link.classList.contains('nav-btn-quote')) return;
      const href = link.getAttribute('href');
      const text = link.textContent.trim().split('\n')[0];
      const activeClass = link.classList.contains('active') ? 'active' : '';
      linksHtml += `<li class="mobile-menu-item"><a href="${href}" class="mobile-menu-link ${activeClass}">${text}</a></li>`;
    });

    drawer.innerHTML = `
      <ul class="mobile-menu-links">
        ${linksHtml}
        <li class="mobile-menu-item mobile-menu-cta-item">
          <a href="quote.html" class="btn btn-primary js-open-quote-modal">Get Quote</a>
        </li>
      </ul>
      <div class="mobile-menu-footer">
        JANTA STEEL STORES &nbsp;|&nbsp; SINCE 1986
      </div>
    `;
    document.body.appendChild(drawer);
  }

  // Initialize screen reader state
  toggle.setAttribute('aria-expanded', 'false');

  const closeMenu = (restoreScroll = true) => {
    toggle.classList.remove('active');
    drawer.classList.remove('active');
    backdrop.classList.remove('active');
    toggle.setAttribute('aria-expanded', 'false');
    drawer.setAttribute('aria-hidden', 'true');
    toggle.setAttribute('aria-label', 'Open mobile menu');

    if (restoreScroll) {
      if (typeof lenisInstance !== 'undefined') lenisInstance.start();
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    }
  };

  toggle.addEventListener('click', () => {
    const isActive = toggle.classList.toggle('active');
    drawer.classList.toggle('active', isActive);
    backdrop.classList.toggle('active', isActive);
    toggle.setAttribute('aria-expanded', isActive ? 'true' : 'false');
    drawer.setAttribute('aria-hidden', isActive ? 'false' : 'true');
    toggle.setAttribute('aria-label', isActive ? 'Close mobile menu' : 'Open mobile menu');

    if (isActive) {
      if (typeof lenisInstance !== 'undefined') lenisInstance.stop();
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
    } else {
      if (typeof lenisInstance !== 'undefined') lenisInstance.start();
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    }
  });

  backdrop.addEventListener('click', () => closeMenu(true));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('active')) {
      closeMenu(true);
      toggle.focus();
    }
  });

  // Close when link is clicked
  const drawerLinks = drawer.querySelectorAll('.mobile-menu-link, .btn');
  drawerLinks.forEach(link => {
    link.addEventListener('click', () => {
      closeMenu(!link.classList.contains('js-open-quote-modal'));
    });
  });
}

/* ==========================================================================
   GLOBAL GLASSMORPHIC SEARCH OVERLAY
   ========================================================================== */
function initSearchOverlay() {
  const searchBtn = document.getElementById('navbar-search-btn');
  const overlay = document.getElementById('search-overlay');
  const closeBtn = document.getElementById('search-close');
  const searchInput = document.getElementById('global-search-input');

  if (!searchBtn || !overlay) return;

  searchBtn.addEventListener('click', () => {
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    if (typeof lenisInstance !== 'undefined') lenisInstance.stop();
    setTimeout(() => {
      if (searchInput) searchInput.focus();
    }, 300);
  });

  const closeSearch = () => {
    overlay.classList.remove('active');
    document.body.style.overflow = '';
    if (typeof lenisInstance !== 'undefined') lenisInstance.start();
    if (searchInput) searchInput.value = '';
  };

  if (closeBtn) closeBtn.addEventListener('click', closeSearch);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('active')) {
      closeSearch();
    }
  });

  if (searchInput) {
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const query = searchInput.value.trim();
        if (query) {
          window.location.href = `products.html?search=${encodeURIComponent(query)}`;
        }
      }
    });
  }
}

/* ==========================================================================
   GSAP & SCROLLTRIGGER REVEALS (EDITORIAL TEXT SPLITS)
   ========================================================================== */
function initScrollAnimations() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

  gsap.registerPlugin(ScrollTrigger);

  // Scroll Parallax on visual overlays
  const parallaxWraps = document.querySelectorAll('.parallax-visual-wrap');
  parallaxWraps.forEach(wrap => {
    const img = wrap.querySelector('.parallax-img');
    if (!img) return;

    gsap.fromTo(img, 
      { y: "-10%" },
      {
        y: "10%",
        scrollTrigger: {
          trigger: wrap,
          start: "top bottom",
          end: "bottom top",
          scrub: true
        }
      }
    );
  });

  // Alternating Products Showcase zoom-on-scroll effects
  const showcaseRows = document.querySelectorAll('.product-showcase-row');
  showcaseRows.forEach(row => {
    const visual = row.querySelector('.product-showcase-visual');
    const contentElements = row.querySelectorAll('.product-showcase-num, .product-showcase-title, .product-showcase-desc, .product-spec-item, .product-actions-flex');

    if (visual) {
      gsap.from(visual, {
        opacity: 0,
        scale: 0.95,
        y: 60,
        duration: 1.2,
        ease: "power3.out",
        scrollTrigger: {
          trigger: row,
          start: "top 75%",
          toggleActions: "play none none none"
        }
      });
    }

    if (contentElements.length > 0) {
      gsap.from(contentElements, {
        opacity: 0,
        y: 40,
        duration: 1.0,
        stagger: 0.15,
        ease: "power3.out",
        scrollTrigger: {
          trigger: row,
          start: "top 70%",
          toggleActions: "play none none none"
        }
      });
    }
  });

  // Reveal title cards in grids (e.g. Industries / Why Choose Us)
  const revealGrids = document.querySelectorAll('.industries-layout-grid, .why-grid-cinematic, .projects-layout-grid');
  revealGrids.forEach(grid => {
    const cards = grid.children;
    gsap.from(cards, {
      opacity: 0,
      y: 50,
      duration: 1.0,
      stagger: 0.1,
      ease: "power3.out",
      scrollTrigger: {
        trigger: grid,
        start: "top 80%",
        toggleActions: "play none none none"
      }
    });
  });

  // Rebuilt Why Choose Us animations
  const wcuSection = document.querySelector('.why-choose-us-rebuilt');
  if (wcuSection) {
    const leftCol = wcuSection.querySelector('.wcu-left-column');
    const steelImg = wcuSection.querySelector('.wcu-steel-image');
    const cardsGrid = wcuSection.querySelector('.wcu-cards-grid');
    const featureCards = wcuSection.querySelectorAll('.wcu-feature-block');
    const icons = wcuSection.querySelectorAll('.wcu-icon-inner');

    // Left Column: fade up
    if (leftCol) {
      gsap.from(leftCol.querySelectorAll('.wcu-label-wrap, .wcu-main-heading, .wcu-description-para'), {
        opacity: 0,
        y: 40,
        duration: 1.0,
        stagger: 0.15,
        ease: "power3.out",
        scrollTrigger: {
          trigger: leftCol,
          start: "top 75%",
          toggleActions: "play none none none"
        }
      });
    }

    // Steel Image: slide from left
    if (steelImg) {
      gsap.from(steelImg, {
        opacity: 0,
        x: -80,
        duration: 1.2,
        ease: "power3.out",
        scrollTrigger: {
          trigger: steelImg,
          start: "top 80%",
          toggleActions: "play none none none"
        }
      });
    }

    // Cards: stagger fade (120ms delay / stagger: 0.12)
    // Icons: small scale 0.9 to 1
    if (featureCards.length > 0) {
      gsap.from(featureCards, {
        opacity: 0,
        duration: 1.0,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: {
          trigger: cardsGrid,
          start: "top 75%",
          toggleActions: "play none none none"
        }
      });
    }

    if (icons.length > 0) {
      gsap.from(icons, {
        scale: 0.9,
        duration: 0.8,
        stagger: 0.12,
        ease: "back.out(1.7)",
        scrollTrigger: {
          trigger: cardsGrid,
          start: "top 75%",
          toggleActions: "play none none none"
        }
      });
    }
  }
}

/* Animate Hero Content on Shutter Opening */
function animateHeroContent() {
  if (typeof gsap === 'undefined') return;

  const heroContent = document.querySelector('.hero-content');
  if (!heroContent) return;

  const badge = heroContent.querySelector('.hero-badge');
  const title = heroContent.querySelector('.hero-title');
  const subtitle = heroContent.querySelector('.hero-subtitle');
  const ctas = heroContent.querySelector('.hero-ctas');
  const trust = heroContent.querySelector('.hero-trust-badges');

  const tl = gsap.timeline();

  if (badge) tl.from(badge, { opacity: 0, y: 30, duration: 0.8, ease: "power3.out" }, "+=0.2");
  if (title) {
    if (typeof SplitType !== 'undefined') {
      const split = new SplitType(title, { types: 'chars,lines' });
      tl.from(split.chars, {
        opacity: 0,
        y: 60,
        rotateX: -20,
        stagger: 0.02,
        duration: 0.8,
        ease: "back.out(1.7)"
      }, "-=0.6");
    } else {
      tl.from(title, { opacity: 0, y: 50, duration: 1.0, ease: "power3.out" }, "-=0.6");
    }
  }
  if (subtitle) tl.from(subtitle, { opacity: 0, y: 30, duration: 0.8, ease: "power3.out" }, "-=0.5");
  if (ctas) tl.from(ctas, { opacity: 0, y: 30, duration: 0.8, ease: "power3.out" }, "-=0.6");
  if (trust) tl.from(trust, { opacity: 0, y: 20, duration: 0.8, ease: "power3.out" }, "-=0.5");
}

/* ==========================================================================
   GSAP PINNED HORIZONTAL PROCESS SCROLL
   ========================================================================== */
function initHorizontalScrollTimeline() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

  const container = document.querySelector('.horizontal-timeline-container');
  const track = document.querySelector('.horizontal-timeline-track');
  const fill = document.querySelector('.horizontal-progress-bar-fill');
  
  if (!container || !track) return;

  const stages = track.querySelectorAll('.horizontal-timeline-stage');
  const scrollWidth = track.scrollWidth - window.innerWidth;

  const timeline = gsap.timeline({
    scrollTrigger: {
      trigger: container,
      pin: true,
      start: "top top",
      end: () => `+=${scrollWidth}`,
      scrub: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        if (fill) {
          fill.style.width = `${self.progress * 100}%`;
        }
        
        const activeIndex = Math.floor(self.progress * stages.length);
        stages.forEach((stage, index) => {
          if (index === activeIndex) {
            stage.classList.add('active');
          } else {
            stage.classList.remove('active');
          }
        });
      }
    }
  });

  timeline.to(track, {
    x: () => -scrollWidth,
    ease: "none"
  });
}

/* ==========================================================================
   VANILLA-TILT (3D AMBIENT LIGHT CARD EFFECT)
   ========================================================================== */
function initTiltCards() {
  if (typeof VanillaTilt === 'undefined') return;

  const tiltCards = document.querySelectorAll('.why-tilt-card, .project-card-new');
  if (tiltCards.length === 0) return;

  VanillaTilt.init(tiltCards, {
    max: 12,
    speed: 800,
    glare: true,
    "max-glare": 0.15,
    gyroscope: false,
  });
}

/* ==========================================================================
   SWIPER CAROUSEL (SLOW AUTOMATED TESTIMONIAL REVIEWS)
   ========================================================================== */
function initSwiperCarousels() {
  if (typeof Swiper === 'undefined') return;

  const slider = document.querySelector('.swiper-testimonials');
  if (!slider) return;

  new Swiper(slider, {
    loop: true,
    speed: 1500,
    autoplay: {
      delay: 5000,
      disableOnInteraction: false,
      pauseOnMouseEnter: true
    },
    effect: 'fade',
    fadeEffect: {
      crossFade: true
    },
    pagination: {
      el: '.swiper-pagination',
      clickable: true,
      bulletActiveClass: 'swiper-pagination-bullet-active',
    }
  });
}

/* ==========================================================================
   LIGHTGALLERY FULLSCREEN IMAGE LIGHTBOX
   ========================================================================== */
function initLightGalleryElements() {
  const gallery = document.getElementById('gallery-grid');
  if (!gallery || typeof lightGallery === 'undefined') return;

  lightGallery(gallery, {
    selector: '.gallery-item',
    speed: 500,
    download: false,
    counter: true,
    zoom: true,
    mode: 'lg-fade',
  });
}

/* ==========================================================================
   COMMON LAYOUT INTERACTIONS & EVENT TRACKERS
   ========================================================================== */
function initCommonInteractions() {
  // Sticky glass navbar scroll check
  const navbar = document.querySelector('.navbar');
  if (navbar) {
    const toggleSticky = () => {
      if (window.scrollY > 40) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    };
    window.addEventListener('scroll', toggleSticky);
    toggleSticky();
  }

  // Circular Scroll indicator fill
  const backToTopBtn = document.querySelector('.float-scroll-top-new');
  const progressCircle = document.querySelector('.progress-ring-circle');
  const circleRadius = progressCircle ? (parseFloat(progressCircle.getAttribute('r')) || 28) : 28;
  const circumference = 2 * Math.PI * circleRadius;

  if (progressCircle) {
    progressCircle.style.strokeDasharray = `${circumference} ${circumference}`;
    progressCircle.style.strokeDashoffset = circumference;
  }

  window.addEventListener('scroll', () => {
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollHeight <= 0) return;

    if (backToTopBtn) {
      if (window.scrollY > 400) {
        backToTopBtn.classList.add('visible');
      } else {
        backToTopBtn.classList.remove('visible');
      }

      if (progressCircle) {
        const offset = circumference - (window.scrollY / scrollHeight) * circumference;
        progressCircle.style.strokeDashoffset = offset;
      }
    }
  });

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      if (lenisInstance) {
        lenisInstance.scrollTo(0, { duration: 0.8 });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  const getNavOffset = () => (navbar ? navbar.offsetHeight + 16 : 106);

  // Smooth scroll to contact-section when clicking contact links on homepage
  const contactNavLinks = document.querySelectorAll('a[href^="#contact-section"], a[href$="#contact-section"]');
  contactNavLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const isHomepage = window.location.pathname.endsWith('index.html') || window.location.pathname === '/' || !window.location.pathname.includes('.html');
      if (isHomepage) {
        e.preventDefault();
        const target = document.getElementById('contact-section');
        if (target) {
          const navOffset = getNavOffset();
          if (lenisInstance) {
            lenisInstance.scrollTo(target, { duration: 0.8, offset: -navOffset });
          } else {
            const targetOffset = target.getBoundingClientRect().top + window.scrollY - navOffset;
            window.scrollTo({ top: targetOffset, behavior: 'smooth' });
          }
          // Highlight Contact section subtly
          target.style.transition = 'background-color 0.8s ease';
          target.style.backgroundColor = 'rgba(198, 40, 40, 0.03)';
          setTimeout(() => {
            target.style.backgroundColor = 'transparent';
          }, 1500);
        }
      }
    });
  });

  // Hash scroll on initial load
  if (window.location.hash === '#contact-section') {
    setTimeout(() => {
      const target = document.getElementById('contact-section');
      if (target) {
        const navOffset = getNavOffset();
        if (lenisInstance) {
          lenisInstance.scrollTo(target, { duration: 0.8, offset: -navOffset });
        } else {
          const targetOffset = target.getBoundingClientRect().top + window.scrollY - navOffset;
          window.scrollTo({ top: targetOffset, behavior: 'smooth' });
        }
        target.style.transition = 'background-color 0.8s ease';
        target.style.backgroundColor = 'rgba(198, 40, 40, 0.03)';
        setTimeout(() => {
          target.style.backgroundColor = 'transparent';
        }, 1500);
      }
    }, 500);
  }

  // FAQ Accordion mechanics
  const faqItems = document.querySelectorAll('.faq-item-new');
  faqItems.forEach(item => {
    const trigger = item.querySelector('.faq-trigger-new');
    const content = item.querySelector('.faq-content-new');

    if (!trigger || !content) return;

    trigger.addEventListener('click', () => {
      const isActive = item.classList.contains('active');
      
      faqItems.forEach(i => {
        i.classList.remove('active');
        const c = i.querySelector('.faq-content-new');
        if (c) c.style.maxHeight = '0';
      });

      if (!isActive) {
        item.classList.add('active');
        content.style.maxHeight = `${content.scrollHeight}px`;
      }
    });
  });

  // Molten cursor gradient tracking on cards removed for performance and native feel
}
