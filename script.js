'use strict';

/* ===== FADE-IN: show everything immediately, animate on scroll as enhancement ===== */
function revealAll() {
  document.querySelectorAll('.fade-in').forEach(el => el.classList.add('visible'));
}

// Always show content — observer is a nice-to-have animation layer
if ('IntersectionObserver' in window) {
  // First: immediately reveal anything already in or near view
  const fadeObserver = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: 0.05, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.fade-in').forEach(el => fadeObserver.observe(el));

  // Fallback: force-reveal everything after 800ms regardless
  setTimeout(revealAll, 800);
} else {
  revealAll();
}

/* ===== SCROLL PROGRESS ===== */
const scrollBar = document.getElementById('scroll-progress');
window.addEventListener('scroll', () => {
  const total = document.documentElement.scrollHeight - window.innerHeight;
  scrollBar.style.width = (total > 0 ? (window.scrollY / total) * 100 : 0) + '%';
}, { passive: true });

/* ===== NAVBAR ===== */
const nav        = document.getElementById('navbar');
const navLinks   = document.getElementById('nav-links');
const hamburger  = document.getElementById('hamburger');

window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 20);
  updateActiveNav();
}, { passive: true });

function closeNav() {
  hamburger.classList.remove('open');
  navLinks.classList.remove('open');
}

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  navLinks.classList.toggle('open');
});

navLinks.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', closeNav);
});

// Close nav when tapping outside on mobile
document.addEventListener('click', e => {
  if (navLinks.classList.contains('open') &&
      !navLinks.contains(e.target) &&
      !hamburger.contains(e.target)) {
    closeNav();
  }
});

function updateActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  let current = '';
  sections.forEach(s => {
    if (window.scrollY >= s.offsetTop - 140) current = s.id;
  });
  navLinks.querySelectorAll('a').forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + current);
  });
}

/* ===== PARTICLES CANVAS ===== */
const canvas = document.getElementById('particles');
if (canvas) {
  const ctx = canvas.getContext('2d');
  const particles = [];

  function resizeCanvas() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas, { passive: true });

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x     = Math.random() * canvas.width;
      this.y     = Math.random() * canvas.height;
      this.vx    = (Math.random() - 0.5) * 0.4;
      this.vy    = (Math.random() - 0.5) * 0.4;
      this.r     = Math.random() * 1.5 + 0.5;
      this.alpha = Math.random() * 0.3 + 0.05;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) this.reset();
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(59,130,246,${this.alpha})`;
      ctx.fill();
    }
  }

  for (let i = 0; i < 65; i++) particles.push(new Particle());

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx   = particles[i].x - particles[j].x;
        const dy   = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 110) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(59,130,246,${0.07 * (1 - dist / 110)})`;
          ctx.lineWidth   = 0.5;
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
  }

  (function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => { p.update(); p.draw(); });
    drawConnections();
    requestAnimationFrame(animateParticles);
  })();
}

/* ===== TYPING ANIMATION ===== */
const typingEl = document.getElementById('typing-text');
if (typingEl) {
  const phrases = [
    'Data Engineer',
    'PySpark Developer',
    'Azure Databricks Expert',
    'Cloud Data Architect',
    'ETL Pipeline Builder',
    'Delta Lake Engineer',
    'AI Automation Dev',
  ];
  let pIdx = 0, cIdx = 0, deleting = false;

  function type() {
    const phrase = phrases[pIdx];
    if (!deleting) {
      typingEl.textContent = phrase.substring(0, cIdx + 1);
      cIdx++;
      if (cIdx === phrase.length) { deleting = true; setTimeout(type, 2000); return; }
    } else {
      typingEl.textContent = phrase.substring(0, cIdx - 1);
      cIdx--;
      if (cIdx === 0) { deleting = false; pIdx = (pIdx + 1) % phrases.length; }
    }
    setTimeout(type, deleting ? 50 : 80);
  }
  type();
}

/* ===== TERMINAL TYPEWRITER ===== */
// Tab 0: continuous ETL pipeline | Tab 1: Autoloader S3 | Tab 2: KPI SQL
const terminalSnippets = [
  [
    '<span class="t-comment"># Continuous ETL Pipeline — ingest to transform to load</span>',
    '<span class="t-keyword">from</span> pyspark.sql <span class="t-keyword">import</span> <span class="t-func">SparkSession</span>',
    '<span class="t-keyword">from</span> pyspark.sql.functions <span class="t-keyword">import</span> <span class="t-func">col</span>, <span class="t-func">trim</span>, <span class="t-func">sha2</span>, <span class="t-func">concat_ws</span>',
    '<span class="t-keyword">from</span> delta.tables <span class="t-keyword">import</span> <span class="t-func">DeltaTable</span>',
    '<span class="t-blank"></span>',
    '<span class="t-comment"># STEP 1 — Ingest (cloudFiles autoloader, multi-format)</span>',
    '<span class="t-var">raw_df</span> = spark.readStream.<span class="t-func">format</span>(<span class="t-string">"cloudFiles"</span>)',
    '  .<span class="t-func">option</span>(<span class="t-string">"cloudFiles.format"</span>, <span class="t-string">"parquet"</span>)',
    '  .<span class="t-func">option</span>(<span class="t-string">"cloudFiles.schemaLocation"</span>, schema_path)',
    '  .<span class="t-func">load</span>(source_path)',
    '<span class="t-blank"></span>',
    '<span class="t-comment"># STEP 2 — Transform: clean + DQ + hash reconciliation</span>',
    '<span class="t-var">clean_df</span> = raw_df',
    '  .<span class="t-func">filter</span>(<span class="t-func">col</span>(<span class="t-string">"id"</span>).<span class="t-func">isNotNull</span>())',
    '  .<span class="t-func">withColumn</span>(<span class="t-string">"row_hash"</span>, <span class="t-func">sha2</span>(<span class="t-func">concat_ws</span>(<span class="t-string">"|"</span>, *key_cols), <span class="t-number">256</span>))',
    '  .<span class="t-func">dropDuplicates</span>([<span class="t-string">"id"</span>, <span class="t-string">"row_hash"</span>])',
    '<span class="t-blank"></span>',
    '<span class="t-comment"># STEP 3 — Load: CDC MERGE into Silver Delta table</span>',
    '<span class="t-func">DeltaTable</span>.<span class="t-func">forPath</span>(spark, silver_path)',
    '  .<span class="t-func">alias</span>(<span class="t-string">"tgt"</span>).<span class="t-func">merge</span>(clean_df.<span class="t-func">alias</span>(<span class="t-string">"src"</span>), <span class="t-string">"tgt.id = src.id"</span>)',
    '  .<span class="t-func">whenMatchedUpdate</span>(<span class="t-func">condition</span>=<span class="t-string">"tgt.row_hash != src.row_hash"</span>,',
    '    <span class="t-func">set</span>={<span class="t-string">"name"</span>: <span class="t-string">"src.name"</span>})',
    '  .<span class="t-func">whenNotMatchedInsertAll</span>().<span class="t-func">execute</span>()',
    '<span class="t-blank"></span>',
    '<span class="t-output">Bronze ingested  Silver cleansed  Gold KPIs ready</span>',
    '<span class="t-output">8000+ pipelines live  30% cost saved  10K rows/day</span>',
  ],
  [
    '<span class="t-comment"># Autoloader: S3 bucket to unzip to clean to Delta dump</span>',
    '<span class="t-keyword">import</span> zipfile, io',
    '<span class="t-keyword">from</span> pyspark.sql.functions <span class="t-keyword">import</span> <span class="t-func">col</span>, <span class="t-func">input_file_name</span>',
    '<span class="t-blank"></span>',
    '<span class="t-comment"># cloudFiles triggers on every .zip landing in S3</span>',
    '<span class="t-var">stream_df</span> = spark.readStream',
    '  .<span class="t-func">format</span>(<span class="t-string">"cloudFiles"</span>)',
    '  .<span class="t-func">option</span>(<span class="t-string">"cloudFiles.format"</span>, <span class="t-string">"binaryFile"</span>)',
    '  .<span class="t-func">option</span>(<span class="t-string">"pathGlobFilter"</span>, <span class="t-string">"*.zip"</span>)',
    '  .<span class="t-func">load</span>(<span class="t-string">"s3a://data-bucket/raw/incoming/"</span>)',
    '<span class="t-blank"></span>',
    '<span class="t-keyword">def</span> <span class="t-func">unzip_and_parse</span>(binary_content):',
    '  <span class="t-keyword">with</span> zipfile.<span class="t-func">ZipFile</span>(io.<span class="t-func">BytesIO</span>(binary_content)) <span class="t-keyword">as</span> zf:',
    '    <span class="t-keyword">return</span> [zf.<span class="t-func">read</span>(n) <span class="t-keyword">for</span> n <span class="t-keyword">in</span> zf.<span class="t-func">namelist</span>()]',
    '<span class="t-blank"></span>',
    'stream_df.writeStream',
    '  .<span class="t-func">foreachBatch</span>(<span class="t-func">process_batch</span>)',
    '  .<span class="t-func">option</span>(<span class="t-string">"checkpointLocation"</span>, <span class="t-string">"s3a://data-bucket/checkpoints/"</span>)',
    '  .<span class="t-func">trigger</span>(availableNow=<span class="t-keyword">True</span>)',
    '  .<span class="t-func">start</span>(<span class="t-string">"s3a://data-bucket/delta/bronze_events"</span>)',
    '<span class="t-blank"></span>',
    '<span class="t-output">S3 trigger  unzip  schema validate  Delta ACID write</span>',
    '<span class="t-output">Auto schema evolution  Zero data loss  ACID guarantees</span>',
  ],
  [
    '<span class="t-comment">-- KPI Analytics: CTEs + Window Functions + IQR bounds</span>',
    '<span class="t-keyword">WITH</span> iqr_bounds <span class="t-keyword">AS</span> (',
    '  <span class="t-keyword">SELECT</span> team,',
    '    <span class="t-func">PERCENTILE_CONT</span>(<span class="t-number">0.25</span>) <span class="t-keyword">WITHIN GROUP</span>(<span class="t-keyword">ORDER BY</span> cycle_time) q1,',
    '    <span class="t-func">PERCENTILE_CONT</span>(<span class="t-number">0.75</span>) <span class="t-keyword">WITHIN GROUP</span>(<span class="t-keyword">ORDER BY</span> cycle_time) q3',
    '  <span class="t-keyword">FROM</span> jira_sprints <span class="t-keyword">GROUP BY</span> team',
    '),',
    'kpi <span class="t-keyword">AS</span> (',
    '  <span class="t-keyword">SELECT</span> s.project_key, s.team,',
    '    <span class="t-func">AVG</span>(s.cycle_time) <span class="t-keyword">OVER</span> (<span class="t-keyword">PARTITION BY</span> s.team',
    '      <span class="t-keyword">ORDER BY</span> sprint_date',
    '      <span class="t-keyword">ROWS BETWEEN</span> <span class="t-number">3</span> <span class="t-keyword">PRECEDING AND CURRENT ROW</span>',
    '    ) rolling_avg,',
    '    <span class="t-func">RANK</span>() <span class="t-keyword">OVER</span>(<span class="t-keyword">PARTITION BY</span> team <span class="t-keyword">ORDER BY</span> cycle_time) rnk',
    '  <span class="t-keyword">FROM</span> jira_sprints s',
    '  <span class="t-keyword">JOIN</span> iqr_bounds i <span class="t-keyword">ON</span> s.team = i.team',
    '  <span class="t-keyword">WHERE</span> s.cycle_time <span class="t-keyword">BETWEEN</span>',
    '    i.q1 - <span class="t-number">1.5</span>*(i.q3-i.q1) <span class="t-keyword">AND</span> i.q3 + <span class="t-number">1.5</span>*(i.q3-i.q1)',
    ')',
    '<span class="t-keyword">SELECT</span> * <span class="t-keyword">FROM</span> kpi <span class="t-keyword">WHERE</span> rnk <= <span class="t-number">10</span>;',
    '<span class="t-blank"></span>',
    '<span class="t-output">200+ JIRA projects  IQR outlier-filtered  $20K saved</span>',
  ],
];

const terminalLines = document.getElementById('terminal-lines');
if (terminalLines) {
  let currentSnippet = 0;
  let currentLine    = 0;

  function renderTerminalLine(html) {
    const div = document.createElement('div');
    div.innerHTML = html;
    terminalLines.appendChild(div);
    terminalLines.parentElement.scrollTop = terminalLines.parentElement.scrollHeight;
  }

  function typeTerminal() {
    const snippet = terminalSnippets[currentSnippet];
    if (currentLine >= snippet.length) {
      setTimeout(() => {
        terminalLines.innerHTML = '';
        currentLine    = 0;
        currentSnippet = (currentSnippet + 1) % terminalSnippets.length;
        typeTerminal();
      }, 3500);
      return;
    }
    renderTerminalLine(snippet[currentLine]);
    currentLine++;
    setTimeout(typeTerminal, 100 + Math.random() * 80);
  }
  typeTerminal();

  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      terminalLines.innerHTML = '';
      currentLine    = 0;
      currentSnippet = parseInt(tab.dataset.tab, 10);
      typeTerminal();
    });
  });
}

/* ===== ANIMATED COUNTERS ===== */
function animateCounter(el) {
  const target     = parseFloat(el.dataset.target);
  const suffix     = el.dataset.suffix || '';
  const prefix     = el.dataset.prefix || '';
  const isDecimal  = String(el.dataset.target).includes('.');
  const duration   = 1800;
  const startTime  = performance.now();

  function update(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased    = 1 - Math.pow(1 - progress, 3);
    const value    = isDecimal
      ? (eased * target).toFixed(2)
      : Math.round(eased * target);
    el.textContent = prefix + value + suffix;
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

if ('IntersectionObserver' in window) {
  const counterObserver = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting && !e.target.classList.contains('counted')) {
        e.target.classList.add('counted');
        animateCounter(e.target);
      }
    });
  }, { threshold: 0.4 });
  document.querySelectorAll('.stat-number[data-target]').forEach(el => counterObserver.observe(el));
} else {
  // No observer support — just set final values
  document.querySelectorAll('.stat-number[data-target]').forEach(el => {
    el.textContent = (el.dataset.prefix || '') + el.dataset.target + (el.dataset.suffix || '');
  });
}

/* ===== SKILL BARS ===== */
function triggerBars(container) {
  container.querySelectorAll('.skill-bar-fill[data-width]').forEach(bar => {
    bar.style.width = bar.dataset.width + '%';
  });
}

if ('IntersectionObserver' in window) {
  const barObserver = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) triggerBars(e.target); });
  }, { threshold: 0.2 });
  document.querySelectorAll('#techstack, .skills-panel').forEach(el => barObserver.observe(el));

  // Also fire for techstack immediately after page load (it may be in view)
  setTimeout(() => {
    document.querySelectorAll('.skill-bar-fill[data-width]').forEach(bar => {
      if (bar.style.width === '') bar.style.width = bar.dataset.width + '%';
    });
  }, 1200);
} else {
  document.querySelectorAll('.skill-bar-fill[data-width]').forEach(bar => {
    bar.style.width = bar.dataset.width + '%';
  });
}

/* ===== PROJECT FILTER ===== */
const filterBtns = document.querySelectorAll('.filter-btn');
const cards      = document.querySelectorAll('.project-card');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const tag = btn.dataset.filter;
    cards.forEach(card => {
      const tags = card.dataset.tags || '';
      card.classList.toggle('hidden', tag !== 'all' && !tags.includes(tag));
    });
  });
});

/* ===== BACK TO TOP ===== */
const backTop = document.getElementById('back-top');
if (backTop) {
  window.addEventListener('scroll', () => {
    backTop.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });
  backTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ===== SMOOTH SCROLL ===== */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const id     = a.getAttribute('href');
    const target = document.querySelector(id);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

/* ===== CONTACT FORM UX ===== */
const form = document.querySelector('.contact-form');
if (form) {
  const submitButton = form.querySelector('button[type="submit"]');
  const statusEl = form.querySelector('.form-status');
  if (submitButton) {
    submitButton.dataset.originalHtml = submitButton.innerHTML;
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!submitButton) return;

    if (statusEl) {
      statusEl.textContent = '';
      statusEl.className = 'form-status';
    }

    submitButton.disabled = true;
    submitButton.innerHTML = 'Sending…';

    try {
      const formData = new FormData(form);
      const response = await fetch(form.action, {
        method: form.method || 'POST',
        body: formData,
      });
      const json = await response.json().catch(() => null);

      if (response.ok && json && json.success !== false) {
        if (statusEl) {
          statusEl.classList.add('success');
          statusEl.textContent = 'Message sent! I’ll reply within 24 hours.';
        }
        form.reset();
      } else {
        const errorText = (json && (json.message || json.error)) || response.statusText || 'Unable to send message.';
        if (statusEl) {
          statusEl.classList.add('error');
          statusEl.textContent = `Send failed: ${errorText}`;
        }
      }
    } catch (error) {
      if (statusEl) {
        statusEl.classList.add('error');
        statusEl.textContent = 'Send failed: network error or request blocked.';
      }
      console.error('Contact form submission error:', error);
    } finally {
      submitButton.disabled = false;
      submitButton.innerHTML = submitButton.dataset.originalHtml || 'Send Message';
    }
  });
}
