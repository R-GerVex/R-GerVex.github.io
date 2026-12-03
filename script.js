// === 1. ФОН-СОЗВЕЗДИЯ (CANVAS) ===
const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');
let particles = [];
const mouse = { x: null, y: null, radius: 140 };

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

window.addEventListener('mousemove', (e) => {
  mouse.x = e.x;
  mouse.y = e.y;
});

class Particle {
  constructor() {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.vx = (Math.random() - 0.5) * 0.45;
    this.vy = (Math.random() - 0.5) * 0.45;
    this.size = Math.random() * 1.6 + 0.8;
  }
  update() {
    this.x += this.vx;
    this.y += this.vy;
    if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
    if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
  }
  draw() {
    ctx.fillStyle = 'rgba(212, 175, 55, 0.65)';
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

function initParticles() {
  particles = [];
  const count = Math.min(Math.floor((canvas.width * canvas.height) / 13500), 95);
  for (let i = 0; i < count; i++) particles.push(new Particle());
}

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < particles.length; i++) {
    particles[i].update();
    particles[i].draw();
    for (let j = i + 1; j < particles.length; j++) {
      const dist = Math.hypot(particles[i].x - particles[j].x, particles[i].y - particles[j].y);
      if (dist < 130) {
        ctx.strokeStyle = `rgba(212, 175, 55, ${0.18 * (1 - dist / 130)})`;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.stroke();
      }
    }
    if (mouse.x !== null) {
      const distMouse = Math.hypot(particles[i].x - mouse.x, particles[i].y - mouse.y);
      if (distMouse < mouse.radius) {
        ctx.strokeStyle = `rgba(212, 175, 55, ${0.38 * (1 - distMouse / mouse.radius)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.stroke();
      }
    }
  }
  requestAnimationFrame(animateParticles);
}
initParticles();
animateParticles();

// === 2. ЭФФЕКТ ДЕКОДИРОВАНИЯ ЗАГОЛОВКА ===
const scrambleEl = document.querySelector('.scramble-title');
const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#*@%';
function runScramble(element) {
  const targetText = element.dataset.value;
  let iteration = 0;
  const interval = setInterval(() => {
    element.innerText = targetText.split('').map((letter, index) => {
      if (letter === ' ' || letter === '/') return letter;
      if (index < iteration) return targetText[index];
      return chars[Math.floor(Math.random() * chars.length)];
    }).join('');
    if (iteration >= targetText.length) clearInterval(interval);
    iteration += 1 / 2;
  }, 30);
}
if (scrambleEl) {
  runScramble(scrambleEl);
  scrambleEl.addEventListener('mouseenter', () => runScramble(scrambleEl));
}

// === 3. ФИЛЬТРАЦИЯ ПРОЕКТОВ ===
const filterBtns = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card');
filterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    filterBtns.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;
    projectCards.forEach((card) => {
      if (filter === 'all' || card.dataset.status === filter) card.classList.remove('hidden');
      else card.classList.add('hidden');
    });
  });
});

// === 4. 3D-НАКЛОН КАРТОЧЕК (TILT) ===
document.querySelectorAll('.tilt-card').forEach((card) => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const rotateX = (((e.clientY - rect.top) / rect.height) - 0.5) * -10;
    const rotateY = (((e.clientX - rect.left) / rect.width) - 0.5) * 10;
    card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = 'perspective(800px) rotateX(0) rotateY(0) translateY(0)';
  });
});
// === 5. КОПИРОВАНИЕ ПОЧТЫ + TOAST ===
const copyBtn = document.getElementById('copy-email');
const toast = document.getElementById('toast');
if (copyBtn) {
  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(copyBtn.dataset.email).then(() => {
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 2500);
    });
  });
}

// === 6. СКРОЛЛ-ПАРАЛЛАКС ЗМЕЙКИ (HERO, ARSENAL, ROADMAP, DAVID) ===
const scrollBgs = document.querySelectorAll('.parallax-scroll');
window.addEventListener('scroll', () => {
  scrollBgs.forEach((bg) => {
    const parent = bg.parentElement;
    const rect = parent.getBoundingClientRect();
    const speed = parseFloat(bg.dataset.speed) || 0.14;
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      const offset = (window.innerHeight - rect.top) * speed;
      bg.style.transform = `translate3d(0, ${offset - 35}px, 0) scale(1.06)`;
    }
  });
}, { passive: true });

// === 7. ФРЕСКА: ВСПЫШКА ПО КЛИКУ НА КНОПКУ И МЕДЛЕННЫЙ ВЫЛЕТ СОЦСЕТЕЙ ===
const frescoStage = document.getElementById('fresco-parallax');
const frescoImg = document.getElementById('fresco-img');
const frescoSpark = document.getElementById('fresco-spark');
const sparkFlash = document.getElementById('spark-flash');
const connectCards = document.getElementById('connect-cards');

function triggerConnectionSpark() {
  if (!sparkFlash || !connectCards || !frescoStage) return;

  sparkFlash.classList.remove('boom');
  void sparkFlash.offsetWidth;
  sparkFlash.classList.add('boom');

  frescoStage.classList.add('ignited');
  connectCards.classList.add('ignited');

  const label = frescoSpark.querySelector('.spark-label');
  if (label) {
    label.textContent = '[ CONNECTION IGNITED ]';
  }
}

if (frescoSpark) {
  frescoSpark.addEventListener('click', triggerConnectionSpark);
}

if (frescoStage && frescoImg && frescoSpark) {
  frescoStage.addEventListener('mousemove', (e) => {
    const rect = frescoStage.getBoundingClientRect();
    const normX = (e.clientX - rect.left) / rect.width - 0.5;
    const normY = (e.clientY - rect.top) / rect.height - 0.5;
    const baseScale = frescoStage.classList.contains('ignited') ? 1.02 : 1.06;
    frescoImg.style.transform = `scale(${baseScale}) translate3d(${normX * -24}px, ${normY * -16}px, 0)`;
    frescoSpark.style.transform = `translate(calc(-50% + ${normX * 18}px), calc(-50% + ${normY * 14}px))`;
  });

  frescoStage.addEventListener('mouseleave', () => {
    const baseScale = frescoStage.classList.contains('ignited') ? 1.01 : 1.06;
    frescoImg.style.transform = `scale(${baseScale}) translate3d(0, 0, 0)`;
    frescoSpark.style.transform = 'translate(-50%, -50%)';
  });
}

// === 8. ПЛАВНОЕ ПОЯВЛЕНИЕ СЕКЦИЙ ПРИ СКРОЛЛЕ ===
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in-view');
    }
  });
}, { threshold: 0.16 });

document.querySelectorAll('.reveal').forEach((sec) => revealObserver.observe(sec));
