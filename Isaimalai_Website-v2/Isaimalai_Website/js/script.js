/* ==========================================================================
   ISAIMALAI 2027 | ISAI SAARAL — Interactive Festival Script
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  /* ------------------------------------------------------------------------
     1. STICKY NAVIGATION, MOBILE MENU, BACK-TO-TOP & ACTIVE SECTION HIGHLIGHTING
     ------------------------------------------------------------------------ */
  const navbar = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');
  const backToTopBtn = document.getElementById('backToTopBtn');

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y > 30) {
      navbar?.classList.add('scrolled');
    } else {
      navbar?.classList.remove('scrolled');
    }

    if (y > 500) {
      backToTopBtn?.classList.add('visible');
    } else {
      backToTopBtn?.classList.remove('visible');
    }

    // Active section indicator
    let currentSectionId = 'home';
    const scrollPos = y + 150;
    sections.forEach((sec) => {
      if (scrollPos >= sec.offsetTop && scrollPos < sec.offsetTop + sec.offsetHeight) {
        currentSectionId = sec.getAttribute('id');
      }
    });

    navLinks.forEach((link) => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentSectionId}`) {
        link.classList.add('active');
      }
    });
  }, { passive: true });

  backToTopBtn?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('open');
      navToggle.classList.toggle('open', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. LIVE COUNTDOWN TIMER — 31 January 2027, 4:00 PM IST (UTC+05:30)
     ------------------------------------------------------------------------ */
  const targetISTTimestamp = new Date('2027-01-31T16:00:00+05:30').getTime();

  const daysEl = document.getElementById('cd-days');
  const hoursEl = document.getElementById('cd-hours');
  const minutesEl = document.getElementById('cd-minutes');
  const secondsEl = document.getElementById('cd-seconds');
  const countdownGrid = document.getElementById('countdownGrid');
  const eventStartedBanner = document.getElementById('eventStartedBanner');

  function padZero(num) {
    return String(num).padStart(2, '0');
  }

  function updateCountdown() {
    const now = Date.now();
    const diff = targetISTTimestamp - now;

    if (diff <= 0) {
      if (countdownGrid) countdownGrid.classList.add('hidden');
      if (eventStartedBanner) eventStartedBanner.classList.remove('hidden');
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    if (daysEl) daysEl.textContent = String(days);
    if (hoursEl) hoursEl.textContent = padZero(hours);
    if (minutesEl) minutesEl.textContent = padZero(minutes);
    if (secondsEl) {
      secondsEl.textContent = padZero(seconds);
      secondsEl.classList.remove('tick');
      void secondsEl.offsetWidth;
      secondsEl.classList.add('tick');
    }
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ------------------------------------------------------------------------
     3. FESTIVAL TRAILER VIDEO PLAYER CONTROLS
     ------------------------------------------------------------------------ */
  const video = document.getElementById('festivalVideo');
  const centerPlayBtn = document.getElementById('centerPlayBtn');
  const playPauseBtn = document.getElementById('playPauseBtn');
  const playPauseIcon = document.getElementById('playPauseIcon');
  const playPauseLabel = document.getElementById('playPauseLabel');
  const progressWrap = document.getElementById('videoProgressWrap');
  const progressFill = document.getElementById('videoProgressFill');
  const videoTime = document.getElementById('videoTime');
  const muteBtn = document.getElementById('muteBtn');
  const muteIcon = document.getElementById('muteIcon');
  const fullscreenBtn = document.getElementById('fullscreenBtn');
  const videoFrame = document.querySelector('.video-frame');

  function formatDuration(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  function syncVideoUI() {
    if (!video) return;
    const isPaused = video.paused;
    if (playPauseIcon) playPauseIcon.textContent = isPaused ? '▶' : '❚❚';
    if (playPauseLabel) playPauseLabel.textContent = isPaused ? 'Play' : 'Pause';
    if (centerPlayBtn) centerPlayBtn.classList.toggle('is-playing', !isPaused);
  }

  function togglePlayPause() {
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }

  if (video) {
    centerPlayBtn?.addEventListener('click', togglePlayPause);
    playPauseBtn?.addEventListener('click', togglePlayPause);
    video.addEventListener('click', togglePlayPause);
    video.addEventListener('play', syncVideoUI);
    video.addEventListener('pause', syncVideoUI);
    video.addEventListener('ended', syncVideoUI);

    video.addEventListener('loadedmetadata', () => {
      if (videoTime) {
        videoTime.textContent = `0:00 / ${formatDuration(video.duration)}`;
      }
    });

    video.addEventListener('timeupdate', () => {
      if (!video.duration) return;
      const pct = (video.currentTime / video.duration) * 100;
      if (progressFill) progressFill.style.width = `${pct}%`;
      if (progressWrap) progressWrap.setAttribute('aria-valuenow', String(Math.round(pct)));
      if (videoTime) {
        videoTime.textContent = `${formatDuration(video.currentTime)} / ${formatDuration(video.duration)}`;
      }
    });

    progressWrap?.addEventListener('click', (e) => {
      if (!video.duration) return;
      const rect = progressWrap.getBoundingClientRect();
      const ratio = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
      video.currentTime = ratio * video.duration;
    });

    muteBtn?.addEventListener('click', () => {
      video.muted = !video.muted;
      if (muteIcon) muteIcon.textContent = video.muted ? '🔇' : '🔊';
    });

    fullscreenBtn?.addEventListener('click', () => {
      if (!document.fullscreenElement && videoFrame?.requestFullscreen) {
        videoFrame.requestFullscreen().catch(() => {});
      } else if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. INTERACTIVE FAQ ACCORDION
     ------------------------------------------------------------------------ */
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const btn = item.querySelector('.faq-question');
    btn?.addEventListener('click', () => {
      const willOpen = !item.classList.contains('open');
      faqItems.forEach((other) => {
        other.classList.remove('open');
        other.querySelector('.faq-question')?.setAttribute('aria-expanded', 'false');
      });
      if (willOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ------------------------------------------------------------------------
     5. CONCERT PYROTECHNIC & CONFETTI CELEBRATION BLAST EFFECT
     ------------------------------------------------------------------------ */
  const celebrationCanvas = document.getElementById('celebrationCanvas');
  const cCtx = celebrationCanvas ? celebrationCanvas.getContext('2d') : null;
  let particles = [];
  let blastAnimId = null;

  function resizeCelebrationCanvas() {
    if (!celebrationCanvas) return;
    celebrationCanvas.width = window.innerWidth;
    celebrationCanvas.height = window.innerHeight;
  }
  resizeCelebrationCanvas();
  window.addEventListener('resize', resizeCelebrationCanvas);

  function triggerCelebrationBlast() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    if (!celebrationCanvas || !cCtx) return;

    document.body.classList.remove('blast-flash');
    void document.body.offsetWidth;
    document.body.classList.add('blast-flash');

    const colors = ['#ff2a85', '#00d4ff', '#f5c451', '#d9048e', '#a855f7', '#ffffff'];
    const w = celebrationCanvas.width;
    const h = celebrationCanvas.height;

    const origins = [
      { x: w * 0.15, y: h * 0.85, angleBase: -Math.PI / 3 },
      { x: w * 0.5, y: h * 0.48, angleBase: -Math.PI / 2 },
      { x: w * 0.85, y: h * 0.85, angleBase: (-2 * Math.PI) / 3 }
    ];

    origins.forEach((origin, idx) => {
      const count = idx === 1 ? 110 : 75;
      for (let i = 0; i < count; i++) {
        const spread = idx === 1 ? Math.PI * 2 : Math.PI * 0.55;
        const angle = origin.angleBase + (Math.random() - 0.5) * spread;
        const speed = (idx === 1 ? 4 : 9) + Math.random() * 11;
        const isRibbon = Math.random() > 0.45;
        particles.push({
          x: origin.x,
          y: origin.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (idx === 1 ? 2 : 4),
          gravity: 0.24 + Math.random() * 0.1,
          drag: 0.975,
          color: colors[Math.floor(Math.random() * colors.length)],
          size: isRibbon ? 7 + Math.random() * 6 : 3 + Math.random() * 3.5,
          isRibbon,
          rotation: Math.random() * 360,
          rotSpeed: (Math.random() - 0.5) * 14,
          alpha: 1,
          decay: 0.008 + Math.random() * 0.008
        });
      }
    });

    if (!blastAnimId) {
      renderBlastLoop();
    }
  }

  function renderBlastLoop() {
    if (!cCtx || !celebrationCanvas) return;
    cCtx.clearRect(0, 0, celebrationCanvas.width, celebrationCanvas.height);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.rotSpeed;
      p.alpha -= p.decay;

      if (p.alpha <= 0) {
        particles.splice(i, 1);
        continue;
      }

      cCtx.save();
      cCtx.globalAlpha = Math.max(p.alpha, 0);
      cCtx.translate(p.x, p.y);
      cCtx.rotate((p.rotation * Math.PI) / 180);
      cCtx.fillStyle = p.color;
      cCtx.shadowColor = p.color;
      cCtx.shadowBlur = 10;

      if (p.isRibbon) {
        cCtx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.52);
      } else {
        cCtx.beginPath();
        cCtx.arc(0, 0, p.size, 0, Math.PI * 2);
        cCtx.fill();
      }
      cCtx.restore();
    }

    if (particles.length > 0) {
      blastAnimId = requestAnimationFrame(renderBlastLoop);
    } else {
      blastAnimId = null;
      cCtx.clearRect(0, 0, celebrationCanvas.width, celebrationCanvas.height);
    }
  }

  /* ------------------------------------------------------------------------
     6. TICKET SELECTION -> AUTO-POPULATE REGISTRATION FORM
     ------------------------------------------------------------------------ */
  const TICKET_PRICES = {
    GENERAL: 299,
    VIP: 599,
    PREMIUM: 999
  };

  const selectTicketBtns = document.querySelectorAll('.select-ticket-btn');
  const ticketCategorySelect = document.getElementById('ticketCategory');
  const ticketQuantityInput = document.getElementById('ticketQuantity');
  const liveTotalDisplay = document.getElementById('liveTotalDisplay');
  const registerSection = document.getElementById('register');

  function updateEstimatedTotal() {
    const tier = ticketCategorySelect?.value || '';
    const qty = parseInt(ticketQuantityInput?.value || '0', 10);
    const unitPrice = TICKET_PRICES[tier] || 0;
    const validQty = Number.isInteger(qty) && qty >= 1 && qty <= 10 ? qty : 0;
    const total = unitPrice * validQty;
    if (liveTotalDisplay) {
      liveTotalDisplay.textContent = `₹${total.toLocaleString('en-IN')}`;
    }
  }

  selectTicketBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const chosenTier = btn.getAttribute('data-ticket');
      if (ticketCategorySelect && chosenTier) {
        ticketCategorySelect.value = chosenTier;
        clearFieldError('ticketCategory', 'ticketCategoryError');
        updateEstimatedTotal();
      }
      confirmationPanel?.classList.add('hidden');
      registrationForm?.classList.remove('hidden');
      registerSection?.scrollIntoView({ behavior: 'smooth' });
      document.getElementById('fullName')?.focus({ preventScroll: true });
    });
  });

  ticketCategorySelect?.addEventListener('change', updateEstimatedTotal);
  ticketQuantityInput?.addEventListener('input', updateEstimatedTotal);

  /* ------------------------------------------------------------------------
     7. REGISTRATION FORM VALIDATION, BOOKING REF & QR DIGITAL PASS
     ------------------------------------------------------------------------ */
  const registrationForm = document.getElementById('registrationForm');
  const confirmationPanel = document.getElementById('confirmationPanel');
  const fullNameInput = document.getElementById('fullName');
  const emailInput = document.getElementById('email');
  const mobileInput = document.getElementById('mobile');

  let latestBooking = null;

  function setFieldError(inputId, errorId, message) {
    const input = document.getElementById(inputId);
    const err = document.getElementById(errorId);
    if (input) input.classList.add('input-invalid');
    if (err) err.textContent = message;
  }

  function clearFieldError(inputId, errorId) {
    const input = document.getElementById(inputId);
    const err = document.getElementById(errorId);
    if (input) input.classList.remove('input-invalid');
    if (err) err.textContent = '';
  }

  function normalizeIndianMobile(raw) {
    let digits = raw.replace(/\D/g, '');
    if (digits.startsWith('91') && digits.length === 12) {
      digits = digits.slice(2);
    } else if (digits.startsWith('0') && digits.length === 11) {
      digits = digits.slice(1);
    }
    return digits;
  }

  function validateForm() {
    let isValid = true;

    const nameVal = fullNameInput.value.trim();
    if (!nameVal) {
      setFieldError('fullName', 'fullNameError', 'Full name is required.');
      isValid = false;
    } else if (nameVal.length < 2) {
      setFieldError('fullName', 'fullNameError', 'Please enter at least 2 characters.');
      isValid = false;
    } else {
      clearFieldError('fullName', 'fullNameError');
    }

    const emailVal = emailInput.value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailVal) {
      setFieldError('email', 'emailError', 'Email address is required.');
      isValid = false;
    } else if (!emailRegex.test(emailVal)) {
      setFieldError('email', 'emailError', 'Please enter a valid email address.');
      isValid = false;
    } else {
      clearFieldError('email', 'emailError');
    }

    const rawMobile = mobileInput.value.trim();
    const normalizedMobile = normalizeIndianMobile(rawMobile);
    const indianMobileRegex = /^[6-9]\d{9}$/;
    if (!rawMobile) {
      setFieldError('mobile', 'mobileError', 'Mobile number is required.');
      isValid = false;
    } else if (!indianMobileRegex.test(normalizedMobile)) {
      setFieldError('mobile', 'mobileError', 'Enter a valid 10-digit Indian mobile number (starts with 6–9).');
      isValid = false;
    } else {
      clearFieldError('mobile', 'mobileError');
    }

    const tierVal = ticketCategorySelect.value;
    if (!tierVal || !TICKET_PRICES[tierVal]) {
      setFieldError('ticketCategory', 'ticketCategoryError', 'Please select a ticket category.');
      isValid = false;
    } else {
      clearFieldError('ticketCategory', 'ticketCategoryError');
    }

    const qtyVal = Number(ticketQuantityInput.value);
    if (!Number.isInteger(qtyVal) || qtyVal < 1 || qtyVal > 10) {
      setFieldError('ticketQuantity', 'ticketQuantityError', 'Enter a quantity between 1 and 10.');
      isValid = false;
    } else {
      clearFieldError('ticketQuantity', 'ticketQuantityError');
    }

    return {
      isValid,
      data: {
        name: nameVal,
        email: emailVal,
        mobile: `+91 ${normalizedMobile}`,
        tier: tierVal,
        quantity: qtyVal,
        unitPrice: TICKET_PRICES[tierVal] || 0,
        totalPrice: (TICKET_PRICES[tierVal] || 0) * qtyVal
      }
    };
  }

  function generateBookingRef() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let randomPart = '';
    if (window.crypto && window.crypto.getRandomValues) {
      const arr = new Uint32Array(6);
      window.crypto.getRandomValues(arr);
      for (let i = 0; i < 6; i++) {
        randomPart += chars[arr[i] % chars.length];
      }
    } else {
      for (let i = 0; i < 6; i++) {
        randomPart += chars[Math.floor(Math.random() * chars.length)];
      }
    }
    return `IM27-${randomPart}`;
  }

  function renderFallbackQR(container, payloadText) {
    const canvas = document.createElement('canvas');
    canvas.width = 124;
    canvas.height = 124;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 124, 124);

    let hash = 2166136261;
    for (let i = 0; i < payloadText.length; i++) {
      hash ^= payloadText.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    const size = 21;
    const cell = 5;
    const offset = 9;
    ctx.fillStyle = '#140824';

    function drawFinder(r0, c0) {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          if (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4)) {
            ctx.fillRect(offset + (c0 + c) * cell, offset + (r0 + r) * cell, cell, cell);
          }
        }
      }
    }

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const inFinder =
          (r < 8 && c < 8) ||
          (r < 8 && c >= size - 8) ||
          (r >= size - 8 && c < 8);
        if (inFinder) continue;
        hash = (hash * 1664525 + 1013904223) >>> 0;
        if ((hash & 1) === 1) {
          ctx.fillRect(offset + c * cell, offset + r * cell, cell, cell);
        }
      }
    }

    container.appendChild(canvas);
  }

  function renderQRCode(payloadText) {
    const qrContainer = document.getElementById('qrcode');
    if (!qrContainer) return;
    qrContainer.innerHTML = '';

    if (typeof window.QRCode === 'function') {
      new window.QRCode(qrContainer, {
        text: payloadText,
        width: 124,
        height: 124,
        colorDark: '#140824',
        colorLight: '#ffffff',
        correctLevel: window.QRCode.CorrectLevel.M
      });
    } else {
      renderFallbackQR(qrContainer, payloadText);
    }
  }

  registrationForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const { isValid, data } = validateForm();
    if (!isValid) return;

    const bookingRef = generateBookingRef();
    latestBooking = {
      ...data,
      bookingRef,
      festivalName: 'ISAIMALAI 2027 | ISAI SAARAL',
      festivalDate: '31 January 2027, 4:00 PM IST'
    };

    document.getElementById('confRef').textContent = bookingRef;
    document.getElementById('confName').textContent = data.name;
    document.getElementById('confEmail').textContent = data.email;
    document.getElementById('confMobile').textContent = data.mobile;
    document.getElementById('confTierQty').textContent = `${data.tier} × ${data.quantity}`;
    document.getElementById('confTotal').textContent = `₹${data.totalPrice.toLocaleString('en-IN')}`;

    document.getElementById('passTierBadge').textContent = data.tier;
    document.getElementById('passHolderName').textContent = data.name.toUpperCase();
    document.getElementById('passQty').textContent = `${data.quantity} ${data.quantity > 1 ? 'PASSES' : 'PASS'}`;
    document.getElementById('passRefCode').textContent = bookingRef;

    const qrPayload = JSON.stringify({
      type: 'DEMO_PASS',
      event: 'ISAIMALAI 2027 | ISAI SAARAL',
      date: '2027-01-31T16:00:00+05:30',
      ref: bookingRef,
      name: data.name,
      tier: data.tier,
      qty: data.quantity,
      totalINR: data.totalPrice
    });

    renderQRCode(qrPayload);

    registrationForm.classList.add('hidden');
    confirmationPanel.classList.remove('hidden');
    confirmationPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });

    // Launch Concert Pyrotechnic & Confetti Celebration Blast!
    triggerCelebrationBlast();
  });

  // Replay Celebration Blast
  document.getElementById('replayBlastBtn')?.addEventListener('click', triggerCelebrationBlast);

  // Print Pass
  document.getElementById('printPassBtn')?.addEventListener('click', () => {
    window.print();
  });

  // Download Pass as PNG image rendered via Canvas
  document.getElementById('downloadPassBtn')?.addEventListener('click', () => {
    if (!latestBooking) return;

    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 460;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 900, 460);
    grad.addColorStop(0, '#1e083d');
    grad.addColorStop(0.55, '#591163');
    grad.addColorStop(1, '#120b30');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 900, 460);

    ctx.strokeStyle = '#f5c451';
    ctx.lineWidth = 6;
    ctx.strokeRect(12, 12, 876, 436);

    ctx.fillStyle = '#ffe29a';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('ISAI SAARAL PRESENTS', 44, 58);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 38px Georgia, serif';
    ctx.fillText('ISAIMALAI 2027', 44, 102);

    ctx.fillStyle = '#f5c451';
    ctx.fillRect(690, 46, 166, 44);
    ctx.fillStyle = '#140824';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(latestBooking.tier, 773, 75);
    ctx.textAlign = 'left';

    ctx.strokeStyle = 'rgba(245, 196, 81, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(44, 124);
    ctx.lineTo(856, 124);
    ctx.stroke();

    ctx.fillStyle = '#ffe29a';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('PARTICIPANT NAME', 44, 166);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(latestBooking.name.toUpperCase(), 44, 198);

    ctx.fillStyle = '#ffe29a';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('EVENT DATE & TIME', 44, 248);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('31 JANUARY 2027 • 4:00 PM IST', 44, 276);

    ctx.fillStyle = '#ffe29a';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('QUANTITY & DEMO TOTAL', 44, 324);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(`${latestBooking.quantity} PASS(ES) — ₹${latestBooking.totalPrice.toLocaleString('en-IN')}`, 44, 352);

    ctx.fillStyle = '#00d4ff';
    ctx.font = 'bold 22px monospace';
    ctx.fillText(`REF: ${latestBooking.bookingRef}`, 44, 396);

    const qrSource = document.querySelector('#qrcode canvas') || document.querySelector('#qrcode img');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(664, 152, 192, 218);
    if (qrSource) {
      ctx.drawImage(qrSource, 682, 166, 156, 156);
    }
    ctx.fillStyle = '#140824';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SCAN DEMO PASS', 760, 352);
    ctx.textAlign = 'left';

    ctx.fillStyle = 'rgba(9, 3, 20, 0.8)';
    ctx.fillRect(15, 412, 870, 33);
    ctx.fillStyle = '#ffe29a';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DEMONSTRATION PASS ONLY — NOT AN OFFICIAL VENUE ADMISSION TICKET', 450, 433);

    const link = document.createElement('a');
    link.download = `Isaimalai-2027-Pass-${latestBooking.bookingRef}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  });

  // Register Another
  document.getElementById('newBookingBtn')?.addEventListener('click', () => {
    registrationForm.reset();
    updateEstimatedTotal();
    confirmationPanel.classList.add('hidden');
    registrationForm.classList.remove('hidden');
  });

  /* ------------------------------------------------------------------------
     8. SCROLL REVEAL OBSERVER
     ------------------------------------------------------------------------ */
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    revealItems.forEach((el) => observer.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }
});
