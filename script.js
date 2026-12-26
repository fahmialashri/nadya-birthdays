/* Nadya's Birthday Terminal — Interactive Logic, Dynamic Age, Synth Audio & Animations */

(() => {
  'use strict';

  function formatVersion(age) {
    const major = Math.floor(age / 10);
    const minor = age % 10;
    return `${major}.${minor}`;
  }

  function formatOrdinal(n) {
    const mod100 = n % 100;
    if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
    switch (n % 10) {
      case 1: return `${n}st`;
      case 2: return `${n}nd`;
      case 3: return `${n}rd`;
      default: return `${n}th`;
    }
  }

  function getPatchMessages(age) {
    const ord = formatOrdinal(age);
    return {
      '01': [
        `// "Selamat ulang tahun yang ke-${age}, Nadya."`,
        '// "Aku berharap di usia yang baru ini, setiap harimu selalu dipenuhi dengan alasan untuk tersenyum."',
        '// "Semoga segala urusanmu tahun ini dimudahkan, dan kamu selalu diberikan banyak keberuntungan."',
        '// "Bahagia selalu ya, Nadya."'
      ].join('\n'),
      '02': [
        '// "Aku doakan semua rencana dan impian yang sedang kamu susun bisa terwujud satu per satu dengan indah."',
        '// "Semoga apa yang kamu semogakan segera menjadi nyata."'
      ].join('\n'),
      '03': [
        `// "Once again, happy ${ord} birthday, Nadya."`,
        '// "Stay shining, today and every day after."',
        '// "Semoga tahun ini menjadi salah satu tahun terbaik dalam hidup kamu."',
        '// "Enjoy your special day!"'
      ].join('\n')
    };
  }

  // DOM References
  const headerVersionTitle = document.getElementById('header-version-title');
  const btnScanlines = document.getElementById('btn-scanlines');
  const scanlinesLabel = document.getElementById('scanlines-label');

  const screenBoot = document.getElementById('screen-boot');
  const bootTypewriter = document.getElementById('boot-typewriter');
  const ageInputBox = document.getElementById('age-input-box');
  const inputAge = document.getElementById('input-age');
  const ageInputError = document.getElementById('age-input-error');
  const btnRunSystem = document.getElementById('btn-run-system');
  const btnRunLabel = document.getElementById('btn-run-label');
  const bootPortLabel = document.getElementById('boot-port-label');

  const screenDecrypt = document.getElementById('screen-decrypt');
  const hexDumpEl = document.getElementById('hex-dump');
  const decryptPercentEl = document.getElementById('decrypt-percent');
  const decryptBarEl = document.getElementById('decrypt-bar');
  const decryptAsciiEl = document.getElementById('decrypt-ascii');
  const decryptCompleteEl = document.getElementById('decrypt-complete-msg');
  const decryptSpinner = document.getElementById('decrypt-spinner');

  const crtLineOverlay = document.getElementById('crt-line-overlay');
  const screenDashboard = document.getElementById('screen-dashboard');

  const statusVerLabel = document.getElementById('status-ver-label');
  const btnEditAge = document.getElementById('btn-edit-age');
  const inlineAgeEditor = document.getElementById('inline-age-editor');
  const inputAgeInline = document.getElementById('input-age-inline');
  const btnApplyAge = document.getElementById('btn-apply-age');
  const btnCancelAge = document.getElementById('btn-cancel-age');

  const portraitSig = document.getElementById('portrait-sig');
  const btnScanReveal = document.getElementById('btn-scan-reveal');
  const portraitImg = document.getElementById('portrait-img');
  const portraitScanBeam = document.getElementById('portrait-scan-beam');
  const portraitFooterText = document.getElementById('portrait-footer-text');
  const btnSwapPhoto = document.getElementById('btn-swap-photo');
  const portraitFileInput = document.getElementById('portrait-file-input');

  const patchIndicator = document.getElementById('patch-indicator');
  const patchButtons = document.querySelectorAll('.patch-btn');
  const birthdayHeading = document.getElementById('birthday-heading');
  const birthdaySubheading = document.getElementById('birthday-subheading');
  const messageOutput = document.getElementById('message-output');
  const messageCommit = document.getElementById('message-commit');

  const cakeAgeLabel = document.getElementById('cake-age-label');
  const btnIgniteCake = document.getElementById('btn-ignite-cake');
  const cakeCandlesGroup = document.getElementById('cake-candles-group');
  const cakeFlamesGroup = document.getElementById('cake-flames-group');
  const cakeFooterText = document.getElementById('cake-footer-text');

  const waveformCanvas = document.getElementById('waveform-canvas');
  const btnAudioToggle = document.getElementById('btn-audio-toggle');
  const audioSyncStatus = document.getElementById('audio-sync-status');

  const btnToggleLogs = document.getElementById('btn-toggle-logs');
  const logsBody = document.getElementById('logs-body');
  const logNewAge = document.getElementById('log-new-age');

  // State
  let currentAge = null;
  let activePatchId = '01';
  let scanlinesEnabled = true;
  let messageTimer = null;
  let candlesLit = false;
  let flameNodes = [];
  let flameRaf = null;
  let logsExpanded = true;

  // Audio Synth State (Web Audio API Happy Birthday Chiptune + AnalyserNode FFT=2048)
  let audioCtx = null;
  let analyser = null;
  let masterGain = null;
  let audioPlaying = false;
  let melodyTimer = null;
  let noteIndex = 0;
  let waveformRaf = null;
  let timeDomainData = null;

  const BIRTHDAY_MELODY = [
    [261.63, 0.35], [261.63, 0.2], [293.66, 0.5], [261.63, 0.5], [349.23, 0.5], [329.63, 0.9],
    [261.63, 0.35], [261.63, 0.2], [293.66, 0.5], [261.63, 0.5], [392.00, 0.5], [349.23, 0.9],
    [261.63, 0.35], [261.63, 0.2], [523.25, 0.5], [440.00, 0.5], [349.23, 0.5], [329.63, 0.5], [293.66, 0.85],
    [466.16, 0.35], [466.16, 0.2], [440.00, 0.5], [349.23, 0.5], [392.00, 0.5], [349.23, 1.05]
  ];

  function parseValidAge(rawValue) {
    const trimmed = String(rawValue || '').trim();
    if (!/^\d{1,2}$/.test(trimmed)) return null;
    const num = parseInt(trimmed, 10);
    if (Number.isNaN(num) || num < 1 || num > 99) return null;
    return num;
  }

  function updateBootPreviewLabels(age) {
    if (age !== null) {
      const ver = formatVersion(age);
      headerVersionTitle.textContent = `NADYA_SYSTEM_UPDATE_V${ver}`;
      btnRunLabel.textContent = `[ RUN NADYA.v${ver} ? ]`;
      bootPortLabel.textContent = `PORT: ${age}`;
      document.title = `Nadya's ${formatOrdinal(age)} Birthday Terminal`;
    } else {
      headerVersionTitle.textContent = 'NADYA_SYSTEM_UPDATE_V?.?';
      btnRunLabel.textContent = '[ RUN NADYA.v?.? ? ]';
      bootPortLabel.textContent = 'PORT: ??';
      document.title = "Nadya's Birthday Terminal";
    }
  }

  function applyAgeToDashboard(age, retypeMessage = true) {
    currentAge = age;
    const ver = formatVersion(age);
    const ordLower = formatOrdinal(age);
    const ordUpper = ordLower.toUpperCase();

    document.title = `Nadya's ${ordLower} Birthday Terminal`;
    headerVersionTitle.textContent = `NADYA_SYSTEM_UPDATE_V${ver}`;
    statusVerLabel.textContent = `VER: ${ver}`;
    portraitSig.textContent = `SIG: NADYA-${age}`;

    const headingText = `HAPPY ${ordUpper} BIRTHDAY, NADYA`;
    birthdayHeading.textContent = headingText;
    birthdaySubheading.textContent = headingText;
    messageCommit.textContent = `/* commit: nadya_${ordLower} // build: stable // mode: celebration */`;

    cakeAgeLabel.textContent = `AGE=${age}`;
    logNewAge.textContent = `LOG> new_age: ${age}`;

    // Rebuild candles dynamically for Nadya's entered age
    buildCandles(age);
    if (candlesLit) {
      btnIgniteCake.disabled = true;
      btnIgniteCake.textContent = `LIT=${age}/${age}`;
      cakeFooterText.textContent = `// tap IGNITE_${age} // candles=ON`;
      flameNodes.forEach((f) => {
        f.el.style.display = 'inline';
      });
    } else {
      btnIgniteCake.disabled = false;
      btnIgniteCake.textContent = `IGNITE_${age}`;
      cakeFooterText.textContent = `// tap IGNITE_${age} // candles=OFF`;
    }

    if (retypeMessage) {
      activatePatch(activePatchId);
    }
  }

  /* ---------------- Scanlines Toggle ---------------- */
  btnScanlines.addEventListener('click', () => {
    scanlinesEnabled = !scanlinesEnabled;
    document.body.classList.toggle('scanlines-off', !scanlinesEnabled);
    scanlinesLabel.textContent = scanlinesEnabled ? 'SCANLINES: ON' : 'SCANLINES: OFF';
    btnScanlines.setAttribute('aria-pressed', String(scanlinesEnabled));
  });

  /* ---------------- Screen 1: Boot Typewriter & Age Input ---------------- */
  function startBootTypewriter() {
    const targetText = 'INITIALIZING_ACCESS_PROTOCOL...';
    let idx = 0;
    bootTypewriter.textContent = '';

    const interval = setInterval(() => {
      idx += 1;
      bootTypewriter.textContent = targetText.slice(0, idx);
      if (idx >= targetText.length) {
        clearInterval(interval);
      }
    }, 45);
  }

  inputAge.addEventListener('input', () => {
    // Limit to 2 digits max
    const cleaned = inputAge.value.replace(/\D/g, '').slice(0, 2);
    if (inputAge.value !== cleaned) {
      inputAge.value = cleaned;
    }
    const valid = parseValidAge(cleaned);
    if (valid !== null) {
      ageInputError.classList.add('hidden');
    }
    updateBootPreviewLabels(valid);
  });

  inputAge.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      btnRunSystem.click();
    }
  });

  /* ---------------- Screen 2: Decryption Stream ---------------- */
  function generateHexBlock(lines = 18) {
    const chars = '0123456789ABCDEF';
    const out = [];
    for (let i = 0; i < lines; i++) {
      let addr = '0x';
      for (let a = 0; a < 5; a++) addr += chars[Math.floor(Math.random() * 16)];
      let payload = '';
      for (let p = 0; p < 52; p++) payload += chars[Math.floor(Math.random() * 16)];
      out.push(`${addr}  ${payload}`);
    }
    return out.join('\n');
  }

  function runDecryptionSequence(age) {
    screenBoot.classList.add('hidden');
    screenDecrypt.classList.remove('hidden');

    const totalDuration = 2700;
    const startTime = performance.now();

    hexDumpEl.textContent = generateHexBlock(18);
    const hexInterval = setInterval(() => {
      hexDumpEl.textContent = generateHexBlock(18);
    }, 85);

    function step(now) {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / totalDuration);
      const pct = Math.round(progress * 100);
      const filled = Math.round((pct / 100) * 10);
      const asciiBar = '█'.repeat(filled) + '░'.repeat(10 - filled);

      decryptPercentEl.textContent = `${pct}%`;
      decryptBarEl.style.width = `${pct}%`;
      decryptAsciiEl.textContent = `[${asciiBar}] // checksum: ${pct >= 100 ? 'OK' : 'RUN'} // entropy: HIGH`;

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        clearInterval(hexInterval);
        decryptSpinner.classList.remove('spin');
        decryptCompleteEl.classList.remove('hidden');

        setTimeout(() => {
          screenDecrypt.classList.add('hidden');
          crtLineOverlay.classList.remove('hidden');

          setTimeout(() => {
            crtLineOverlay.classList.add('hidden');
            screenDashboard.classList.remove('hidden');
            screenDashboard.classList.add('crt-expand');
            applyAgeToDashboard(age, true);
            startWaveformLoop();
          }, 420);
        }, 420);
      }
    }

    requestAnimationFrame(step);
  }

  btnRunSystem.addEventListener('click', () => {
    const age = parseValidAge(inputAge.value);
    if (age === null) {
      ageInputError.classList.remove('hidden');
      ageInputBox.classList.remove('shake');
      void ageInputBox.offsetWidth;
      ageInputBox.classList.add('shake');
      inputAge.focus();
      return;
    }

    ageInputError.classList.add('hidden');
    btnRunSystem.disabled = true;
    initAndPlayAudio();
    runDecryptionSequence(age);
  });

  /* ---------------- Screen 3: Inline Age Editor ---------------- */
  btnEditAge.addEventListener('click', () => {
    inlineAgeEditor.classList.toggle('hidden');
    if (!inlineAgeEditor.classList.contains('hidden')) {
      inputAgeInline.value = currentAge !== null ? String(currentAge) : '';
      inputAgeInline.focus();
      inputAgeInline.select();
    }
  });

  btnCancelAge.addEventListener('click', () => {
    inlineAgeEditor.classList.add('hidden');
  });

  function commitInlineAge() {
    const newAge = parseValidAge(inputAgeInline.value);
    if (newAge === null) {
      inputAgeInline.focus();
      return;
    }
    inlineAgeEditor.classList.add('hidden');
    applyAgeToDashboard(newAge, true);
  }

  btnApplyAge.addEventListener('click', commitInlineAge);
  inputAgeInline.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      commitInlineAge();
    } else if (e.key === 'Escape') {
      inlineAgeEditor.classList.add('hidden');
    }
  });

  /* ---------------- Screen 3: Portrait Scan Reveal ---------------- */
  btnScanReveal.addEventListener('click', () => {
    if (btnScanReveal.disabled) return;
    btnScanReveal.disabled = true;
    btnScanReveal.textContent = 'SCANNED';

    portraitScanBeam.classList.remove('hidden');
    setTimeout(() => {
      portraitImg.classList.remove('state-locked');
      portraitImg.classList.add('state-revealed');
      portraitFooterText.textContent = '// tap SCAN_REVEAL // scan_state=REVEALED';
    }, 260);

    setTimeout(() => {
      portraitScanBeam.classList.add('hidden');
    }, 800);
  });

  btnSwapPhoto.addEventListener('click', () => {
    portraitFileInput.click();
  });

  portraitFileInput.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (typeof ev.target.result === 'string') {
        portraitImg.src = ev.target.result;
      }
    };
    reader.readAsDataURL(file);
  });

  /* ---------------- Screen 3: Message Patches Typewriter ---------------- */
  function activatePatch(patchId) {
    activePatchId = patchId;
    if (messageTimer) {
      clearInterval(messageTimer);
      messageTimer = null;
    }

    patchIndicator.textContent = `PATCH=${patchId}`;
    patchButtons.forEach((btn) => {
      const isMatch = btn.dataset.patch === patchId;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-selected', String(isMatch));
    });

    const messages = getPatchMessages(currentAge || 21);
    const fullText = messages[patchId] || messages['01'];
    let idx = 0;

    function renderTyped(textSlice) {
      messageOutput.textContent = textSlice;
      const cursor = document.createElement('span');
      cursor.className = 'cursor-block';
      cursor.setAttribute('aria-hidden', 'true');
      cursor.innerHTML = '&nbsp;';
      messageOutput.appendChild(cursor);
    }

    renderTyped('');
    messageTimer = setInterval(() => {
      idx += 2;
      if (idx >= fullText.length) {
        renderTyped(fullText);
        clearInterval(messageTimer);
        messageTimer = null;
      } else {
        renderTyped(fullText.slice(0, idx));
      }
    }, 18);
  }

  patchButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activatePatch(btn.dataset.patch);
    });
  });

  /* ---------------- Screen 3: Dynamic N-Candle Cake SVG ---------------- */
  function buildCandles(count) {
    const svgNS = 'http://www.w3.org/2000/svg';
    cakeCandlesGroup.innerHTML = '';
    cakeFlamesGroup.innerHTML = '';
    flameNodes = [];

    const safeCount = Math.max(1, Math.min(99, count));
    const useTwoRows = safeCount > 12;
    const backCount = useTwoRows ? Math.ceil(safeCount / 2) : safeCount;
    const frontCount = useTwoRows ? Math.floor(safeCount / 2) : 0;

    const strokeW = safeCount > 36 ? 1.3 : 2;
    const flameHalfW = safeCount > 36 ? 2.6 : 4.2;

    function addRow(rowCount, xStart, xEnd, yTop, yBottom, flameFill, rowOpacity) {
      if (rowCount <= 0) return;
      for (let i = 0; i < rowCount; i++) {
        const x = rowCount === 1
          ? (xStart + xEnd) / 2
          : +(xStart + (i * (xEnd - xStart)) / (rowCount - 1)).toFixed(2);

        const body = document.createElementNS(svgNS, 'line');
        body.setAttribute('x1', String(x));
        body.setAttribute('y1', String(yTop));
        body.setAttribute('x2', String(x));
        body.setAttribute('y2', String(yBottom));
        body.setAttribute('stroke', 'rgba(0,255,65,0.95)');
        body.setAttribute('stroke-width', String(strokeW));
        body.setAttribute('opacity', String(rowOpacity));
        cakeCandlesGroup.appendChild(body);

        const wick = document.createElementNS(svgNS, 'line');
        wick.setAttribute('x1', String(x));
        wick.setAttribute('y1', String(yTop - 6));
        wick.setAttribute('x2', String(x));
        wick.setAttribute('y2', String(yTop));
        wick.setAttribute('stroke', 'rgba(0,255,65,0.75)');
        wick.setAttribute('stroke-width', String(Math.max(1, strokeW - 0.5)));
        cakeCandlesGroup.appendChild(wick);

        const tipY = yTop - 19;
        const baseY = yTop - 4;
        const midY1 = yTop - 13;
        const midY2 = yTop - 7;
        const flame = document.createElementNS(svgNS, 'path');
        flame.setAttribute(
          'd',
          `M ${x} ${tipY} C ${x - flameHalfW} ${midY1}, ${x - flameHalfW * 0.65} ${midY2}, ${x} ${baseY} C ${x + flameHalfW * 0.65} ${midY2}, ${x + flameHalfW} ${midY1}, ${x} ${tipY} Z`
        );
        flame.setAttribute('fill', flameFill);
        flame.setAttribute('stroke', '#00ff41');
        flame.setAttribute('stroke-width', String(Math.max(0.9, strokeW - 0.7)));
        flame.style.transformOrigin = '50% 80%';
        flame.style.transformBox = 'fill-box';
        flame.style.display = 'none';
        cakeFlamesGroup.appendChild(flame);
        flameNodes.push({ el: flame, phase: Math.random() * Math.PI * 2, speed: 5 + Math.random() * 5 });
      }
    }

    // Back row sits cleanly across top tier (x = 140..280)
    const backSpan = backCount <= 5 ? [175, 245] : [140, 280];
    addRow(backCount, backSpan[0], backSpan[1], 55, 95, 'rgba(0,255,65,0.28)', 1);

    // Front row staggered slightly inside (x = 148..272)
    if (frontCount > 0) {
      const frontSpan = frontCount <= 5 ? [180, 240] : [148, 272];
      addRow(frontCount, frontSpan[0], frontSpan[1], 70, 95, 'rgba(0,255,65,0.22)', 0.95);
    }
  }

  function animateFlames(ts) {
    const t = ts * 0.001;
    for (let i = 0; i < flameNodes.length; i++) {
      const f = flameNodes[i];
      const wave = Math.sin(t * f.speed + f.phase) * 0.5 + Math.cos(t * (f.speed * 1.37) + f.phase) * 0.5;
      const scale = 0.84 + (wave + 1) * 0.13;
      const opacity = 0.45 + (wave + 1) * 0.275;
      f.el.style.opacity = opacity.toFixed(2);
      f.el.style.transform = `scale(${scale.toFixed(3)})`;
    }
    flameRaf = requestAnimationFrame(animateFlames);
  }

  btnIgniteCake.addEventListener('click', () => {
    if (candlesLit || currentAge === null) return;
    candlesLit = true;
    btnIgniteCake.disabled = true;
    btnIgniteCake.textContent = `LIT=${currentAge}/${currentAge}`;
    cakeFooterText.textContent = `// tap IGNITE_${currentAge} // candles=ON`;

    flameNodes.forEach((f) => {
      f.el.style.display = 'inline';
    });

    if (!flameRaf) {
      flameRaf = requestAnimationFrame(animateFlames);
    }
  });

  /* ---------------- Screen 3: Web Audio Synth + Realtime Oscilloscope ---------------- */
  function scheduleNextNote() {
    if (!audioPlaying || !audioCtx || !masterGain) return;

    const [freq, dur] = BIRTHDAY_MELODY[noteIndex % BIRTHDAY_MELODY.length];
    noteIndex = (noteIndex + 1) % BIRTHDAY_MELODY.length;

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const noteGain = audioCtx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    noteGain.gain.setValueAtTime(0.001, now);
    noteGain.gain.exponentialRampToValueAtTime(0.18, now + 0.03);
    noteGain.gain.exponentialRampToValueAtTime(0.001, now + dur * 0.92);

    osc.connect(noteGain);
    noteGain.connect(masterGain);

    osc.start(now);
    osc.stop(now + dur);

    melodyTimer = setTimeout(scheduleNextNote, dur * 1000);
  }

  function initAndPlayAudio() {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;

      if (!audioCtx) {
        audioCtx = new AudioContextClass();
        analyser = audioCtx.createAnalyser();
        analyser.fftSize = 2048;
        analyser.smoothingTimeConstant = 0.8;
        timeDomainData = new Uint8Array(analyser.frequencyBinCount);

        masterGain = audioCtx.createGain();
        masterGain.gain.value = 0.65;
        masterGain.connect(analyser);
        analyser.connect(audioCtx.destination);
      }

      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }

      if (!audioPlaying) {
        audioPlaying = true;
        audioSyncStatus.textContent = 'SYNC=ACTIVE';
        btnAudioToggle.textContent = 'realtime';
        scheduleNextNote();
      }
    } catch (_) {
      // Gracefully degrade if Web Audio is unavailable
    }
  }

  function stopAudio() {
    audioPlaying = false;
    if (melodyTimer) {
      clearTimeout(melodyTimer);
      melodyTimer = null;
    }
    audioSyncStatus.textContent = 'SYNC=PAUSED';
    btnAudioToggle.textContent = 'muted';
  }

  btnAudioToggle.addEventListener('click', () => {
    if (audioPlaying) {
      stopAudio();
    } else {
      initAndPlayAudio();
    }
  });

  function startWaveformLoop() {
    if (waveformRaf) return;
    const ctx = waveformCanvas.getContext('2d');
    if (!ctx) return;

    function draw() {
      const rect = waveformCanvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.max(180, Math.round(rect.width * dpr));
      const targetH = Math.max(80, Math.round(rect.height * dpr));
      if (waveformCanvas.width !== targetW || waveformCanvas.height !== targetH) {
        waveformCanvas.width = targetW;
        waveformCanvas.height = targetH;
      }

      const w = waveformCanvas.width;
      const h = waveformCanvas.height;

      ctx.fillStyle = '#0a0a0a';
      ctx.fillRect(0, 0, w, h);

      ctx.lineWidth = Math.max(1.5, 1.5 * dpr);
      ctx.strokeStyle = '#00ff41';
      ctx.shadowColor = 'rgba(0, 255, 65, 0.7)';
      ctx.shadowBlur = 6 * dpr;

      ctx.beginPath();
      if (analyser && timeDomainData && audioPlaying) {
        analyser.getByteTimeDomainData(timeDomainData);
        const sliceWidth = w / timeDomainData.length;
        let x = 0;
        for (let i = 0; i < timeDomainData.length; i++) {
          const v = (timeDomainData[i] - 128) / 128;
          const y = h / 2 + v * (h * 0.42);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
          x += sliceWidth;
        }
      } else {
        ctx.moveTo(0, h / 2);
        ctx.lineTo(w, h / 2);
      }
      ctx.stroke();

      waveformRaf = requestAnimationFrame(draw);
    }

    waveformRaf = requestAnimationFrame(draw);
  }

  /* ---------------- Screen 3: Post Run Logs Toggle ---------------- */
  btnToggleLogs.addEventListener('click', () => {
    logsExpanded = !logsExpanded;
    logsBody.classList.toggle('collapsed', !logsExpanded);
    btnToggleLogs.textContent = logsExpanded ? 'COLLAPSE_LOGS' : 'EXPAND_LOGS';
    btnToggleLogs.setAttribute('aria-expanded', String(logsExpanded));
  });

  /* ---------------- Initialize ---------------- */
  startBootTypewriter();
})();
