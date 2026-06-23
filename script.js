/* ============================================
   INVITACIÓN NOCHE ESTRELLADA - JavaScript
   Canvas de Van Gogh + Luciérnagas + Scroll Reveal
   ============================================ */

(function () {
  'use strict';

  // ── Canvas de Fondo: Cielo Estrellado ──
  const bgCanvas = document.getElementById('vangogh-canvas');
  const bgCtx = bgCanvas.getContext('2d');

  // ── Canvas de Luciérnagas ──
  const ffCanvas = document.getElementById('fireflies-canvas');
  const ffCtx = ffCanvas.getContext('2d');

  let width, height;
  let stars = [];
  let swirls = [];
  let fireflies = [];

  // ────────────────────────────────────────
  //  RESIZE
  // ────────────────────────────────────────
  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    bgCanvas.width = width;
    bgCanvas.height = height;
    ffCanvas.width = width;
    ffCanvas.height = height;
    initStarfield();
    initFireflies();
  }

  // ────────────────────────────────────────
  //  ESTRELLAS (Van Gogh style)
  // ────────────────────────────────────────
  class Star {
    constructor(x, y, r, isLuna) {
      this.x = x !== undefined ? x : Math.random() * width;
      this.y = y !== undefined ? y : Math.random() * height * 0.7;
      this.r = r || (Math.random() * 3 + 2);
      this.isLuna = isLuna || false;
      this.angle = Math.random() * Math.PI * 2;
      this.speed = Math.random() * 0.015 + 0.005;
      this.haloPhase = Math.random() * Math.PI * 2;
    }

    draw(ctx) {
      this.angle += this.speed;
      this.haloPhase += this.speed * 0.7;
      const pulse = Math.sin(this.angle) * (this.isLuna ? 5 : 2);
      const haloPulse = Math.sin(this.haloPhase) * 1.5;

      // Halos concéntricos (pinceladas circulares)
      ctx.save();
      ctx.globalAlpha = 0.08 + Math.sin(this.haloPhase) * 0.04;
      ctx.strokeStyle = '#fdd835';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([3, 5]);

      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r * 3 + pulse + haloPulse, 0, Math.PI * 2);
      ctx.stroke();

      if (this.isLuna || this.r > 3) {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r * 5 + pulse * 1.5, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.setLineDash([]);
      ctx.globalAlpha = 1;

      // Glow exterior
      const glowRadius = this.r * (this.isLuna ? 8 : 4);
      const glow = ctx.createRadialGradient(
        this.x, this.y, 0,
        this.x, this.y, glowRadius + pulse
      );
      glow.addColorStop(0, this.isLuna ? 'rgba(255, 235, 59, 0.3)' : 'rgba(255, 255, 255, 0.15)');
      glow.addColorStop(0.4, this.isLuna ? 'rgba(253, 216, 53, 0.1)' : 'rgba(255, 255, 255, 0.05)');
      glow.addColorStop(1, 'transparent');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(this.x, this.y, glowRadius + pulse, 0, Math.PI * 2);
      ctx.fill();

      // Núcleo brillante
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r + pulse * 0.3, 0, Math.PI * 2);
      ctx.fillStyle = this.isLuna ? '#ffeb3b' : '#ffffff';
      ctx.fill();

      ctx.restore();
    }
  }

  // ────────────────────────────────────────
  //  REMOLINOS (Brushstrokes)
  // ────────────────────────────────────────
  class Swirl {
    constructor() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.len = Math.random() * 80 + 40;
      this.angle = Math.random() * Math.PI;
      this.speed = Math.random() * 0.003 + 0.001;
      this.amplitude = Math.random() * 20 + 10;
      this.color = Math.random() > 0.5
        ? 'rgba(143, 169, 196, 0.08)'
        : 'rgba(22, 54, 92, 0.12)';
    }

    draw(ctx) {
      this.angle += this.speed;
      ctx.save();
      ctx.strokeStyle = this.color;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([8, 10]);
      ctx.lineCap = 'round';

      ctx.beginPath();
      ctx.moveTo(this.x, this.y);
      ctx.quadraticCurveTo(
        this.x + this.len * 0.5,
        this.y + Math.sin(this.angle) * this.amplitude,
        this.x + this.len,
        this.y + Math.cos(this.angle) * 5
      );
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
  }

  // ────────────────────────────────────────
  //  LUCIÉRNAGAS (Fireflies) ✨
  // ────────────────────────────────────────
  class Firefly {
    constructor() {
      this.reset(true);
    }

    reset(initial) {
      this.x = Math.random() * width;
      this.y = initial ? Math.random() * height : -20 - Math.random() * 100;

      // Velocidades
      this.vy = Math.random() * 0.4 + 0.15;           // Caída lenta
      this.vx = (Math.random() - 0.5) * 0.3;           // Drift lateral
      this.wobbleSpeed = Math.random() * 0.02 + 0.01;   // Velocidad de oscilación
      this.wobbleAmp = Math.random() * 30 + 15;         // Amplitud lateral

      // Brillo
      this.glowPhase = Math.random() * Math.PI * 2;
      this.glowSpeed = Math.random() * 0.03 + 0.01;     // Velocidad de brillo
      this.maxAlpha = Math.random() * 0.6 + 0.4;
      this.radius = Math.random() * 2.5 + 1;

      // Color
      const hue = 45 + Math.random() * 15; // Amarillo cálido
      this.color = `hsl(${hue}, 90%, 65%)`;
      this.glowColor = `hsla(${hue}, 100%, 70%,`;

      this.wobbleOffset = Math.random() * Math.PI * 2;
      this.life = 0;
    }

    update() {
      this.life++;
      this.glowPhase += this.glowSpeed;

      // Movimiento: caída + oscilación suave
      this.y += this.vy;
      this.x += this.vx + Math.sin(this.life * this.wobbleSpeed + this.wobbleOffset) * 0.3;

      // Reciclar al salir de pantalla
      if (this.y > height + 50 || this.x < -50 || this.x > width + 50) {
        this.reset(false);
      }
    }

    draw(ctx) {
      // Calcular brillo (encendido/apagado como luciérnaga real)
      const glowCycle = Math.sin(this.glowPhase);
      const alpha = Math.max(0, glowCycle) * this.maxAlpha;

      if (alpha < 0.02) return; // No dibujar si está apagada

      ctx.save();
      ctx.globalAlpha = alpha;

      // Glow exterior grande (aura)
      const auraSize = this.radius * 12;
      const aura = ctx.createRadialGradient(
        this.x, this.y, 0,
        this.x, this.y, auraSize
      );
      aura.addColorStop(0, this.glowColor + '0.3)');
      aura.addColorStop(0.3, this.glowColor + '0.1)');
      aura.addColorStop(1, this.glowColor + '0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(this.x, this.y, auraSize, 0, Math.PI * 2);
      ctx.fill();

      // Glow medio
      const midGlow = this.radius * 5;
      const mid = ctx.createRadialGradient(
        this.x, this.y, 0,
        this.x, this.y, midGlow
      );
      mid.addColorStop(0, this.glowColor + '0.6)');
      mid.addColorStop(0.5, this.glowColor + '0.15)');
      mid.addColorStop(1, this.glowColor + '0)');
      ctx.fillStyle = mid;
      ctx.beginPath();
      ctx.arc(this.x, this.y, midGlow, 0, Math.PI * 2);
      ctx.fill();

      // Núcleo sólido
      ctx.globalAlpha = Math.min(1, alpha * 1.5);
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.fill();

      // Destello central blanco
      ctx.globalAlpha = alpha * 0.8;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius * 0.4, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();

      ctx.restore();
    }
  }

  // ────────────────────────────────────────
  //  INICIALIZACIÓN
  // ────────────────────────────────────────
  function initStarfield() {
    stars = [];
    swirls = [];

    const totalStars = Math.max(10, Math.floor(width / 30));
    const totalSwirls = Math.max(8, Math.floor(width / 20));

    for (let i = 0; i < totalSwirls; i++) swirls.push(new Swirl());
    for (let i = 0; i < totalStars; i++) stars.push(new Star());

    // Luna de Van Gogh (esquina superior derecha)
    stars.push(new Star(width * 0.82, height * 0.12, 10, true));
  }

  function initFireflies() {
    fireflies = [];
    const total = Math.max(15, Math.min(50, Math.floor(width / 12)));
    for (let i = 0; i < total; i++) {
      fireflies.push(new Firefly());
    }
  }

  // ────────────────────────────────────────
  //  LOOP DE ANIMACIÓN
  // ────────────────────────────────────────
  function animate() {
    // ── Fondo (cielo) ──
    bgCtx.clearRect(0, 0, width, height);
    const gradient = bgCtx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, 'rgba(6, 17, 38, 0.6)');
    gradient.addColorStop(0.4, 'rgba(11, 29, 58, 0.6)');
    gradient.addColorStop(0.75, 'rgba(19, 45, 82, 0.6)');
    gradient.addColorStop(1, 'rgba(22, 54, 92, 0.6)');
    bgCtx.fillStyle = gradient;
    bgCtx.fillRect(0, 0, width, height);

    swirls.forEach(s => s.draw(bgCtx));
    stars.forEach(s => s.draw(bgCtx));

    // ── Luciérnagas (canvas separado) ──
    ffCtx.clearRect(0, 0, width, height);
    fireflies.forEach(f => {
      f.update();
      f.draw(ffCtx);
    });

    requestAnimationFrame(animate);
  }

  // ────────────────────────────────────────
  //  SCROLL REVEAL (IntersectionObserver)
  // ────────────────────────────────────────
  function initScrollReveal() {
    const reveals = document.querySelectorAll('.reveal');
    if (!reveals.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, {
      threshold: 0.15,
      rootMargin: '0px 0px -40px 0px'
    });

    reveals.forEach(el => observer.observe(el));
  }

  // ────────────────────────────────────────
  //  SMOOTH SCROLL: Botón "Descubrir"
  // ────────────────────────────────────────
  function initDiscoverButton() {
    const scrollHint = document.querySelector('.hero__scroll-hint');
    const invitationSection = document.getElementById('invitation');

    if (!scrollHint || !invitationSection) return;

    scrollHint.addEventListener('click', function () {
      const targetPosition = invitationSection.getBoundingClientRect().top + window.pageYOffset;
      const startPosition = window.pageYOffset;
      const distance = targetPosition - startPosition;
      const duration = 1200; // ms — duración elegante
      let startTime = null;

      // Easing: easeInOutCubic para movimiento suave y premium
      function easeInOutCubic(t) {
        return t < 0.5
          ? 4 * t * t * t
          : 1 - Math.pow(-2 * t + 2, 3) / 2;
      }

      function scrollAnimation(currentTime) {
        if (startTime === null) startTime = currentTime;
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = easeInOutCubic(progress);

        window.scrollTo(0, startPosition + distance * eased);

        if (progress < 1) {
          requestAnimationFrame(scrollAnimation);
        }
      }

      requestAnimationFrame(scrollAnimation);
    });
  }

  // ────────────────────────────────────────
  //  INIT
  // ────────────────────────────────────────
  window.addEventListener('resize', resize);
  resize();
  animate();

  // Esperar a que el DOM esté listo para IntersectionObserver y botón Descubrir
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      initScrollReveal();
      initDiscoverButton();
    });
  } else {
    initScrollReveal();
    initDiscoverButton();
  }

})();
