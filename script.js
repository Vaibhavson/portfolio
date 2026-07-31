// ============ Mobile nav ============
const burger = document.getElementById('navBurger');
const mobileMenu = document.getElementById('navMobile');

burger.addEventListener('click', () => {
  const isOpen = mobileMenu.classList.toggle('open');
  burger.classList.toggle('open', isOpen);
  burger.setAttribute('aria-expanded', String(isOpen));
});

mobileMenu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    mobileMenu.classList.remove('open');
    burger.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
  });
});

// ============ Hero traffic monitor ============
const monitorBody = document.getElementById('monitorBody');
const statAccuracy = document.getElementById('statAccuracy');
const statBlocked = document.getElementById('statBlocked');
const statLatency = document.getElementById('statLatency');

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const routes = [
  '/api/login', '/api/users', '/api/checkout', '/wp-admin/', '/api/search',
  '/static/app.js', '/api/orders', '/.env', '/api/upload', '/api/session',
  "/api/products?id=1' OR '1'='1", '/api/comments', '/api/reset-password',
  '/api/webhook', '/robots.txt'
];

function randomIp(malicious){
  if (malicious) {
    return `185.${rnd(1,255)}.${rnd(1,255)}.${rnd(1,255)}`;
  }
  return `10.${rnd(0,4)}.${rnd(0,255)}.${rnd(1,255)}`;
}
function rnd(min, max){ return Math.floor(Math.random() * (max - min + 1)) + min; }
function pick(arr){ return arr[Math.floor(Math.random() * arr.length)]; }

let blockedCount = 0;
let totalCount = 0;
let lineId = 0;
const MAX_LINES = 9;

function pushLine(){
  const malicious = Math.random() < 0.28;
  const ip = randomIp(malicious);
  const route = malicious
    ? pick(["/api/products?id=1' OR '1'='1", '/.env', '/wp-admin/', "<script>alert(1)</script>", '/api/../../etc/passwd'])
    : pick(routes);
  const status = malicious ? 'BLOCKED' : 'NORMAL';
  const statusClass = malicious ? 'status-block' : 'status-ok';

  totalCount++;
  if (malicious) blockedCount++;

  const line = document.createElement('div');
  line.className = 'log-line';
  line.innerHTML = `<span class="ip">${ip}</span> → ${escapeHtml(route)} <span class="${statusClass}">[${status}]</span>`;
  monitorBody.appendChild(line);

  while (monitorBody.children.length > MAX_LINES) {
    monitorBody.removeChild(monitorBody.firstChild);
  }

  // update stats
  const acc = 95 + Math.min(4, Math.floor(totalCount / 6));
  statAccuracy.textContent = Math.min(acc, 99) + '%';
  statBlocked.textContent = blockedCount;
  statLatency.textContent = rnd(8, 14) + 'ms';
}

function escapeHtml(str){
  return str.replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}

if (!reduceMotion) {
  // seed a few lines immediately so it doesn't look empty
  for (let i = 0; i < 5; i++) pushLine();
  setInterval(pushLine, 1400);
} else {
  pushLine();
  statAccuracy.textContent = '98%';
  statLatency.textContent = '11ms';
}

// ============ Scroll-reveal ============
const revealTargets = document.querySelectorAll('.project, .skill-block, .about-card, .log-list li');
if ('IntersectionObserver' in window && !reduceMotion) {
  revealTargets.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(12px)';
    el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  revealTargets.forEach(el => io.observe(el));
}
