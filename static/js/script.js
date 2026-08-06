/* ============================================================
   INTERVIEWAI — COMPLETE JAVASCRIPT
   Features: Splash, Particles, Theme, Toast, Voice, Navigator,
             Word Count, Autosave, Confetti, FAQ, Scroll Reveal,
             3D Tilt, Animated Counters, Score Ring
   ============================================================ */

'use strict';

/* ============================================================
   1. SPLASH SCREEN
   ============================================================ */
(function initSplash() {
  const splash = document.getElementById('splash-screen');
  if (!splash) return;

  const bar = splash.querySelector('.splash-progress-bar');
  let pct = 0;

  const interval = setInterval(() => {
    pct += 2;
    if (bar) bar.style.width = pct + '%';
    if (pct >= 100) {
      clearInterval(interval);
      setTimeout(() => {
        splash.classList.add('hidden');
        // Remove from DOM after animation
        splash.addEventListener('transitionend', () => splash.remove(), { once: true });
      }, 300);
    }
  }, 20);
})();

/* ============================================================
   2. PARTICLES BACKGROUND
   ============================================================ */
(function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let W, H, particles = [], mouse = { x: null, y: null };

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x = Math.random() * W;
      this.y = Math.random() * H;
      this.r = Math.random() * 1.5 + 0.5;
      this.vx = (Math.random() - 0.5) * 0.3;
      this.vy = (Math.random() - 0.5) * 0.3;
      this.alpha = Math.random() * 0.45 + 0.1;
      this.color = Math.random() > 0.5 ? '212,175,55' : '45,155,110';
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.reset();
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${this.color},${this.alpha})`;
      ctx.fill();
    }
  }

  for (let i = 0; i < 80; i++) particles.push(new Particle());

  function drawLines() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 100) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(212,175,55,${(1 - dist / 100) * 0.08})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    drawLines();
    requestAnimationFrame(loop);
  }
  loop();
})();

/* ============================================================
   3. THEME TOGGLE (DARK / LIGHT)
   ============================================================ */
(function initTheme() {
  const stored = localStorage.getItem('interviewai-theme') || 'dark';
  document.documentElement.setAttribute('data-theme', stored);

  document.querySelectorAll('.theme-toggle').forEach(btn => {
    updateThemeIcon(btn, stored);
    btn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('interviewai-theme', next);
      document.querySelectorAll('.theme-toggle').forEach(b => updateThemeIcon(b, next));
    });
  });

  function updateThemeIcon(btn, theme) {
    const icon = btn.querySelector('i');
    if (!icon) return;
    icon.className = theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
  }
})();

/* ============================================================
   4. TOAST NOTIFICATION SYSTEM
   ============================================================ */
const Toast = (function () {
  let container;
  function getContainer() {
    if (!container) {
      container = document.getElementById('toast-container');
      if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        document.body.appendChild(container);
      }
    }
    return container;
  }

  const icons = {
    success: 'fa-circle-check',
    error:   'fa-circle-xmark',
    info:    'fa-circle-info',
    warning: 'fa-triangle-exclamation'
  };

  function show(message, type = 'info', duration = 3500) {
    const c = getContainer();
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <i class="fa-solid ${icons[type]} toast-icon"></i>
      <span>${message}</span>
      <i class="fa-solid fa-xmark toast-close"></i>
    `;

    toast.querySelector('.toast-close').addEventListener('click', () => dismiss(toast));
    c.appendChild(toast);
    setTimeout(() => dismiss(toast), duration);
  }

  function dismiss(toast) {
    toast.classList.add('removing');
    toast.addEventListener('animationend', () => toast.remove(), { once: true });
  }

  return { show, success: m => show(m, 'success'), error: m => show(m, 'error'), info: m => show(m, 'info'), warning: m => show(m, 'warning') };
})();

/* ============================================================
   5. NAVBAR — SCROLL EFFECT & HAMBURGER
   ============================================================ */
(function initNavbar() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  });

  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });
  }
})();

/* ============================================================
   6. SMOOTH SCROLL
   ============================================================ */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

/* ============================================================
   7. SCROLL REVEAL
   ============================================================ */
(function initReveal() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(el => {
      if (el.isIntersecting) {
        el.target.classList.add('visible');
        observer.unobserve(el.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
})();

/* ============================================================
   8. FAQ ACCORDION
   ============================================================ */
(function initFAQ() {
  document.querySelectorAll('.faq-item').forEach(item => {
    const question = item.querySelector('.faq-question');
    if (!question) return;
    question.addEventListener('click', () => {
      const isActive = item.classList.contains('active');
      document.querySelectorAll('.faq-item.active').forEach(a => a.classList.remove('active'));
      if (!isActive) item.classList.add('active');
    });
  });
})();

/* ============================================================
   9. ANIMATED STAT COUNTERS
   ============================================================ */
(function initCounters() {
  function animateCounter(el) {
    const target = parseInt(el.dataset.target) || 0;
    const suffix = el.dataset.suffix || '';
    const duration = 2000;
    const start = performance.now();
    function frame(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target) + suffix;
      if (progress < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        animateCounter(e.target);
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.stat-number[data-target]').forEach(el => observer.observe(el));
})();

/* ============================================================
   10. 3D TILT CARD EFFECT
   ============================================================ */
(function initTilt() {
  document.querySelectorAll('.tilt-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(800px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateZ(8px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();

/* ============================================================
   11. FILE UPLOAD (DRAG & DROP)
   ============================================================ */
(function initUpload() {
  const dropZone = document.getElementById('dropZone');
  const fileInput = document.getElementById('resume');
  const progressBar = document.getElementById('progressFill');
  const progressWrap = document.querySelector('.upload-progress');
  const fileInfo = document.querySelector('.file-info');
  const fileName = document.querySelector('.file-info-name');
  const fileSize = document.querySelector('.file-info-size');
  const submitBtn = document.getElementById('submitResumeBtn');
  const uploadForm = document.getElementById('uploadForm');
  const popup = document.getElementById('processingPopup');

  if (!dropZone || !fileInput) return;

  function formatBytes(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  function handleFile(file) {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      Toast.error('Only PDF files are allowed!');
      return;
    }

    dropZone.classList.add('has-file');
    if (fileName) fileName.textContent = file.name;
    if (fileSize) fileSize.textContent = formatBytes(file.size);
    if (fileInfo) fileInfo.classList.add('visible');
    if (submitBtn) submitBtn.disabled = false;

    // Animate progress bar
    if (progressWrap) progressWrap.classList.add('visible');
    let pct = 0;
    const iv = setInterval(() => {
      pct += 4;
      if (progressBar) progressBar.style.width = pct + '%';
      if (pct >= 100) clearInterval(iv);
    }, 30);

    Toast.success('Resume selected! Click "Analyze Resume" to proceed.');
  }

  // Drag events
  ['dragenter', 'dragover'].forEach(e => {
    dropZone.addEventListener(e, ev => {
      ev.preventDefault();
      dropZone.classList.add('drag-over');
    });
  });

  ['dragleave', 'drop'].forEach(e => {
    dropZone.addEventListener(e, ev => {
      ev.preventDefault();
      dropZone.classList.remove('drag-over');
    });
  });

  dropZone.addEventListener('drop', e => {
    const file = e.dataTransfer.files[0];
    if (file) {
      // Set file input
      const dt = new DataTransfer();
      dt.items.add(file);
      fileInput.files = dt.files;
      handleFile(file);
    }
  });

  fileInput.addEventListener('change', () => {
    if (fileInput.files[0]) handleFile(fileInput.files[0]);
  });

  dropZone.addEventListener('click', () => fileInput.click());

  if (uploadForm) {
    uploadForm.addEventListener('submit', () => {
      if (!fileInput.files[0]) return;
      if (popup) popup.style.display = 'flex';
    });
  }
})();

/* ============================================================
   12. INTERVIEW — QUESTIONS ENGINE
   ============================================================ */
(function initInterview() {
  const questionText = document.getElementById('questionText');
  if (!questionText || typeof questions === 'undefined') return;

  let currentQ = 0;
  let answers = new Array(questions.length).fill('');
  let confidences = new Array(questions.length).fill('');
  let lastSave = null;
  let saveTimeout = null;

  const answerBox   = document.getElementById('answerBox');
  const currentQNo  = document.getElementById('currentQuestion');
  const remainingEl = document.getElementById('remainingQuestions');
  const answeredEl  = document.getElementById('answeredQuestions');
  const progressEl  = document.getElementById('questionProgress');
  const qBadge      = document.getElementById('questionBadge');
  const wordCountEl = document.getElementById('wordCount');
  const autosaveEl  = document.getElementById('autosaveStatus');

  const difficulties = ['Medium', 'Hard', 'Easy', 'Hard', 'Medium', 'Easy', 'Hard', 'Medium', 'Easy', 'Medium'];
  const categories   = ['Technical', 'Problem Solving', 'Behavioral', 'Experience', 'System Design', 'Conceptual', 'Technical', 'Behavioral', 'Projects', 'Technical'];

  function getDifficulty(i) { return difficulties[i % difficulties.length]; }
  function getCategory(i)   { return categories[i % categories.length]; }

  function updateWordCount() {
    if (!answerBox || !wordCountEl) return;
    const words = answerBox.value.trim() === '' ? 0 : answerBox.value.trim().split(/\s+/).length;
    wordCountEl.textContent = `${words} words`;
    wordCountEl.className = 'word-count' + (words > 250 ? ' limit' : words > 150 ? ' warn' : '');
  }

  function autosave() {
    if (!autosaveEl) return;
    autosaveEl.className = 'autosave-indicator saving';
    autosaveEl.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Saving...';
    clearTimeout(saveTimeout);
    saveTimeout = setTimeout(() => {
      autosaveEl.className = 'autosave-indicator saved';
      autosaveEl.innerHTML = '<i class="fa-solid fa-circle-check"></i> Saved';
      setTimeout(() => {
        autosaveEl.className = 'autosave-indicator';
        autosaveEl.innerHTML = '<i class="fa-solid fa-cloud"></i> Auto-save on';
      }, 2000);
    }, 800);
  }

  function loadQuestion(idx) {
    // Save current answer
    if (answerBox) answers[currentQ] = answerBox.value;
    currentQ = idx;

    // Update question text with animation
    if (questionText) {
      questionText.style.opacity = '0';
      setTimeout(() => {
        questionText.textContent = questions[currentQ];
        questionText.style.transition = 'opacity 0.3s ease';
        questionText.style.opacity = '1';
      }, 150);
    }

    if (answerBox) answerBox.value = answers[currentQ];
    if (qBadge) qBadge.textContent = `Question ${currentQ + 1} of ${questions.length}`;
    if (currentQNo) currentQNo.textContent = currentQ + 1;
    if (remainingEl) remainingEl.textContent = questions.length - currentQ - 1;

    const answered = answers.filter(a => a.trim() !== '').length;
    if (answeredEl) answeredEl.textContent = answered;

    const pct = ((currentQ + 1) / questions.length) * 100;
    if (progressEl) progressEl.style.width = pct + '%';

    // Difficulty badge
    const diffEl = document.getElementById('difficultyBadge');
    if (diffEl) {
      const d = getDifficulty(currentQ);
      diffEl.textContent = d;
      diffEl.className = 'difficulty-badge ' + d.toLowerCase();
    }

    // Category
    const catEl = document.getElementById('questionCategory');
    if (catEl) catEl.textContent = getCategory(currentQ);

    // Navigator
    updateNavigator();
    updateWordCount();

    // Confidence
    document.querySelectorAll('.confidence-opt').forEach(b => {
      b.classList.remove('selected');
      if (b.dataset.level === confidences[currentQ]) b.classList.add('selected', b.dataset.level);
    });

    // Update nav buttons
    const prevBtn = document.getElementById('previousBtn');
    const nextBtn = document.getElementById('nextBtn');
    if (prevBtn) prevBtn.disabled = currentQ === 0;
    if (nextBtn) nextBtn.textContent = currentQ === questions.length - 1 ? 'Last Question' : 'Next';
  }

  function updateNavigator() {
    const grid = document.getElementById('qNavigatorGrid');
    if (!grid) return;
    grid.innerHTML = '';
    questions.forEach((_, i) => {
      const btn = document.createElement('button');
      btn.className = 'q-nav-btn' + (i === currentQ ? ' current' : answers[i]?.trim() ? ' answered' : '');
      btn.textContent = i + 1;
      btn.title = `Question ${i + 1}`;
      btn.addEventListener('click', () => loadQuestion(i));
      grid.appendChild(btn);
    });
  }

  // Navigation buttons
  const nextBtn = document.getElementById('nextBtn');
  const prevBtn = document.getElementById('previousBtn');

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (answerBox) answers[currentQ] = answerBox.value;
      if (currentQ < questions.length - 1) loadQuestion(currentQ + 1);
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (answerBox) answers[currentQ] = answerBox.value;
      if (currentQ > 0) loadQuestion(currentQ - 1);
    });
  }

  // Textarea events
  if (answerBox) {
    answerBox.addEventListener('input', () => {
      updateWordCount();
      autosave();
    });
    answerBox.addEventListener('keydown', e => {
      if (e.key === 'Tab') {
        e.preventDefault();
        answerBox.setRangeText('    ', answerBox.selectionStart, answerBox.selectionEnd, 'end');
      }
    });
  }

  // Confidence buttons
  document.querySelectorAll('.confidence-opt').forEach(btn => {
    btn.addEventListener('click', () => {
      confidences[currentQ] = btn.dataset.level;
      document.querySelectorAll('.confidence-opt').forEach(b => {
        b.classList.remove('selected', 'low', 'medium', 'high');
      });
      btn.classList.add('selected', btn.dataset.level);
    });
  });

  loadQuestion(0);
  window._interviewAnswers = answers;
})();

/* ============================================================
   13. VOICE TO TEXT (WEB SPEECH API)
   ============================================================ */
(function initVoice() {
  const voiceBtn = document.getElementById('voiceBtn');
  if (!voiceBtn) return;

  if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
    voiceBtn.style.display = 'none';
    return;
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SpeechRecognition();
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = 'en-US';

  let isListening = false;
  let finalTranscript = '';

  recognition.onstart = () => {
    voiceBtn.classList.add('listening');
    voiceBtn.title = 'Click to stop voice input';
    Toast.info('🎙️ Listening... Speak your answer');
  };

  recognition.onresult = (e) => {
    let interim = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      if (e.results[i].isFinal) finalTranscript += e.results[i][0].transcript + ' ';
      else interim += e.results[i][0].transcript;
    }
    const answerBox = document.getElementById('answerBox');
    if (answerBox) answerBox.value = finalTranscript + interim;
  };

  recognition.onend = () => {
    voiceBtn.classList.remove('listening');
    voiceBtn.title = 'Voice input';
    isListening = false;
    Toast.success('Voice input captured!');
  };

  recognition.onerror = (e) => {
    Toast.error('Voice error: ' + e.error);
    voiceBtn.classList.remove('listening');
    isListening = false;
  };

  voiceBtn.addEventListener('click', () => {
    if (isListening) {
      recognition.stop();
      isListening = false;
    } else {
      finalTranscript = document.getElementById('answerBox')?.value || '';
      recognition.start();
      isListening = true;
    }
  });
})();

/* ============================================================
   14. TIMER
   ============================================================ */
(function initTimer() {
  const timerEl = document.getElementById('timer');
  if (!timerEl) return;

  let totalSeconds = 20 * 60;

  const countdown = setInterval(() => {
    totalSeconds--;
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    timerEl.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;

    const box = timerEl.closest('.timer-box');
    if (box) {
      box.classList.remove('warning', 'danger');
      if (totalSeconds <= 60) {
        box.classList.add('danger');
        if (totalSeconds === 60) Toast.warning('⚠️ Only 1 minute remaining!');
      } else if (totalSeconds <= 300) {
        box.classList.add('warning');
        if (totalSeconds === 300) Toast.warning('⚠️ 5 minutes remaining!');
      }
    }

    if (totalSeconds <= 0) {
      clearInterval(countdown);
      Toast.error('Time is up! Submitting interview...');
      const submitBtn = document.getElementById('submitInterview');
      if (submitBtn) submitBtn.click();
    }
  }, 1000);
})();

/* ============================================================
   15. SUBMIT INTERVIEW
   ============================================================ */
(function initSubmit() {
  const submitBtn = document.getElementById('submitInterview');
  if (!submitBtn) return;

  submitBtn.addEventListener('click', async () => {
    const answerBox = document.getElementById('answerBox');
    if (answerBox && typeof answers !== 'undefined') answers[window._interviewCurrentQ || 0] = answerBox.value;

    // Collect answers from global
    const allAnswers = window._interviewAnswers || [];
    if (answerBox) allAnswers[window._interviewCurrentQ || 0] = answerBox.value;

    const unanswered = allAnswers.filter(a => !a.trim()).length;
    if (unanswered > 0) {
      Toast.warning(`${unanswered} question(s) unanswered. Are you sure?`);
    }

    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Evaluating with AI...';

    try {
      const res = await fetch('/submit_interview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers: allAnswers })
      });
      const data = await res.json();
      if (data.success) {
        Toast.success('Interview submitted! Generating results...');
        setTimeout(() => window.location.href = data.redirect, 1000);
      } else {
        Toast.error(data.message || 'Submission failed.');
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Submit Interview';
      }
    } catch (err) {
      Toast.error('Server error. Please try again.');
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Submit Interview';
    }
  });
})();

/* ============================================================
   16. DOWNLOAD REPORT
   ============================================================ */
const downloadBtn = document.getElementById('downloadReport');
if (downloadBtn) {
  downloadBtn.addEventListener('click', () => {
    Toast.info('Generating PDF report...');
    window.location.href = '/download-report';
  });
}

const historyBtn = document.getElementById('viewHistory');
if (historyBtn) {
  historyBtn.addEventListener('click', () => window.location.href = '/history');
}

/* ============================================================
   17. SCORE RING (DASHBOARD)
   ============================================================ */
(function initScoreRing() {
  const ring = document.querySelector('.ring-fill');
  if (!ring) return;

  const scoreEl = document.querySelector('.score-num');
  const score = parseInt(scoreEl?.textContent) || 0;

  const circumference = 503; // 2 * π * 80 ≈ 503
  const offset = circumference - (score / 100) * circumference;

  // Set gradient color based on score
  const color = score >= 80 ? '#10b981' : score >= 60 ? '#3b82f6' : score >= 40 ? '#f59e0b' : '#ec4899';
  ring.style.stroke = color;

  // Animate with delay
  setTimeout(() => {
    ring.style.strokeDashoffset = offset;
  }, 600);

  // Animate score number
  let current = 0;
  const timer = setInterval(() => {
    current += 1;
    if (scoreEl) scoreEl.textContent = current;
    if (current >= score) {
      if (scoreEl) scoreEl.textContent = score;
      clearInterval(timer);
    }
  }, 20);
})();

/* ============================================================
   18. SKILL BARS ANIMATION (DASHBOARD)
   ============================================================ */
(function initSkillBars() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const fill = e.target.querySelector('.skill-fill');
        const target = e.target.dataset.width || '0';
        if (fill) setTimeout(() => fill.style.width = target, 200);
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.3 });

  document.querySelectorAll('.skill-row').forEach(row => observer.observe(row));
})();

/* ============================================================
   19. Q&A ACCORDION (DASHBOARD)
   ============================================================ */
(function initQA() {
  document.querySelectorAll('.qa-item').forEach(item => {
    const question = item.querySelector('.qa-question');
    if (!question) return;
    question.addEventListener('click', () => {
      const isActive = item.classList.contains('active');
      document.querySelectorAll('.qa-item.active').forEach(a => a.classList.remove('active'));
      if (!isActive) item.classList.add('active');
    });
  });
})();

/* ============================================================
   20. CONFETTI (DASHBOARD — HIGH SCORE)
   ============================================================ */
(function initConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  if (!canvas) return;

  const scoreEl = document.querySelector('.score-num');
  const score = parseInt(scoreEl?.textContent) || 0;
  if (score < 70) return;

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const ctx = canvas.getContext('2d');

  const pieces = [];
  const colors = ['#d4af37', '#22c55e', '#fbbf24', '#2d9b6e', '#4ade80', '#b8962e'];

  for (let i = 0; i < 150; i++) {
    pieces.push({
      x: Math.random() * canvas.width,
      y: -Math.random() * canvas.height,
      w: Math.random() * 12 + 6,
      h: Math.random() * 6 + 3,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * 360,
      speed: Math.random() * 4 + 2,
      rotSpeed: (Math.random() - 0.5) * 4,
      wobble: Math.random() * 0.1
    });
  }

  let frame = 0;
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach((p, i) => {
      p.y += p.speed;
      p.x += Math.sin(frame * p.wobble) * 0.5;
      p.rotation += p.rotSpeed;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, 1 - p.y / canvas.height);
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
      if (p.y > canvas.height + 20) pieces.splice(i, 1);
    });
    frame++;
    if (pieces.length > 0) requestAnimationFrame(draw);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  setTimeout(draw, 1000);
})();

/* ============================================================
   21. PROCESSING PAGE — ANIMATED STEPS
   ============================================================ */
(function initProcessing() {
  const bar = document.getElementById('processingProgress');
  if (!bar) return;

  const steps = document.querySelectorAll('.process-step');
  const tips = [
    'Analyzing resume structure...',
    'Detecting programming languages...',
    'Extracting work experience...',
    'Finding project highlights...',
    'Generating tailored questions...',
    'Almost ready for your interview!'
  ];

  let pct = 0;
  let stepIndex = 0;
  const tipEl = document.getElementById('processingTip');

  const interval = setInterval(() => {
    pct += 1.5;
    bar.style.width = Math.min(pct, 98) + '%';

    // Activate steps
    const newStep = Math.floor((pct / 100) * steps.length);
    if (newStep > stepIndex && stepIndex < steps.length) {
      if (steps[stepIndex]) {
        steps[stepIndex].classList.remove('active');
        steps[stepIndex].classList.add('done');
        steps[stepIndex].querySelector('i').className = 'fa-solid fa-circle-check';
      }
      stepIndex = newStep;
      if (steps[stepIndex]) steps[stepIndex].classList.add('active');
      if (tipEl && tips[stepIndex]) tipEl.textContent = tips[stepIndex];
    }

    if (pct >= 100) {
      clearInterval(interval);
      setTimeout(() => window.location.href = '/interview', 400);
    }
  }, 100);
})();