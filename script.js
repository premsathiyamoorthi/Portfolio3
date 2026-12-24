/* =========================================================
   PREM. — SPIDER-MAN CINEMATIC PORTFOLIO
   3D Mechanical Spider, Robotic Cursor, Web FX & GSAP
   ========================================================= */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------------------------------------------------------
     1. CINEMATIC INTRO CURTAIN
     --------------------------------------------------------- */
  const introEl = document.getElementById('cinematic-intro');
  const finishIntro = () => {
    if (!introEl || introEl.classList.contains('is-done')) return;
    introEl.classList.add('is-done');
    window.setTimeout(() => introEl.remove(), 700);
  };

  if (prefersReducedMotion) {
    finishIntro();
  } else {
    window.addEventListener('DOMContentLoaded', () => {
      window.setTimeout(finishIntro, 820);
    });
    // Safety fallback
    window.setTimeout(finishIntro, 1800);
  }

  /* ---------------------------------------------------------
     2. HEADER, NAVIGATION, SCROLL PROGRESS & WEB TRANSITION
     --------------------------------------------------------- */
  const header = document.getElementById('site-header');
  const scrollProgress = document.getElementById('scroll-progress');
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const allNavTriggers = Array.from(document.querySelectorAll('[data-nav-link]'));
  const sections = Array.from(document.querySelectorAll('main section[id]'));
  const webTransition = document.getElementById('web-transition');

  let transitionTimer = null;
  const triggerWebTransition = () => {
    if (!webTransition || prefersReducedMotion) return;
    webTransition.classList.add('is-active');
    window.clearTimeout(transitionTimer);
    transitionTimer = window.setTimeout(() => {
      webTransition.classList.remove('is-active');
    }, 360);
  };

  const closeMobileNav = () => {
    if (!navMenu || !navToggle) return;
    navMenu.classList.remove('is-open');
    navToggle.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('nav-open');
  };

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const opening = !navMenu.classList.contains('is-open');
      navMenu.classList.toggle('is-open', opening);
      navToggle.classList.toggle('is-open', opening);
      navToggle.setAttribute('aria-expanded', String(opening));
      document.body.classList.toggle('nav-open', opening);
    });
  }

  allNavTriggers.forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || !href.startsWith('#')) return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      closeMobileNav();
      triggerWebTransition();
      target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
    });
  });

  const updateScrollUI = () => {
    const scrollY = window.scrollY || window.pageYOffset;
    if (header) {
      header.classList.toggle('scrolled', scrollY > 40);
    }
    if (scrollProgress) {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollProgress.style.transform = `scaleX(${Math.min(1, Math.max(0, scrollY / maxScroll))})`;
    }
    // Active nav highlight
    let currentId = sections[0]?.id || 'home';
    const offset = scrollY + window.innerHeight * 0.3;
    for (const sec of sections) {
      if (sec.offsetTop <= offset) currentId = sec.id;
    }
    navLinks.forEach((a) => {
      const active = a.getAttribute('href') === `#${currentId}`;
      a.classList.toggle('active', active);
    });
  };

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  /* ---------------------------------------------------------
     3. GLOBAL HTML5 CANVAS: PARTICLES, CURSOR TRAIL & WEB FX
     --------------------------------------------------------- */
  const fxCanvas = document.getElementById('fx-canvas');
  const fxCtx = fxCanvas ? fxCanvas.getContext('2d') : null;

  let fxWidth = 0;
  let fxHeight = 0;
  let fxPaused = false;
  const pointer = {
    x: window.innerWidth * 0.5,
    y: window.innerHeight * 0.5,
    vx: 0,
    vy: 0,
    active: false,
    speed: 0
  };

  const particles = [];
  const trailPoints = [];
  const webBursts = [];
  const looseStrands = [];
  let lastStrandTime = 0;

  const resizeFxCanvas = () => {
    if (!fxCanvas || !fxCtx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    fxWidth = window.innerWidth;
    fxHeight = window.innerHeight;
    fxCanvas.width = Math.floor(fxWidth * dpr);
    fxCanvas.height = Math.floor(fxHeight * dpr);
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const initParticles = () => {
    particles.length = 0;
    const count = window.innerWidth < 768 ? 22 : 44;
    for (let i = 0; i < count; i++) {
      const roll = Math.random();
      const color =
        roll < 0.22
          ? 'rgba(255, 56, 86, '
          : roll < 0.62
          ? 'rgba(54, 181, 255, '
          : 'rgba(214, 228, 255, ';
      particles.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: Math.random() * 1.9 + 0.6,
        vx: (Math.random() - 0.5) * 0.34,
        vy: -Math.random() * 0.42 - 0.08,
        alpha: Math.random() * 0.48 + 0.16,
        color,
        phase: Math.random() * Math.PI * 2
      });
    }
  };

  const spawnWebBurst = (x, y, options = {}) => {
    if (prefersReducedMotion || !fxCtx) return;
    const strands = options.strands || 9;
    const radius = options.radius || 72;
    const tint = options.tint || 'silver';
    const rays = [];
    for (let i = 0; i < strands; i++) {
      const angle = (Math.PI * 2 * i) / strands + (Math.random() - 0.5) * 0.28;
      rays.push({
        angle,
        len: radius * (0.65 + Math.random() * 0.55)
      });
    }
    webBursts.push({
      x,
      y,
      rays,
      age: 0,
      life: options.life || 0.72,
      tint
    });
    if (webBursts.length > 8) webBursts.shift();
  };

  const spawnCursorStrand = (x, y, vx, vy) => {
    if (prefersReducedMotion || !fxCtx) return;
    const mag = Math.hypot(vx, vy) || 1;
    const dirX = vx / mag;
    const dirY = vy / mag;
    const len = 46 + Math.random() * 58;
    looseStrands.push({
      x1: x,
      y1: y,
      x2: x + dirX * len + (Math.random() - 0.5) * 28,
      y2: y + dirY * len + (Math.random() - 0.5) * 28,
      cx: x + dirX * (len * 0.5) + (Math.random() - 0.5) * 22,
      cy: y + dirY * (len * 0.5) + (Math.random() - 0.5) * 22,
      age: 0,
      life: 0.55
    });
    if (looseStrands.length > 10) looseStrands.shift();
  };

  // Expose helper so the 3D spider click can trigger a web burst
  window.__spawnWebBurst = spawnWebBurst;

  const renderFx = (now) => {
    if (!fxCtx || fxPaused) return;
    fxCtx.clearRect(0, 0, fxWidth, fxHeight);

    const dt = 0.016;

    // 1. Floating atmospheric particles
    for (const p of particles) {
      p.x += p.vx + Math.sin(now * 0.0008 + p.phase) * 0.14;
      p.y += p.vy;
      if (p.y < -12) {
        p.y = fxHeight + 12;
        p.x = Math.random() * fxWidth;
      }
      if (p.x < -12) p.x = fxWidth + 12;
      if (p.x > fxWidth + 12) p.x = -12;

      const twinkle = 0.72 + Math.sin(now * 0.002 + p.phase) * 0.28;
      fxCtx.beginPath();
      fxCtx.fillStyle = `${p.color}${(p.alpha * twinkle).toFixed(3)})`;
      fxCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      fxCtx.fill();
    }

    // 2. Blue light cursor trail & faint silk ribbon (desktop only)
    if (isFinePointer && !prefersReducedMotion && trailPoints.length > 1) {
      for (let i = 1; i < trailPoints.length; i++) {
        const a = trailPoints[i - 1];
        const b = trailPoints[i];
        const progress = i / trailPoints.length;
        const lifeFade = Math.max(0, 1 - b.age / 0.34);
        const alpha = progress * lifeFade * 0.52;
        if (alpha <= 0.01) continue;
        fxCtx.beginPath();
        fxCtx.strokeStyle = `rgba(54, 181, 255, ${alpha.toFixed(3)})`;
        fxCtx.lineWidth = Math.max(0.6, progress * 2.4);
        fxCtx.moveTo(a.x, a.y);
        fxCtx.lineTo(b.x, b.y);
        fxCtx.stroke();
      }
      for (let i = trailPoints.length - 1; i >= 0; i--) {
        trailPoints[i].age += dt;
        if (trailPoints[i].age > 0.36) trailPoints.splice(i, 1);
      }
    }

    // 3. Occasional subtle silk strands shot while moving
    for (let i = looseStrands.length - 1; i >= 0; i--) {
      const s = looseStrands[i];
      s.age += dt;
      const t = s.age / s.life;
      if (t >= 1) {
        looseStrands.splice(i, 1);
        continue;
      }
      const alpha = (1 - t) * 0.42;
      fxCtx.beginPath();
      fxCtx.strokeStyle = `rgba(218, 232, 255, ${alpha.toFixed(3)})`;
      fxCtx.lineWidth = 0.9;
      fxCtx.moveTo(s.x1, s.y1);
      fxCtx.quadraticCurveTo(s.cx, s.cy, s.x2, s.y2);
      fxCtx.stroke();
    }

    // 4. Interactive web-shooter bursts
    for (let i = webBursts.length - 1; i >= 0; i--) {
      const b = webBursts[i];
      b.age += dt;
      const t = b.age / b.life;
      if (t >= 1) {
        webBursts.splice(i, 1);
        continue;
      }
      const extend = Math.min(1, t * 3.8);
      const alpha = (1 - t) * 0.58;
      const strokeBase =
        b.tint === 'red'
          ? `rgba(255, 76, 104, ${alpha.toFixed(3)})`
          : b.tint === 'blue'
          ? `rgba(88, 198, 255, ${alpha.toFixed(3)})`
          : `rgba(224, 236, 255, ${alpha.toFixed(3)})`;

      fxCtx.strokeStyle = strokeBase;
      fxCtx.lineWidth = 1.05;

      // Radial strands
      const tips = [];
      for (const ray of b.rays) {
        const tx = b.x + Math.cos(ray.angle) * ray.len * extend;
        const ty = b.y + Math.sin(ray.angle) * ray.len * extend;
        tips.push({ x: tx, y: ty, angle: ray.angle, len: ray.len * extend });
        fxCtx.beginPath();
        fxCtx.moveTo(b.x, b.y);
        fxCtx.lineTo(tx, ty);
        fxCtx.stroke();
      }

      // Cross silk rings connecting adjacent rays
      fxCtx.strokeStyle = `rgba(210, 228, 255, ${(alpha * 0.62).toFixed(3)})`;
      fxCtx.lineWidth = 0.75;
      const rings = [0.36, 0.66];
      for (const rFrac of rings) {
        fxCtx.beginPath();
        for (let k = 0; k < tips.length; k++) {
          const cur = tips[k];
          const px = b.x + Math.cos(cur.angle) * cur.len * rFrac;
          const py = b.y + Math.sin(cur.angle) * cur.len * rFrac;
          if (k === 0) fxCtx.moveTo(px, py);
          else fxCtx.lineTo(px, py);
        }
        fxCtx.closePath();
        fxCtx.stroke();
      }
    }

    requestAnimationFrame(renderFx);
  };

  if (fxCanvas && fxCtx) {
    resizeFxCanvas();
    initParticles();
    window.addEventListener('resize', () => {
      resizeFxCanvas();
      initParticles();
    });
    if (!prefersReducedMotion) {
      requestAnimationFrame(renderFx);
    } else {
      // Static subtle atmospheric stars once for reduced-motion preference
      renderFx(0);
      fxPaused = true;
    }
  }

  document.addEventListener('visibilitychange', () => {
    const hidden = document.hidden;
    fxPaused = hidden || prefersReducedMotion;
    if (!fxPaused && fxCtx) {
      requestAnimationFrame(renderFx);
    }
  });

  /* ---------------------------------------------------------
     4. CUSTOM ROBOTIC SPIDER CURSOR (DESKTOP ONLY)
     --------------------------------------------------------- */
  const spiderCursor = document.getElementById('spider-cursor');
  const cursorLegs = spiderCursor ? Array.from(spiderCursor.querySelectorAll('.cursor-leg')) : [];
  const enableCustomCursor = isFinePointer && !prefersReducedMotion && Boolean(spiderCursor);

  const cursorState = {
    x: window.innerWidth * 0.5,
    y: window.innerHeight * 0.5,
    angle: 0,
    phase: 0
  };

  if (enableCustomCursor) {
    document.body.classList.add('has-custom-cursor');

    const updateCursorLoop = () => {
      const dx = pointer.x - cursorState.x;
      const dy = pointer.y - cursorState.y;
      cursorState.x += dx * 0.28;
      cursorState.y += dy * 0.28;

      const moveDist = Math.hypot(dx, dy);
      if (moveDist > 0.6) {
        const targetAngle = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
        let diff = targetAngle - cursorState.angle;
        while (diff > 180) diff -= 360;
        while (diff < -180) diff += 360;
        cursorState.angle += diff * 0.16;
        cursorState.phase += moveDist * 0.12;
      }

      spiderCursor.style.transform = `translate3d(${(cursorState.x - 22).toFixed(1)}px, ${(cursorState.y - 22).toFixed(1)}px, 0) rotate(${cursorState.angle.toFixed(1)}deg)`;

      // Animate 8 mechanical legs subtly as spider moves
      const legAmp = Math.min(9, moveDist * 0.55 + 1.1);
      for (let i = 0; i < cursorLegs.length; i++) {
        const dir = i % 2 === 0 ? 1 : -1;
        const swing = Math.sin(cursorState.phase + i * 0.9) * legAmp * dir;
        cursorLegs[i].style.transform = `rotate(${swing.toFixed(1)}deg)`;
      }

      requestAnimationFrame(updateCursorLoop);
    };

    requestAnimationFrame(updateCursorLoop);

    document.addEventListener('pointerdown', (e) => {
      spiderCursor.classList.add('is-clicking');
      spawnWebBurst(e.clientX, e.clientY, {
        strands: 8,
        radius: 62,
        tint: Math.random() > 0.5 ? 'silver' : 'blue',
        life: 0.58
      });
    });

    document.addEventListener('pointerup', () => {
      spiderCursor.classList.remove('is-clicking');
    });

    document.addEventListener('mouseleave', () => {
      spiderCursor.classList.remove('is-visible');
    });

    document.addEventListener('mouseenter', () => {
      spiderCursor.classList.add('is-visible');
    });
  }

  // Track pointer globally for FX, cursor, and 3D spider
  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'touch') return;
      pointer.vx = e.clientX - pointer.x;
      pointer.vy = e.clientY - pointer.y;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.speed = Math.hypot(pointer.vx, pointer.vy);
      pointer.active = true;

      if (enableCustomCursor) {
        spiderCursor.classList.add('is-visible');
      }

      if (isFinePointer && !prefersReducedMotion) {
        trailPoints.push({ x: e.clientX, y: e.clientY, age: 0 });
        if (trailPoints.length > 22) trailPoints.shift();

        const now = performance.now();
        if (pointer.speed > 18 && now - lastStrandTime > 170) {
          lastStrandTime = now;
          spawnCursorStrand(e.clientX, e.clientY, pointer.vx, pointer.vy);
        }
      }
    },
    { passive: true }
  );

  // Interactive web-shooter burst on hover over interactive elements
  const webTargets = document.querySelectorAll('.web-target, a, button');
  webTargets.forEach((el) => {
    let lastBurst = 0;
    el.addEventListener('pointerenter', () => {
      if (!isFinePointer) return;
      if (enableCustomCursor) spiderCursor.classList.add('is-hovering');
      const now = performance.now();
      if (!prefersReducedMotion && now - lastBurst > 420) {
        lastBurst = now;
        const rect = el.getBoundingClientRect();
        const cx = Math.min(rect.right, Math.max(rect.left, pointer.x));
        const cy = Math.min(rect.bottom, Math.max(rect.top, pointer.y));
        spawnWebBurst(cx, cy, {
          strands: 7,
          radius: Math.min(70, Math.max(40, rect.height * 0.65)),
          tint: el.classList.contains('btn-primary') ? 'red' : 'blue',
          life: 0.56
        });
      }
    });
    el.addEventListener('pointerleave', () => {
      if (enableCustomCursor) spiderCursor.classList.remove('is-hovering');
    });
  });

  /* ---------------------------------------------------------
     5. THREE.JS — REALISTIC 3D HANGING MECHANICAL SPIDER
     --------------------------------------------------------- */
  const initHeroSpider3D = () => {
    const stage = document.getElementById('hero-spider-stage');
    const canvas = document.getElementById('hero-spider-canvas');
    const fallback = document.getElementById('hero-spider-fallback');
    if (!stage || !canvas) return;

    if (typeof window.THREE === 'undefined') {
      canvas.style.display = 'none';
      if (fallback) fallback.hidden = false;
      return;
    }

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance'
      });
    } catch {
      canvas.style.display = 'none';
      if (fallback) fallback.hidden = false;
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 60);
    camera.position.set(0, 0.05, 8.6);

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      const w = Math.max(240, rect.width);
      const h = Math.max(240, rect.height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    // Cinematic 3-point + red/blue rim lighting
    const ambient = new THREE.AmbientLight(0x1f2d4d, 0.9);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xdbe8ff, 1.45);
    keyLight.position.set(2.8, 5.2, 6.2);
    scene.add(keyLight);

    const redRim = new THREE.DirectionalLight(0xff1f42, 2.8);
    redRim.position.set(-5.2, -1.6, 2.6);
    scene.add(redRim);

    const blueRim = new THREE.DirectionalLight(0x009dff, 2.5);
    blueRim.position.set(5.4, 2.8, -1.4);
    scene.add(blueRim);

    const underFill = new THREE.PointLight(0xff2344, 1.6, 8);
    underFill.position.set(0, -1.8, 2.4);
    scene.add(underFill);

    // Materials — dark obsidian metallic titanium + glowing crimson accents
    const carapaceMat = new THREE.MeshStandardMaterial({
      color: 0x10141e,
      metalness: 0.9,
      roughness: 0.24
    });
    const darkSteelMat = new THREE.MeshStandardMaterial({
      color: 0x202838,
      metalness: 0.88,
      roughness: 0.32
    });
    const brightTrimMat = new THREE.MeshStandardMaterial({
      color: 0x6f82a3,
      metalness: 0.95,
      roughness: 0.18
    });
    const crimsonGlowMat = new THREE.MeshStandardMaterial({
      color: 0xff1f42,
      emissive: 0xff1436,
      emissiveIntensity: 2.2,
      roughness: 0.2,
      metalness: 0.2
    });
    const blueAccentMat = new THREE.MeshStandardMaterial({
      color: 0x00a6ff,
      emissive: 0x008cff,
      emissiveIntensity: 1.5,
      roughness: 0.22,
      metalness: 0.3
    });

    // Ceiling anchor at top of stage viewport
    const anchorPos = new THREE.Vector3(0, 3.65, 0);
    const ropeLength = 3.55;

    // Dynamic silk web rope (curved multi-segment line + lit volumetric silk core cylinder)
    const ropeSegments = 18;
    const ropePositions = new Float32Array((ropeSegments + 1) * 3);
    const ropeGeo = new THREE.BufferGeometry();
    ropeGeo.setAttribute('position', new THREE.BufferAttribute(ropePositions, 3));
    const ropeMat = new THREE.LineBasicMaterial({
      color: 0xe6f0ff,
      transparent: true,
      opacity: 0.85
    });
    const ropeLine = new THREE.Line(ropeGeo, ropeMat);
    scene.add(ropeLine);

    // Volumetric silk cylinder core so the web thread gleams visibly on all GPUs
    const ropeCoreGeo = new THREE.CylinderGeometry(0.012, 0.016, 1, 8, 1);
    ropeCoreGeo.translate(0, 0.5, 0);
    const ropeCoreMat = new THREE.MeshStandardMaterial({
      color: 0xe8f1ff,
      emissive: 0x3b6ea5,
      emissiveIntensity: 0.45,
      roughness: 0.3,
      metalness: 0.1,
      transparent: true,
      opacity: 0.82
    });
    const ropeCoreMesh = new THREE.Mesh(ropeCoreGeo, ropeCoreMat);
    scene.add(ropeCoreMesh);
    const _upAxis = new THREE.Vector3(0, 1, 0);
    const _ropeVec = new THREE.Vector3();

    // Subtle secondary sheen thread for thickness at normal display
    const ropeSheenGeo = new THREE.BufferGeometry();
    ropeSheenGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((ropeSegments + 1) * 3), 3));
    const ropeSheen = new THREE.Line(
      ropeSheenGeo,
      new THREE.LineBasicMaterial({ color: 0x5cc4ff, transparent: true, opacity: 0.32 })
    );
    scene.add(ropeSheen);

    // Ceiling anchor ring glint
    const anchorGlint = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xcbe2ff, transparent: true, opacity: 0.6 })
    );
    anchorGlint.position.copy(anchorPos);
    scene.add(anchorGlint);

    // Build Mechanical Spider Assembly (head facing down/forward as it hangs from abdomen spinneret)
    const spiderPivot = new THREE.Group();
    scene.add(spiderPivot);

    const spiderBody = new THREE.Group();
    // Hang slightly tilted forward so the camera sees its dramatic silhouette & glowing red eyes
    spiderBody.rotation.x = 0.22;
    spiderPivot.add(spiderBody);

    // Abdomen (upper armored segment connected to web thread)
    const abdomenGroup = new THREE.Group();
    abdomenGroup.position.set(0, 0.56, -0.14);
    spiderBody.add(abdomenGroup);

    const abdomenCore = new THREE.Mesh(new THREE.SphereGeometry(0.58, 28, 22), carapaceMat);
    abdomenCore.scale.set(0.86, 1.18, 0.76);
    abdomenGroup.add(abdomenCore);

    // Overlapping mechanical armor ribs on abdomen
    for (let i = -1; i <= 2; i++) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(0.42 - Math.abs(i) * 0.055, 0.036, 10, 28), darkSteelMat);
      rib.position.y = i * 0.19 - 0.06;
      rib.rotation.x = Math.PI * 0.48;
      rib.scale.set(1.06, 0.85, 1);
      abdomenGroup.add(rib);
    }

    // Sleek crimson mechanical hourglass emblem on abdomen front face
    const hourglassTop = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.2, 4), crimsonGlowMat);
    hourglassTop.position.set(0, 0.09, 0.425);
    hourglassTop.rotation.z = Math.PI;
    hourglassTop.rotation.y = Math.PI / 4;
    hourglassTop.scale.set(1, 1, 0.35);
    abdomenGroup.add(hourglassTop);

    const hourglassBot = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.2, 4), crimsonGlowMat);
    hourglassBot.position.set(0, -0.09, 0.425);
    hourglassBot.rotation.y = Math.PI / 4;
    hourglassBot.scale.set(1, 1, 0.35);
    abdomenGroup.add(hourglassBot);

    // Spinneret nozzle where web rope attaches
    const spinneret = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 0.18, 12), brightTrimMat);
    spinneret.position.set(0, 0.68, 0.02);
    abdomenGroup.add(spinneret);

    // Subtle blue reactor vent ring
    const ventRing = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.018, 8, 20), blueAccentMat);
    ventRing.position.set(0, 0.38, 0.32);
    ventRing.rotation.x = -0.5;
    abdomenGroup.add(ventRing);

    // Armored Waist Pedicel
    const pedicel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.28, 14), darkSteelMat);
    pedicel.position.set(0, -0.04, -0.06);
    spiderBody.add(pedicel);

    // Cephalothorax (lower head/chest housing glowing eyes & legs)
    const headGroup = new THREE.Group();
    headGroup.position.set(0, -0.36, 0.04);
    spiderBody.add(headGroup);

    const thorax = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 18), carapaceMat);
    thorax.scale.set(1.06, 0.96, 0.88);
    headGroup.add(thorax);

    const visorPlate = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.28, 0.2), darkSteelMat);
    visorPlate.position.set(0, -0.1, 0.3);
    visorPlate.rotation.x = 0.2;
    headGroup.add(visorPlate);

    // Two primary + four secondary glowing crimson robotic eyes
    const eyeSpecs = [
      { x: -0.125, y: -0.14, z: 0.39, r: 0.068 },
      { x: 0.125, y: -0.14, z: 0.39, r: 0.068 },
      { x: -0.24, y: -0.06, z: 0.34, r: 0.036 },
      { x: 0.24, y: -0.06, z: 0.34, r: 0.036 },
      { x: -0.19, y: 0.0, z: 0.35, r: 0.025 },
      { x: 0.19, y: 0.0, z: 0.35, r: 0.025 }
    ];
    const eyes = [];
    for (const e of eyeSpecs) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(e.r, 14, 14), crimsonGlowMat);
      eye.position.set(e.x, e.y, e.z);
      headGroup.add(eye);
      eyes.push(eye);
    }

    // Articulated metallic mandibles / pedipalps
    const pedipalps = [];
    [-1, 1].forEach((side) => {
      const palp = new THREE.Group();
      palp.position.set(side * 0.18, -0.34, 0.26);
      const seg = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.34, 8), brightTrimMat);
      seg.position.set(side * -0.04, -0.16, 0.04);
      seg.rotation.z = side * -0.36;
      seg.rotation.x = 0.2;
      palp.add(seg);
      headGroup.add(palp);
      pedipalps.push(palp);
    });

    // Helper to create one multi-jointed mechanical spider leg
    const createSegmentMesh = (len, rTop, rBot, mat) => {
      const geo = new THREE.CylinderGeometry(rTop, rBot, len, 10);
      geo.translate(0, len * 0.5, 0);
      return new THREE.Mesh(geo, mat);
    };

    // 8 Detailed Mechanical Legs (4 per side)
    const legs = [];
    const legConfigs = [
      // Front upper-swept legs (reaching up around abdomen)
      { y: 0.08, z: 0.12, yaw: 0.42, femurAng: 0.85, kneeAng: -1.15, fLen: 1.05, tLen: 1.32, s: 1 },
      // Mid-upper wide legs
      { y: -0.04, z: 0.06, yaw: 0.14, femurAng: 1.28, kneeAng: -1.48, fLen: 1.18, tLen: 1.48, s: 1 },
      // Mid-lower aggressive legs
      { y: -0.16, z: 0.0, yaw: -0.18, femurAng: 1.72, kneeAng: -1.32, fLen: 1.08, tLen: 1.38, s: 1 },
      // Lower dangling claw legs
      { y: -0.26, z: -0.06, yaw: -0.5, femurAng: 2.18, kneeAng: -1.05, fLen: 0.96, tLen: 1.25, s: 1 }
    ];

    legConfigs.forEach((cfg, idx) => {
      [-1, 1].forEach((side) => {
        const root = new THREE.Group();
        root.position.set(side * 0.34, cfg.y, cfg.z);
        root.rotation.y = side * cfg.yaw;
        headGroup.add(root);

        // Coxa ball joint
        const coxa = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), brightTrimMat);
        root.add(coxa);

        // Femur Pivot
        const femurPivot = new THREE.Group();
        femurPivot.rotation.z = side * -cfg.femurAng;
        femurPivot.rotation.x = 0.25 + idx * 0.08;
        root.add(femurPivot);

        const femur = createSegmentMesh(cfg.fLen, 0.042, 0.072, darkSteelMat);
        femurPivot.add(femur);

        // Decorative piston strut
        const armorBand = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.14, 10), carapaceMat);
        armorBand.position.y = cfg.fLen * 0.48;
        femurPivot.add(armorBand);

        // Knee Pivot with glowing actuator ring
        const kneePivot = new THREE.Group();
        kneePivot.position.y = cfg.fLen;
        kneePivot.rotation.z = side * -cfg.kneeAng;
        femurPivot.add(kneePivot);

        const kneeSphere = new THREE.Mesh(new THREE.SphereGeometry(0.064, 12, 12), brightTrimMat);
        kneePivot.add(kneeSphere);

        const kneeGlow = new THREE.Mesh(
          new THREE.TorusGeometry(0.068, 0.012, 8, 16),
          idx % 2 === 0 ? crimsonGlowMat : blueAccentMat
        );
        kneeGlow.rotation.x = Math.PI / 2;
        kneePivot.add(kneeGlow);

        // Tibia + tapered claw tarsus
        const tibia = createSegmentMesh(cfg.tLen, 0.014, 0.042, carapaceMat);
        kneePivot.add(tibia);

        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.22, 6), brightTrimMat);
        claw.position.y = cfg.tLen + 0.08;
        kneePivot.add(claw);

        legs.push({
          femurPivot,
          kneePivot,
          baseFemurZ: side * -cfg.femurAng,
          baseKneeZ: side * -cfg.kneeAng,
          side,
          phase: idx * 0.85 + (side > 0 ? 0 : Math.PI * 0.45)
        });
      });
    });

    // Pendulum Physics State
    const phys = {
      angleX: 0.06,
      angleZ: 0.04,
      velX: 0,
      velZ: 0,
      yaw: 0,
      yawVel: 0,
      dropOffset: 0,
      dropVel: 0,
      eyeFlare: 0,
      lastMouseX: 0,
      lastMouseY: 0,
      hasMoved: false,
      inside: false
    };

    const getStageNormalizedMouse = (clientX, clientY) => {
      const rect = stage.getBoundingClientRect();
      return {
        nx: ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1,
        ny: ((clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1,
        rect
      };
    };

    window.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType === 'touch') return;
        const { nx, ny, rect } = getStageNormalizedMouse(e.clientX, e.clientY);
        const inside =
          e.clientX >= rect.left - 80 &&
          e.clientX <= rect.right + 40 &&
          e.clientY >= rect.top &&
          e.clientY <= rect.bottom + 40;
        phys.inside = inside;

        if (!phys.hasMoved) {
          phys.lastMouseX = e.clientX;
          phys.lastMouseY = e.clientY;
          phys.hasMoved = true;
          return;
        }
        if (inside && !prefersReducedMotion) {
          const dvx = (e.clientX - phys.lastMouseX) / 90;
          const dvy = (e.clientY - phys.lastMouseY) / 90;
          const distFromSpider = Math.hypot(nx, ny - 0.05);
          if (distFromSpider < 1.15) {
            const strength = Math.max(0.15, 1 - distFromSpider * 0.72);
            phys.velZ += THREE.MathUtils.clamp(dvx * 0.22 * strength, -0.45, 0.45);
            phys.velX += THREE.MathUtils.clamp(-dvy * 0.14 * strength, -0.28, 0.28);
            phys.yawVel += THREE.MathUtils.clamp(dvx * 0.18 * strength, -0.35, 0.35);
          }
        }
        phys.lastMouseX = e.clientX;
        phys.lastMouseY = e.clientY;
      },
      { passive: true }
    );

    stage.addEventListener('pointerleave', () => {
      phys.inside = false;
    });

    stage.addEventListener('click', (e) => {
      if (prefersReducedMotion) return;
      const { nx } = getStageNormalizedMouse(e.clientX, e.clientY);
      // Dramatic pendulum recoil + vertical web bounce + red eye flare
      phys.velZ += (nx >= 0 ? -1 : 1) * 1.45;
      phys.velX += 0.65;
      phys.yawVel += (nx >= 0 ? 1 : -1) * 1.8;
      phys.dropVel += 1.6;
      phys.eyeFlare = 1.0;
      spawnWebBurst(e.clientX, e.clientY, {
        strands: 12,
        radius: 105,
        tint: 'red',
        life: 0.85
      });
    });

    const clock = new THREE.Clock();
    let elapsed = 0;

    const animateSpider = () => {
      requestAnimationFrame(animateSpider);
      if (document.hidden) return;

      const dt = Math.min(0.035, clock.getDelta());
      elapsed += dt;

      if (!prefersReducedMotion) {
        // Gentle idle breeze impulse
        const breezeZ = Math.sin(elapsed * 0.85) * 0.045;
        const breezeX = Math.cos(elapsed * 0.62) * 0.025;

        // Cursor "spider-sense" tracking when near
        let targetYaw = 0;
        if (phys.inside) {
          const { nx } = getStageNormalizedMouse(pointer.x, pointer.y);
          targetYaw = THREE.MathUtils.clamp(nx * 0.42, -0.45, 0.45);
        }

        // Pendulum restoring torque + damping
        const k = 9.2;
        const damp = 2.1;
        phys.velZ += (-k * (phys.angleZ - breezeZ) - damp * phys.velZ) * dt;
        phys.velX += (-k * (phys.angleX - breezeX) - damp * phys.velX) * dt;
        phys.angleZ = THREE.MathUtils.clamp(phys.angleZ + phys.velZ * dt, -0.58, 0.58);
        phys.angleX = THREE.MathUtils.clamp(phys.angleX + phys.velX * dt, -0.38, 0.38);

        // Yaw twist spring
        phys.yawVel += (-7.5 * (phys.yaw - targetYaw) - 2.6 * phys.yawVel) * dt;
        phys.yaw = THREE.MathUtils.clamp(phys.yaw + phys.yawVel * dt, -0.95, 0.95);

        // Vertical silk elasticity bounce
        phys.dropVel += (-26 * phys.dropOffset - 4.2 * phys.dropVel) * dt;
        phys.dropOffset = THREE.MathUtils.clamp(phys.dropOffset + phys.dropVel * dt, -0.35, 0.95);

        // Eye glow pulse + click flare
        phys.eyeFlare = Math.max(0, phys.eyeFlare - dt * 1.4);
        crimsonGlowMat.emissiveIntensity = 2.1 + Math.sin(elapsed * 2.4) * 0.35 + phys.eyeFlare * 2.8;
        underFill.intensity = 1.5 + phys.eyeFlare * 2.2;

        // Subtle living leg micro-twitches + pedipalp breathing
        const excitement = Math.min(1, Math.abs(phys.velZ) * 1.6 + phys.eyeFlare);
        for (const leg of legs) {
          const twitch = Math.sin(elapsed * (1.8 + excitement * 2.6) + leg.phase) * (0.045 + excitement * 0.09);
          leg.femurPivot.rotation.z = leg.baseFemurZ + twitch * leg.side;
          leg.kneePivot.rotation.z = leg.baseKneeZ - twitch * 0.85 * leg.side;
        }
        pedipalps.forEach((p, idx) => {
          p.rotation.x = Math.sin(elapsed * 2.2 + idx * Math.PI) * 0.1;
        });
      }

      // Compute spider world position from pendulum angles
      const curLen = ropeLength + phys.dropOffset;
      const sx = anchorPos.x + Math.sin(phys.angleZ) * curLen;
      const sz = anchorPos.z + Math.sin(phys.angleX) * curLen;
      const sy = anchorPos.y - Math.cos(phys.angleZ) * Math.cos(phys.angleX) * curLen;

      spiderPivot.position.set(sx, sy, sz);
      spiderPivot.rotation.z = phys.angleZ * 0.92;
      spiderPivot.rotation.x = -phys.angleX * 0.65;
      spiderPivot.rotation.y = phys.yaw;

      // Spinneret world offset where silk attaches
      const attachPoint = new THREE.Vector3(0, 1.24, -0.06);
      attachPoint.applyEuler(spiderPivot.rotation);
      attachPoint.add(spiderPivot.position);

      // Update curved web rope vertices with slight mid-bow lag
      const posArr = ropeGeo.attributes.position.array;
      const sheenArr = ropeSheenGeo.attributes.position.array;
      const bowX = -phys.velZ * 0.14;
      const bowZ = phys.velX * 0.08;
      for (let i = 0; i <= ropeSegments; i++) {
        const t = i / ropeSegments;
        const arc = Math.sin(t * Math.PI);
        const px = THREE.MathUtils.lerp(anchorPos.x, attachPoint.x, t) + bowX * arc;
        const py = THREE.MathUtils.lerp(anchorPos.y, attachPoint.y, t);
        const pz = THREE.MathUtils.lerp(anchorPos.z, attachPoint.z, t) + bowZ * arc;
        const k = i * 3;
        posArr[k] = px;
        posArr[k + 1] = py;
        posArr[k + 2] = pz;
        sheenArr[k] = px + 0.012;
        sheenArr[k + 1] = py;
        sheenArr[k + 2] = pz;
      }
      ropeGeo.attributes.position.needsUpdate = true;
      ropeSheenGeo.attributes.position.needsUpdate = true;

      // Orient & stretch volumetric silk core cylinder from ceiling anchor to spinneret
      _ropeVec.subVectors(anchorPos, attachPoint);
      const dist = _ropeVec.length();
      if (dist > 0.01) {
        ropeCoreMesh.position.copy(attachPoint);
        ropeCoreMesh.scale.set(1, dist, 1);
        ropeCoreMesh.quaternion.setFromUnitVectors(_upAxis, _ropeVec.normalize());
      }

      renderer.render(scene, camera);
    };

    animateSpider();
  };

  /* ---------------------------------------------------------
     6. 3D CARD TILT INTERACTION (DESKTOP)
     --------------------------------------------------------- */
  const initTiltCards = () => {
    if (!isFinePointer || prefersReducedMotion) return;
    const cards = document.querySelectorAll('.tilt-card');
    cards.forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        const rotY = x * 10;
        const rotX = -y * 8;
        card.style.transform = `perspective(900px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  };

  /* ---------------------------------------------------------
     7. GSAP CINEMATIC SCROLL & PARALLAX ANIMATIONS
     --------------------------------------------------------- */
  const initGsapAnimations = () => {
    if (prefersReducedMotion || typeof window.gsap === 'undefined') return;
    const { gsap } = window;
    if (window.ScrollTrigger) {
      gsap.registerPlugin(window.ScrollTrigger);
    }

    // Hero entrance stagger
    gsap.from('.hero-reveal', {
      y: 28,
      opacity: 0,
      duration: 0.85,
      stagger: 0.09,
      delay: 0.55,
      ease: 'power3.out',
      clearProps: 'transform,opacity'
    });

    // NYC Skyline subtle parallax
    if (window.ScrollTrigger) {
      gsap.to('.hero-skyline-img', {
        yPercent: 14,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero-section',
          start: 'top top',
          end: 'bottom top',
          scrub: true
        }
      });

      // Timeline web strand fills as user scrolls
      document.querySelectorAll('.timeline').forEach((tl) => {
        const fill = tl.querySelector('.timeline-strand-fill');
        if (!fill) return;
        gsap.fromTo(
          fill,
          { scaleY: 0.06 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: tl,
              start: 'top 78%',
              end: 'bottom 58%',
              scrub: 0.6
            }
          }
        );
      });

      // Section reveals
      gsap.utils.toArray('.reveal-up').forEach((el) => {
        gsap.from(el, {
          y: 34,
          opacity: 0,
          duration: 0.72,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true
          }
        });
      });

      gsap.utils.toArray('.reveal-left').forEach((el) => {
        gsap.from(el, {
          x: -36,
          opacity: 0,
          duration: 0.8,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 84%',
            once: true
          }
        });
      });

      gsap.utils.toArray('.reveal-right').forEach((el) => {
        gsap.from(el, {
          x: 36,
          opacity: 0,
          duration: 0.8,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 84%',
            once: true
          }
        });
      });
    }
  };

  /* ---------------------------------------------------------
     8. MODALS (RESUME SUMMARY & CERTIFICATE PREVIEW)
     --------------------------------------------------------- */
  const modal = document.getElementById('info-modal');
  const modalBody = document.getElementById('modal-body');
  const modalClose = document.getElementById('modal-close');
  let lastFocusedEl = null;

  const openModal = (htmlContent) => {
    if (!modal || !modalBody) return;
    lastFocusedEl = document.activeElement;
    modalBody.innerHTML = htmlContent;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    modalClose?.focus();
  };

  const closeModal = () => {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  };

  modalClose?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
      closeMobileNav();
    }
  });

  // Resume Download / Verified Summary Modal
  const openResumeBtn = document.getElementById('open-resume-btn');
  openResumeBtn?.addEventListener('click', () => {
    openModal(`
      <h3 id="modal-title">Prem Sathiyamoorthi S.</h3>
      <div class="modal-meta">UI/UX DESIGNER &amp; WEB DEVELOPER &middot; CHENNAI</div>
      <p>
        <strong>Email:</strong> premsubramaniyan1@gmail.com<br />
        <strong>Phone:</strong> 9698548696<br />
        <strong>LinkedIn:</strong> linkedin.com/in/prem-subramanian-108b40254
      </p>
      <div class="modal-resume-block">
        <h4>Education</h4>
        <ul>
          <li>M.Sc. Computer Science — Vels University, Pallavaram (2026 | CGPA: 6.70)</li>
          <li>B.Sc. Computer Science — Vels University, Pallavaram (2024 | CGPA: 6.50)</li>
          <li>HSC — Annai Abirami Matriculation HSS (2021 | 88%)</li>
          <li>SSLC — Annai Abirami Matriculation HSS (2019 | 74%)</li>
        </ul>
      </div>
      <div class="modal-resume-block">
        <h4>Internships &amp; Training</h4>
        <ul>
          <li>Web/App Development Internship — Thirumoolar IT Solution, Chennai</li>
          <li>SQL Internship — Training conducted by Vijay Nehru on Prime Solution</li>
          <li>Web Development Training — Corizo (Ongoing)</li>
        </ul>
      </div>
      <div class="modal-resume-block">
        <h4>Verified Technical Skills</h4>
        <ul>
          <li>Programming: Java &nbsp;|&nbsp; Web: HTML &nbsp;|&nbsp; Databases: MySQL, DBMS &nbsp;|&nbsp; BI: Power BI</li>
        </ul>
      </div>
      <div class="modal-resume-block">
        <h4>Certifications &amp; Achievements</h4>
        <ul>
          <li>SQL Internship Certification (Prime Solution)</li>
          <li>Shotokan Association India</li>
          <li>Yoga World Records Certification (Maragatham Yogalayam)</li>
          <li>South India Karate Tournament (Traditional Shotokan Association India)</li>
        </ul>
      </div>
      <p style="margin-top:14px;font-size:0.82rem;color:#7f93b5;">
        Tip: To offer a direct PDF file download, place your resume PDF in <code>assets/resume.pdf</code> and link it directly. You can also save this verified summary as a PDF using the button below.
      </p>
      <div class="modal-actions">
        <button type="button" class="btn btn-primary web-target" id="print-resume-btn">Print / Save as PDF</button>
      </div>
    `);
    document.getElementById('print-resume-btn')?.addEventListener('click', () => window.print());
  });

  // Certificate Preview Modal
  document.querySelectorAll('.cert-view-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.cert-card');
      if (!card) return;
      const title = card.dataset.certTitle || 'Certificate';
      const issuer = card.dataset.certIssuer || '';
      const status = card.dataset.certStatus || '';
      const isOngoing = status.toLowerCase().includes('ongoing');

      openModal(`
        <h3 id="modal-title">${title}</h3>
        <div class="modal-meta">${status.toUpperCase()}</div>
        <p><strong>Issued / Conducted by:</strong> ${issuer}</p>
        <p>
          ${
            isOngoing
              ? 'This web development training at Corizo is currently ongoing. Once completed, attach the issued certificate image or PDF to display it directly here.'
              : 'No document image or PDF has been attached yet. Add your scanned certificate file inside the <code>assets/</code> folder and link it on this card to enable instant preview.'
          }
        </p>
      `);
    });
  });

  /* ---------------------------------------------------------
     9. CONTACT FORM VALIDATION & HONEST SUBMISSION
     --------------------------------------------------------- */
  const contactForm = document.getElementById('contact-form');
  const formFeedback = document.getElementById('form-feedback');

  if (contactForm) {
    const fields = {
      name: { el: document.getElementById('contact-name'), err: document.getElementById('err-name') },
      email: { el: document.getElementById('contact-email'), err: document.getElementById('err-email') },
      subject: { el: document.getElementById('contact-subject'), err: document.getElementById('err-subject') },
      message: { el: document.getElementById('contact-message'), err: document.getElementById('err-message') }
    };

    const setFieldError = (field, msg) => {
      field.el.classList.toggle('invalid', Boolean(msg));
      field.err.textContent = msg;
    };

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      let valid = true;

      const nameVal = fields.name.el.value.trim();
      const emailVal = fields.email.el.value.trim();
      const subjectVal = fields.subject.el.value.trim();
      const messageVal = fields.message.el.value.trim();

      if (nameVal.length < 2) {
        setFieldError(fields.name, 'Please enter your name.');
        valid = false;
      } else {
        setFieldError(fields.name, '');
      }

      if (!emailRegex.test(emailVal)) {
        setFieldError(fields.email, 'Please enter a valid email address.');
        valid = false;
      } else {
        setFieldError(fields.email, '');
      }

      if (subjectVal.length < 3) {
        setFieldError(fields.subject, 'Please add a short subject.');
        valid = false;
      } else {
        setFieldError(fields.subject, '');
      }

      if (messageVal.length < 10) {
        setFieldError(fields.message, 'Please enter a message (at least 10 characters).');
        valid = false;
      } else {
        setFieldError(fields.message, '');
      }

      if (!valid) {
        formFeedback.hidden = false;
        formFeedback.classList.add('error');
        formFeedback.textContent = 'Please correct the highlighted fields before sending.';
        return;
      }

      const endpoint = (contactForm.dataset.formEndpoint || '').trim();

      // If Prem later configures a real form service (e.g. Formspree), POST genuinely
      if (endpoint) {
        try {
          const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ name: nameVal, email: emailVal, subject: subjectVal, message: messageVal })
          });
          if (!res.ok) throw new Error('Submission failed');
          formFeedback.hidden = false;
          formFeedback.classList.remove('error');
          formFeedback.textContent = 'Message sent successfully. Thank you for reaching out!';
          contactForm.reset();
        } catch {
          formFeedback.hidden = false;
          formFeedback.classList.add('error');
          formFeedback.textContent = 'Could not send message via the configured service. Please email premsubramaniyan1@gmail.com directly.';
        }
        return;
      }

      // Honest fallback when no backend endpoint is configured: open mailto draft + copy button
      const composedBody = `Name: ${nameVal}\nEmail: ${emailVal}\n\n${messageVal}`;
      const mailtoHref = `mailto:premsubramaniyan1@gmail.com?subject=${encodeURIComponent(subjectVal)}&body=${encodeURIComponent(composedBody)}`;

      formFeedback.hidden = false;
      formFeedback.classList.remove('error');
      formFeedback.innerHTML =
        'No backend form endpoint is configured, so your message was <strong>not</strong> submitted to a server. Your email client should open with this draft ready to send to <strong>premsubramaniyan1@gmail.com</strong>. ' +
        '<button type="button" id="copy-draft-btn" style="margin-left:6px;text-decoration:underline;background:none;border:none;color:#7fd4ff;cursor:pointer;font-weight:600;">Copy Message</button>';

      const copyBtn = document.getElementById('copy-draft-btn');
      copyBtn?.addEventListener('click', () => {
        navigator.clipboard?.writeText(`Subject: ${subjectVal}\n${composedBody}`).then(() => {
          copyBtn.textContent = 'Copied!';
        });
      });

      window.location.href = mailtoHref;
    });
  }

  /* ---------------------------------------------------------
     10. BOOTSTRAP AFTER DEFERRED SCRIPTS LOAD
     --------------------------------------------------------- */
  const initAll = () => {
    initHeroSpider3D();
    initTiltCards();
    initGsapAnimations();
  };

  if (document.readyState === 'complete') {
    initAll();
  } else {
    window.addEventListener('load', initAll);
  }
})();
