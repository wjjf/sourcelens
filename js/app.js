// ============ App State ============
const allProjects = { ants: antsContent, gin: ginContent };

// ============ Particle System ============
(function() {
  const cvs = document.getElementById('particles');
  const ctx = cvs.getContext('2d');
  let W, H, particles = [];
  const PARTICLE_COUNT = 80;

  function resize() { W = cvs.width = window.innerWidth; H = cvs.height = window.innerHeight; }
  resize(); window.addEventListener('resize', resize);

  class Particle {
    constructor() { this.reset(); this.y = Math.random() * H; }
    reset() {
      this.x = Math.random() * W; this.y = -10;
      this.size = Math.random() * 2 + 0.5;
      this.speed = Math.random() * 0.5 + 0.15;
      this.opacity = Math.random() * 0.5 + 0.15;
      this.wind = (Math.random() - 0.5) * 0.3;
      this.hue = 220 + Math.random() * 60;
    }
    update() {
      this.y += this.speed;
      this.x += this.wind + Math.sin(this.y * 0.01) * 0.2;
      if (this.y > H + 10 || this.x < -10 || this.x > W + 10) { this.reset(); this.y = -10; }
    }
    draw(ctx) {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${this.hue}, 70%, 70%, ${this.opacity})`;
      ctx.fill();
    }
  }

  for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(new Particle());

  function animate() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(ctx); });
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x, dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          ctx.beginPath(); ctx.moveTo(particles[i].x, particles[i].y); ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(99,102,241,${0.06 * (1 - dist / 120)})`; ctx.lineWidth = 0.5; ctx.stroke();
        }
      }
    }
    requestAnimationFrame(animate);
  }
  animate();
})();

// ============ Scroll to Projects ============
window.scrollToProjects = function() {
  document.getElementById('projects-section').scrollIntoView({ behavior: 'smooth' });
};

// ============ Detail Page ============
function showDetail(projectId) {
  const proj = allProjects[projectId];
  if (!proj) return;

  document.getElementById('landing').style.display = 'none';
  document.getElementById('projects-section').style.display = 'none';
  const detailPage = document.getElementById('detail-page');
  detailPage.style.display = 'block';

  // Set project name
  document.getElementById('detail-project-name').textContent = proj.name;

  // Build sidebar
  const nav = document.getElementById('detail-sidebar').querySelector('nav');
  nav.innerHTML = '';
  proj.sidebar.forEach(item => {
    if (item.type === 'sep') {
      nav.innerHTML += `<div class="sep">${item.label}</div>`;
    } else {
      nav.innerHTML += `<a href="#${item.id}"${item.num === 1 ? ' class="active"' : ''}><span class="num">${item.num}</span> ${item.label}</a>`;
    }
  });

  // Build main content
  const main = document.getElementById('detail-main');
  let html = `<section class="hero" id="${proj.id}-overview">${proj.hero}
    <div class="badges">${proj.badges.split(' | ').map(b => `<span class="badge go">${b}</span>`).join('')}</div>
  </section>`;

  proj.sidebar.forEach(item => {
    if (item.type !== 'sep') {
      const sec = proj.sections[item.id];
      if (sec) {
        html += `<section class="section" id="${item.id}">`;
        html += sec.startsWith('<h2') ? sec : `<h2><span class="icon">📖</span> ${item.label}</h2>` + sec;
        html += `</section>`;
      }
    }
  });
  main.innerHTML = html;

  // Bind section click handlers for arch boxes
  main.querySelectorAll('[data-scroll]').forEach(el => {
    el.addEventListener('click', () => {
      const target = document.getElementById(el.dataset.scroll);
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
  });

  // Highlight
  hljs.highlightAll();
  window.scrollTo(0, 0);

  // Force sidebar active update with a short delay
  setTimeout(updateActiveDetail, 100);
}

function hideDetail() {
  document.getElementById('landing').style.display = '';
  document.getElementById('projects-section').style.display = '';
  document.getElementById('detail-page').style.display = 'none';
  document.getElementById('detail-sidebar').classList.remove('open');
  window.scrollTo(0, 0);
}

// Expose globally
window.showDetail = showDetail;
window.hideDetail = hideDetail;

// ============ Sidebar Mobile ============
window.toggleSidebar = function() {
  document.getElementById('detail-sidebar').classList.toggle('open');
};

// ============ Active Nav Tracking ============
function updateActiveDetail() {
  if (document.getElementById('detail-page').style.display === 'none') return;
  const sections = document.querySelectorAll('#detail-main .hero, #detail-main .section');
  const navLinks = document.querySelectorAll('#detail-sidebar nav a');
  let current = '';
  sections.forEach(s => {
    if (s.getBoundingClientRect().top < 150) current = s.id;
  });
  navLinks.forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + current);
  });
}

let scrollTicking = false;
window.addEventListener('scroll', () => {
  if (!scrollTicking) {
    requestAnimationFrame(() => { updateActiveDetail(); scrollTicking = false; });
    scrollTicking = true;
  }
});

// ============ Intersection Observer ============
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add('fade-in');
  });
}, { threshold: 0.1 });

function observeElements() {
  document.querySelectorAll('.project-card, #detail-main .section, #detail-main .design-note').forEach(el => observer.observe(el));
}
observeElements();

// Re-observe after detail page loads
const detailObserver = new MutationObserver(() => {
  if (document.getElementById('detail-page').style.display !== 'none') {
    setTimeout(observeElements, 100);
  }
});
detailObserver.observe(document.getElementById('detail-main'), { childList: true, subtree: true });

// ============ Initial Highlight ============
hljs.highlightAll();
