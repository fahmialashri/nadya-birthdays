/* Nadya's Birthday Terminal — Interactive Logic, Blow Candles, Make a Wish & Dedicated Memory Card Section */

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
  const celebrationCanvas = document.getElementById('celebration-canvas');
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
  const decryptAsciiSpinner = document.getElementById('decrypt-ascii-spinner');

  const crtLineOverlay = document.getElementById('crt-line-overlay');
  const screenDashboard = document.getElementById('screen-dashboard');

  const statusVerLabel = document.getElementById('status-ver-label');
  const btnEditAge = document.getElementById('btn-edit-age');
  const btnJumpMemory = document.getElementById('btn-jump-memory');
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
  const cakeSmokeGroup = document.getElementById('cake-smoke-group');
  const cakeBlowBar = document.getElementById('cake-blow-bar');
  const btnBlowCandles = document.getElementById('btn-blow-candles');
  const btnMicBlow = document.getElementById('btn-mic-blow');
  const wishBox = document.getElementById('wish-box');
  const btnRelightCake = document.getElementById('btn-relight-cake');
  const wishInputGroup = document.getElementById('wish-input-group');
  const inputWish = document.getElementById('input-wish');
  const btnLockWish = document.getElementById('btn-lock-wish');
  const wishSealedMsg = document.getElementById('wish-sealed-msg');
  const cakeFooterText = document.getElementById('cake-footer-text');

  const waveformCanvas = document.getElementById('waveform-canvas');
  const btnAudioToggle = document.getElementById('btn-audio-toggle');
  const audioSyncStatus = document.getElementById('audio-sync-status');

  // Dedicated Memory Card Section Elements
  const sectionMemoryCard = document.getElementById('section-memory-card');
  const memoryCardImg = document.getElementById('memory-card-img');
  const memoryInfoFile = document.getElementById('memory-info-file');
  const memoryInfoAge = document.getElementById('memory-info-age');
  const memoryInfoCandles = document.getElementById('memory-info-candles');
  const memoryInfoWish = document.getElementById('memory-info-wish');
  const memoryStatusLine = document.getElementById('memory-status-line');
  const btnRefreshMemory = document.getElementById('btn-refresh-memory');
  const btnDownloadMemory = document.getElementById('btn-download-memory');
  const btnShareMemory = document.getElementById('btn-share-memory');

  const btnToggleLogs = document.getElementById('btn-toggle-logs');
  const logsBody = document.getElementById('logs-body');
  const logNewAge = document.getElementById('log-new-age');
  const logWishEntry = document.getElementById('log-wish-entry');

  // State
  let currentAge = null;
  let activePatchId = '01';
  let scanlinesEnabled = true;
  let messageTimer = null;
  let candleState = 'OFF'; // 'OFF' | 'LIT' | 'BLOWN'
  let flameNodes = [];
  let flameRaf = null;
  let logsExpanded = true;
  let sealedWishText = '';
  let sealedWishHash = '';

  // Memory Card Export State
  let latestMemoryCanvas = null;
  let latestMemoryBlob = null;
  let latestMemoryObjectUrl = null;
  let latestMemoryDataUrl = '';
  let latestMemoryFilename = 'nadya-birthday-memory.png';

  // Mic Blow State
  let micStream = null;
  let micCtx = null;
  let micAnalyser = null;
  let micRaf = null;
  let micListening = false;

  // Audio Synth State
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
      headerVersionTitle.textContent = `>_ NADYA_SYSTEM_UPDATE_V${ver}`;
      btnRunLabel.textContent = `[ RUN NADYA.v${ver} ? ]`;
      bootPortLabel.textContent = `PORT: ${age}`;
      document.title = `Nadya's ${formatOrdinal(age)} Birthday Terminal`;
    } else {
      headerVersionTitle.textContent = '>_ NADYA_SYSTEM_UPDATE_V?.?';
      btnRunLabel.textContent = '[ RUN NADYA.v?.? ? ]';
      bootPortLabel.textContent = 'PORT: ??';
      document.title = "Nadya's Birthday Terminal";
    }
  }

  function syncCakeUI() {
    if (currentAge === null) return;
    cakeAgeLabel.textContent = `AGE=${currentAge}`;

    if (candleState === 'OFF') {
      btnIgniteCake.disabled = false;
      btnIgniteCake.textContent = `IGNITE_${currentAge}`;
      cakeBlowBar.classList.add('hidden');
      wishBox.classList.add('hidden');
      cakeFooterText.textContent = `// tap IGNITE_${currentAge} // candles=OFF`;
      flameNodes.forEach((f) => { f.el.style.display = 'none'; });
    } else if (candleState === 'LIT') {
      btnIgniteCake.disabled = true;
      btnIgniteCake.textContent = `LIT=${currentAge}/${currentAge}`;
      cakeBlowBar.classList.remove('hidden');
      wishBox.classList.add('hidden');
      cakeFooterText.textContent = `// tap BLOW_CANDLES atau tiup mic // candles=ON`;
      flameNodes.forEach((f) => { f.el.style.display = 'inline'; });
      if (!flameRaf) flameRaf = requestAnimationFrame(animateFlames);
    } else if (candleState === 'BLOWN') {
      btnIgniteCake.disabled = true;
      btnIgniteCake.textContent = `BLOWN=${currentAge}/${currentAge}`;
      cakeBlowBar.classList.add('hidden');
      wishBox.classList.remove('hidden');
      cakeFooterText.textContent = `// candles=EXTINGUISHED // make_a_wish=ACTIVE`;
      flameNodes.forEach((f) => { f.el.style.display = 'none'; });
    }
  }

  function applyAgeToDashboard(age, retypeMessage = true) {
    currentAge = age;
    const ver = formatVersion(age);
    const ordLower = formatOrdinal(age);
    const ordUpper = ordLower.toUpperCase();

    document.title = `Nadya's ${ordLower} Birthday Terminal`;
    headerVersionTitle.textContent = `>_ NADYA_SYSTEM_UPDATE_V${ver}`;
    statusVerLabel.textContent = `VER: ${ver}`;
    portraitSig.textContent = `SIG: NADYA-${age}`;

    const headingText = `HAPPY ${ordUpper} BIRTHDAY, NADYA`;
    birthdayHeading.textContent = headingText;
    birthdaySubheading.textContent = headingText;
    messageCommit.textContent = `/* commit: nadya_${ordLower} // build: stable // mode: celebration */`;

    logNewAge.textContent = `LOG> new_age: ${age}`;

    buildCandles(age);
    syncCakeUI();
    renderMemoryCardPreview();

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
    const spinFrames = ['|', '/', '-', '\\'];
    let spinIdx = 0;

    hexDumpEl.textContent = generateHexBlock(18);
    const hexInterval = setInterval(() => {
      hexDumpEl.textContent = generateHexBlock(18);
      spinIdx = (spinIdx + 1) % spinFrames.length;
      decryptAsciiSpinner.textContent = spinFrames[spinIdx];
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
        decryptAsciiSpinner.textContent = '*';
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

  /* ---------------- Screen 3: Inline Age Editor & Jump to Memory ---------------- */
  btnEditAge.addEventListener('click', () => {
    inlineAgeEditor.classList.toggle('hidden');
    if (!inlineAgeEditor.classList.contains('hidden')) {
      inputAgeInline.value = currentAge !== null ? String(currentAge) : '';
      inputAgeInline.focus();
      inputAgeInline.select();
    }
  });

  btnJumpMemory.addEventListener('click', () => {
    renderMemoryCardPreview();
    sectionMemoryCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    sectionMemoryCard.classList.add('highlight-pulse');
    setTimeout(() => sectionMemoryCard.classList.remove('highlight-pulse'), 1000);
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
      renderMemoryCardPreview();
    }, 260);

    setTimeout(() => {
      portraitScanBeam.classList.add('hidden');
    }, 800);
  });

  btnSwapPhoto.addEventListener('click', () => {
    portraitFileInput.click();
  });

  portraitImg.addEventListener('load', () => {
    if (currentAge !== null) {
      renderMemoryCardPreview();
    }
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

  /* ---------------- Screen 3: Dynamic N-Candle Cake, Blow & Make a Wish ---------------- */
  function buildCandles(count) {
    const svgNS = 'http://www.w3.org/2000/svg';
    cakeCandlesGroup.innerHTML = '';
    cakeFlamesGroup.innerHTML = '';
    cakeSmokeGroup.innerHTML = '';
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

        flameNodes.push({ el: flame, phase: Math.random() * Math.PI * 2, speed: 5 + Math.random() * 5, x, yTop });
      }
    }

    const backSpan = backCount <= 5 ? [175, 245] : [140, 280];
    addRow(backCount, backSpan[0], backSpan[1], 55, 95, 'rgba(0,255,65,0.28)', 1);

    if (frontCount > 0) {
      const frontSpan = frontCount <= 5 ? [180, 240] : [148, 272];
      addRow(frontCount, frontSpan[0], frontSpan[1], 70, 95, 'rgba(0,255,65,0.22)', 0.95);
    }
  }

  function animateFlames(ts) {
    if (candleState !== 'LIT') {
      flameRaf = null;
      return;
    }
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

  function spawnSmokeWisp(x, yTop) {
    const svgNS = 'http://www.w3.org/2000/svg';
    const wisp = document.createElementNS(svgNS, 'path');
    const drift = (Math.random() - 0.5) * 14;
    wisp.setAttribute(
      'd',
      `M ${x} ${yTop - 6} Q ${x + drift * 0.5} ${yTop - 16}, ${x + drift} ${yTop - 26}`
    );
    wisp.setAttribute('stroke', 'rgba(0,255,65,0.65)');
    wisp.setAttribute('stroke-width', '1.4');
    wisp.setAttribute('fill', 'none');
    wisp.setAttribute('class', 'smoke-wisp');
    cakeSmokeGroup.appendChild(wisp);
    setTimeout(() => {
      if (wisp.parentNode) wisp.parentNode.removeChild(wisp);
    }, 1650);
  }

  function stopMicListening() {
    micListening = false;
    if (micRaf) {
      cancelAnimationFrame(micRaf);
      micRaf = null;
    }
    if (micStream) {
      micStream.getTracks().forEach((tr) => tr.stop());
      micStream = null;
    }
    if (micCtx) {
      try { micCtx.close(); } catch (_) {}
      micCtx = null;
    }
    micAnalyser = null;
    btnMicBlow.textContent = '[MIC_BLOW: OFF]';
  }

  function triggerBlowCandles() {
    if (candleState !== 'LIT' || currentAge === null) return;
    stopMicListening();

    btnBlowCandles.disabled = true;
    btnBlowCandles.textContent = 'BLOWING...';

    const sorted = [...flameNodes].sort((a, b) => a.x - b.x);
    const totalSpread = 520;
    const stepMs = sorted.length > 1 ? totalSpread / (sorted.length - 1) : 0;

    sorted.forEach((f, idx) => {
      setTimeout(() => {
        f.el.style.display = 'none';
        spawnSmokeWisp(f.x, f.yTop);
      }, Math.round(idx * stepMs));
    });

    setTimeout(() => {
      candleState = 'BLOWN';
      btnBlowCandles.disabled = false;
      btnBlowCandles.textContent = 'BLOW_CANDLES';
      syncCakeUI();
      renderMemoryCardPreview();
      triggerMatrixCelebration();
      if (!sealedWishText) {
        inputWish.focus();
      }
    }, totalSpread + 120);
  }

  async function toggleMicBlow() {
    if (micListening) {
      stopMicListening();
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      btnMicBlow.textContent = '[MIC_UNAVAILABLE]';
      return;
    }
    try {
      btnMicBlow.textContent = '[MIC_INIT...]';
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AC = window.AudioContext || window.webkitAudioContext;
      micCtx = new AC();
      const source = micCtx.createMediaStreamSource(micStream);
      micAnalyser = micCtx.createAnalyser();
      micAnalyser.fftSize = 512;
      source.connect(micAnalyser);

      const buf = new Uint8Array(micAnalyser.frequencyBinCount);
      micListening = true;
      btnMicBlow.textContent = '[MIC_BLOW: LISTENING]';

      let loudFrames = 0;
      function listenLoop() {
        if (!micListening || candleState !== 'LIT') {
          stopMicListening();
          return;
        }
        micAnalyser.getByteFrequencyData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i++) sum += buf[i];
        const avg = sum / buf.length;
        if (avg > 42) {
          loudFrames += 1;
          if (loudFrames >= 5) {
            triggerBlowCandles();
            return;
          }
        } else {
          loudFrames = Math.max(0, loudFrames - 1);
        }
        micRaf = requestAnimationFrame(listenLoop);
      }
      micRaf = requestAnimationFrame(listenLoop);
    } catch (_) {
      stopMicListening();
      btnMicBlow.textContent = '[MIC_DENIED // TAP BLOW]';
    }
  }

  btnIgniteCake.addEventListener('click', () => {
    if (candleState !== 'OFF' || currentAge === null) return;
    candleState = 'LIT';
    syncCakeUI();
    renderMemoryCardPreview();
  });

  btnBlowCandles.addEventListener('click', triggerBlowCandles);
  btnMicBlow.addEventListener('click', toggleMicBlow);

  btnRelightCake.addEventListener('click', () => {
    if (currentAge === null) return;
    candleState = 'LIT';
    syncCakeUI();
    renderMemoryCardPreview();
  });

  function lockWish() {
    const raw = inputWish.value.trim();
    if (!raw) {
      inputWish.focus();
      return;
    }
    sealedWishText = raw;
    const hexChars = '0123456789ABCDEF';
    let hash = '0x';
    for (let i = 0; i < 8; i++) hash += hexChars[Math.floor(Math.random() * 16)];
    sealedWishHash = hash;

    wishInputGroup.classList.add('hidden');
    wishSealedMsg.classList.remove('hidden');
    wishSealedMsg.textContent = `WISH_SEALED :: "${sealedWishText}" // HASH=${sealedWishHash} // SENT_TO_UNIVERSE`;

    logWishEntry.textContent = `LOG> wish_sealed: "${sealedWishText}" (${sealedWishHash})`;
    logWishEntry.classList.remove('hidden');
    renderMemoryCardPreview();
    triggerMatrixCelebration();
  }

  btnLockWish.addEventListener('click', lockWish);
  inputWish.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      lockWish();
    }
  });

  /* ---------------- Matrix ASCII Celebration Rain ---------------- */
  let celebrationRaf = null;
  function triggerMatrixCelebration() {
    if (!celebrationCanvas) return;
    const ctx = celebrationCanvas.getContext('2d');
    if (!ctx) return;

    if (celebrationRaf) {
      cancelAnimationFrame(celebrationRaf);
      celebrationRaf = null;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    celebrationCanvas.width = Math.round(vw * dpr);
    celebrationCanvas.height = Math.round(vh * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    celebrationCanvas.classList.remove('hidden');

    const glyphs = '01*+#:.=<>NADYA';
    const particles = [];
    const count = Math.min(90, Math.max(45, Math.floor(vw / 14)));
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * vw,
        y: -20 - Math.random() * vh * 0.6,
        vy: 140 + Math.random() * 220,
        vx: (Math.random() - 0.5) * 40,
        char: glyphs[Math.floor(Math.random() * glyphs.length)],
        size: 11 + Math.floor(Math.random() * 7),
        alpha: 0.6 + Math.random() * 0.4
      });
    }

    const duration = 2400;
    const start = performance.now();
    let last = start;

    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const elapsed = now - start;
      const fadeOut = elapsed > 1600 ? Math.max(0, 1 - (elapsed - 1600) / 800) : 1;

      ctx.clearRect(0, 0, vw, vh);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (Math.random() < 0.08) {
          p.char = glyphs[Math.floor(Math.random() * glyphs.length)];
        }
        ctx.font = `600 ${p.size}px ui-monospace, SFMono-Regular, Menlo, monospace`;
        ctx.fillStyle = `rgba(0, 255, 65, ${(p.alpha * fadeOut).toFixed(3)})`;
        ctx.fillText(p.char, p.x, p.y);
      }

      if (elapsed < duration) {
        celebrationRaf = requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, vw, vh);
        celebrationCanvas.classList.add('hidden');
        celebrationRaf = null;
      }
    }

    celebrationRaf = requestAnimationFrame(frame);
  }

  /* ---------------- Dedicated MEMORY_CARD :: ARCHIVE Renderer & Reliable Save ---------------- */
  function wrapCanvasText(ctx, text, maxWidth) {
    const words = text.split(' ');
    const lines = [];
    let line = '';
    for (let i = 0; i < words.length; i++) {
      const test = line ? `${line} ${words[i]}` : words[i];
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = words[i];
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  function drawMonochromePortrait(targetCtx, imgEl, destX, destY, destW, destH) {
    if (!imgEl || !imgEl.complete || !imgEl.naturalWidth) {
      targetCtx.fillStyle = '#111111';
      targetCtx.fillRect(destX, destY, destW, destH);
      return;
    }

    const nw = imgEl.naturalWidth;
    const nh = imgEl.naturalHeight;
    const targetRatio = destW / destH;
    const srcRatio = nw / nh;
    let sx = 0, sy = 0, sw = nw, sh = nh;
    if (srcRatio > targetRatio) {
      sw = nh * targetRatio;
      sx = (nw - sw) / 2;
    } else {
      sh = nw / targetRatio;
      sy = 0;
    }

    // Pixel-level monochrome + contrast boost (works 100% on iOS Safari, Android, Desktop)
    try {
      const off = document.createElement('canvas');
      off.width = destW;
      off.height = destH;
      const octx = off.getContext('2d');
      octx.drawImage(imgEl, sx, sy, sw, sh, 0, 0, destW, destH);
      const imgData = octx.getImageData(0, 0, destW, destH);
      const data = imgData.data;
      const contrast = 1.32;
      for (let i = 0; i < data.length; i += 4) {
        const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
        let v = (lum - 128) * contrast + 122;
        if (v < 0) v = 0;
        if (v > 255) v = 255;
        data[i] = v;
        data[i + 1] = v;
        data[i + 2] = v;
      }
      octx.putImageData(imgData, 0, 0);
      targetCtx.drawImage(off, destX, destY);
    } catch (_) {
      targetCtx.drawImage(imgEl, sx, sy, sw, sh, destX, destY, destW, destH);
    }
  }

  function drawCardCake(ctx, ox, oy, scale, age, litState) {
    ctx.save();
    ctx.translate(ox, oy);
    ctx.scale(scale, scale);
    ctx.strokeStyle = '#00ff41';
    ctx.lineJoin = 'round';

    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(210, 235, 160, 18, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.ellipse(210, 235, 120, 12, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(85, 145);
    ctx.lineTo(335, 145);
    ctx.lineTo(320, 220);
    ctx.lineTo(100, 220);
    ctx.closePath();
    ctx.stroke();

    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.moveTo(110, 190);
    ctx.lineTo(310, 190);
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(125, 95);
    ctx.lineTo(295, 95);
    ctx.lineTo(285, 145);
    ctx.lineTo(135, 145);
    ctx.closePath();
    ctx.stroke();

    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(125, 110);
    ctx.bezierCurveTo(145, 98, 160, 122, 175, 110);
    ctx.bezierCurveTo(190, 98, 205, 125, 220, 110);
    ctx.bezierCurveTo(235, 98, 250, 123, 265, 110);
    ctx.bezierCurveTo(280, 98, 292, 116, 295, 110);
    ctx.stroke();

    const safeCount = Math.max(1, Math.min(99, age));
    const useTwo = safeCount > 12;
    const backCount = useTwo ? Math.ceil(safeCount / 2) : safeCount;
    const frontCount = useTwo ? Math.floor(safeCount / 2) : 0;
    const cw = safeCount > 36 ? 1.4 : 2.2;

    function drawRow(n, x0, x1, yTop, yBot) {
      for (let i = 0; i < n; i++) {
        const x = n === 1 ? (x0 + x1) / 2 : x0 + (i * (x1 - x0)) / (n - 1);
        ctx.lineWidth = cw;
        ctx.beginPath();
        ctx.moveTo(x, yTop);
        ctx.lineTo(x, yBot);
        ctx.stroke();

        ctx.lineWidth = Math.max(1, cw - 0.6);
        ctx.beginPath();
        ctx.moveTo(x, yTop - 6);
        ctx.lineTo(x, yTop);
        ctx.stroke();

        if (litState === 'LIT') {
          ctx.fillStyle = 'rgba(0, 255, 65, 0.32)';
          ctx.beginPath();
          ctx.moveTo(x, yTop - 19);
          ctx.bezierCurveTo(x - 4, yTop - 13, x - 2.5, yTop - 7, x, yTop - 4);
          ctx.bezierCurveTo(x + 2.5, yTop - 7, x + 4, yTop - 13, x, yTop - 19);
          ctx.fill();
          ctx.stroke();
        }
      }
    }

    const backSpan = backCount <= 5 ? [175, 245] : [140, 280];
    drawRow(backCount, backSpan[0], backSpan[1], 55, 95);
    if (frontCount > 0) {
      const frontSpan = frontCount <= 5 ? [180, 240] : [148, 272];
      drawRow(frontCount, frontSpan[0], frontSpan[1], 70, 95);
    }

    ctx.restore();
  }

  function renderMemoryCardPreview() {
    const age = currentAge || 20;
    const ver = formatVersion(age);
    const ordLower = formatOrdinal(age);
    const ordUpper = ordLower.toUpperCase();
    latestMemoryFilename = `nadya-birthday-v${ver}-memory.png`;

    const W = 1080;
    const H = 1350;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const mono = '"Geist Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';

    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, W, H);

    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, 'rgba(0, 255, 65, 0.05)');
    grad.addColorStop(0.5, 'rgba(0, 255, 65, 0.015)');
    grad.addColorStop(1, 'rgba(0, 255, 65, 0.06)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    const pad = 44;
    const innerW = W - pad * 2;
    ctx.strokeStyle = '#00ff41';
    ctx.lineWidth = 2;
    ctx.strokeRect(pad, pad, innerW, H - pad * 2);

    const topY = pad + 20;
    const boxX = pad + 24;
    const boxW = innerW - 48;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(boxX, topY, boxW, 54);

    ctx.fillStyle = '#00ff41';
    ctx.font = `600 20px ${mono}`;
    ctx.textBaseline = 'middle';
    ctx.fillText(`>_ NADYA_SYSTEM_UPDATE_V${ver}`, boxX + 20, topY + 27);

    ctx.fillStyle = 'rgba(0, 255, 65, 0.78)';
    ctx.font = `400 17px ${mono}`;
    ctx.textAlign = 'right';
    ctx.fillText('MEMORY_CARD :: SNAPSHOT', boxX + boxW - 20, topY + 27);
    ctx.textAlign = 'left';

    const statY = topY + 72;
    ctx.strokeRect(boxX, statY, boxW, 56);
    ctx.fillStyle = '#00ff41';
    ctx.font = `600 18px ${mono}`;
    ctx.fillText('SYSTEM_STATUS_LOGS', boxX + 20, statY + 28);

    const badgeText1 = 'STATUS: ONLINE';
    const badgeText2 = `VER: ${ver}`;
    ctx.font = `400 16px ${mono}`;
    const b2W = ctx.measureText(badgeText2).width + 28;
    const b1W = ctx.measureText(badgeText1).width + 28;
    const b2X = boxX + boxW - 18 - b2W;
    const b1X = b2X - 12 - b1W;
    ctx.strokeRect(b1X, statY + 11, b1W, 34);
    ctx.strokeRect(b2X, statY + 11, b2W, 34);
    ctx.fillText(badgeText1, b1X + 14, statY + 28);
    ctx.fillText(badgeText2, b2X + 14, statY + 28);

    const midY = statY + 76;
    const midH = 560;
    const leftW = 420;
    const gap = 22;
    const rightX = boxX + leftW + gap;
    const rightW = boxW - leftW - gap;

    ctx.strokeRect(boxX, midY, leftW, midH);
    ctx.beginPath();
    ctx.moveTo(boxX, midY + 46);
    ctx.lineTo(boxX + leftW, midY + 46);
    ctx.stroke();

    ctx.fillStyle = '#00ff41';
    ctx.font = `600 16px ${mono}`;
    ctx.fillText('PORTRAIT_CAPTURE', boxX + 16, midY + 23);
    ctx.fillStyle = 'rgba(0, 255, 65, 0.72)';
    ctx.font = `400 14px ${mono}`;
    ctx.textAlign = 'right';
    ctx.fillText(`SIG: NADYA-${age}`, boxX + leftW - 16, midY + 23);
    ctx.textAlign = 'left';

    const pPad = 18;
    const imgX = boxX + pPad;
    const imgY = midY + 46 + pPad;
    const imgW = leftW - pPad * 2;
    const imgH = Math.round(imgW * 5 / 4);

    drawMonochromePortrait(ctx, portraitImg, imgX, imgY, imgW, imgH);

    ctx.strokeStyle = '#00ff41';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(imgX, imgY, imgW, imgH);

    const rInset = 12;
    const rLen = 28;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(imgX + rInset, imgY + rInset + rLen);
    ctx.lineTo(imgX + rInset, imgY + rInset);
    ctx.lineTo(imgX + rInset + rLen, imgY + rInset);
    ctx.moveTo(imgX + imgW - rInset - rLen, imgY + rInset);
    ctx.lineTo(imgX + imgW - rInset, imgY + rInset);
    ctx.lineTo(imgX + imgW - rInset, imgY + rInset + rLen);
    ctx.moveTo(imgX + rInset, imgY + imgH - rInset - rLen);
    ctx.lineTo(imgX + rInset, imgY + imgH - rInset);
    ctx.lineTo(imgX + rInset + rLen, imgY + imgH - rInset);
    ctx.moveTo(imgX + imgW - rInset - rLen, imgY + imgH - rInset);
    ctx.lineTo(imgX + imgW - rInset, imgY + imgH - rInset);
    ctx.lineTo(imgX + imgW - rInset, imgY + imgH - rInset - rLen);
    ctx.stroke();

    ctx.lineWidth = 1.5;
    const cakeCardH = 350;
    ctx.strokeRect(rightX, midY, rightW, cakeCardH);
    ctx.beginPath();
    ctx.moveTo(rightX, midY + 46);
    ctx.lineTo(rightX + rightW, midY + 46);
    ctx.stroke();

    ctx.fillStyle = '#00ff41';
    ctx.font = `600 16px ${mono}`;
    ctx.fillText('FINAL_UI :: CAKE', rightX + 16, midY + 23);
    ctx.fillStyle = 'rgba(0, 255, 65, 0.72)';
    ctx.font = `400 14px ${mono}`;
    ctx.textAlign = 'right';
    const candleStatusTag = candleState === 'BLOWN'
      ? `BLOWN=${age}/${age}`
      : (candleState === 'LIT' ? `LIT=${age}/${age}` : `AGE=${age}`);
    ctx.fillText(candleStatusTag, rightX + rightW - 16, midY + 23);
    ctx.textAlign = 'left';

    const cakeScale = 0.98;
    const cakeOx = rightX + (rightW - 420 * cakeScale) / 2;
    const cakeOy = midY + 62;
    drawCardCake(ctx, cakeOx, cakeOy, cakeScale, age, candleState === 'OFF' ? 'LIT' : candleState);

    ctx.fillStyle = 'rgba(0, 255, 65, 0.65)';
    ctx.font = `400 13px ${mono}`;
    const cakeNote = candleState === 'BLOWN'
      ? `// ${age} candles blown // wish_protocol=OK`
      : `// ${age} birthday candles // mode=CELEBRATION`;
    ctx.fillText(cakeNote, rightX + 16, midY + cakeCardH - 18);

    const metaCardY = midY + cakeCardH + 20;
    const metaCardH = midH - cakeCardH - 20;
    ctx.strokeStyle = '#00ff41';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(rightX, metaCardY, rightW, metaCardH);
    ctx.beginPath();
    ctx.moveTo(rightX, metaCardY + 42);
    ctx.lineTo(rightX + rightW, metaCardY + 42);
    ctx.stroke();

    ctx.fillStyle = '#00ff41';
    ctx.font = `600 15px ${mono}`;
    ctx.fillText('SESSION_TELEMETRY', rightX + 16, metaCardY + 21);

    const todayStr = new Date().toISOString().slice(0, 10);
    const teleLines = [
      'LOG> subject: NADYA',
      `LOG> new_age: ${age} (${ordUpper})`,
      `LOG> captured: ${todayStr}`,
      `LOG> candles: ${candleState === 'BLOWN' ? 'EXTINGUISHED' : 'IGNITED'}`,
      `LOG> wish: ${sealedWishHash ? `SEALED [${sealedWishHash}]` : 'READY'}`
    ];
    ctx.fillStyle = 'rgba(0, 255, 65, 0.82)';
    ctx.font = `400 14px ${mono}`;
    teleLines.forEach((line, idx) => {
      ctx.fillText(line, rightX + 16, metaCardY + 66 + idx * 24);
    });

    const msgY = midY + midH + 22;
    const msgH = 398;
    ctx.strokeStyle = '#00ff41';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(boxX, msgY, boxW, msgH);
    ctx.beginPath();
    ctx.moveTo(boxX, msgY + 46);
    ctx.lineTo(boxX + boxW, msgY + 46);
    ctx.stroke();

    ctx.fillStyle = '#00ff41';
    ctx.font = `600 16px ${mono}`;
    ctx.fillText('MESSAGE :: MODULE', boxX + 20, msgY + 23);
    ctx.fillStyle = 'rgba(0, 255, 65, 0.72)';
    ctx.font = `400 14px ${mono}`;
    ctx.textAlign = 'right';
    ctx.fillText(`COMMIT: NADYA_${ordUpper}`, boxX + boxW - 20, msgY + 23);
    ctx.textAlign = 'left';

    ctx.fillStyle = '#00ff41';
    ctx.font = `700 32px ${mono}`;
    ctx.fillText(`HAPPY ${ordUpper} BIRTHDAY, NADYA`, boxX + 24, msgY + 86);

    ctx.fillStyle = 'rgba(0, 255, 65, 0.78)';
    ctx.font = `400 16px ${mono}`;
    ctx.fillText(`HAPPY ${ordUpper} BIRTHDAY, NADYA`, boxX + 24, msgY + 118);

    const cardQuotes = [
      `// "Selamat ulang tahun yang ke-${age}, Nadya."`,
      '// "Aku berharap di usia yang baru ini, setiap harimu selalu dipenuhi dengan alasan untuk tersenyum."',
      '// "Semoga segala urusanmu tahun ini dimudahkan, dan kamu selalu diberikan banyak keberuntungan."',
      '// "Bahagia selalu ya, Nadya."'
    ];
    if (sealedWishText) {
      cardQuotes.push(`// WISH> "${sealedWishText}"`);
    }

    ctx.fillStyle = 'rgba(0, 255, 65, 0.88)';
    ctx.font = `400 17px ${mono}`;
    let curY = msgY + 158;
    const maxTextW = boxW - 48;
    cardQuotes.forEach((quote) => {
      const wrapped = wrapCanvasText(ctx, quote, maxTextW);
      wrapped.forEach((wLine) => {
        if (curY < msgY + msgH - 42) {
          ctx.fillText(wLine, boxX + 24, curY);
          curY += 26;
        }
      });
      curY += 4;
    });

    ctx.fillStyle = 'rgba(0, 255, 65, 0.6)';
    ctx.font = `400 14px ${mono}`;
    ctx.fillText(`/* commit: nadya_${ordLower} // build: stable // mode: celebration */`, boxX + 24, msgY + msgH - 22);

    const credY = msgY + msgH + 20;
    ctx.strokeStyle = '#00ff41';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(boxX, credY, boxW, 50);
    ctx.fillStyle = 'rgba(0, 255, 65, 0.82)';
    ctx.font = `400 16px ${mono}`;
    ctx.fillText('[CREDITS]: Specially made by your 24/7 tech support — Fahmi.', boxX + 20, credY + 25);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
    for (let y = 0; y < H; y += 4) {
      ctx.fillRect(0, y, W, 1.5);
    }

    latestMemoryCanvas = canvas;
    latestMemoryDataUrl = canvas.toDataURL('image/png');
    memoryCardImg.src = latestMemoryDataUrl;

    // Update section telemetry readouts
    memoryInfoFile.textContent = `FILE> ${latestMemoryFilename}`;
    memoryInfoAge.textContent = `AGE> ${age} (${ordUpper})`;
    memoryInfoCandles.textContent = `CANDLES> ${candleState}`;
    memoryInfoWish.textContent = sealedWishText ? `WISH> "${sealedWishText}"` : 'WISH> NOT_SEALED';
    memoryStatusLine.textContent = 'STATUS> READY_TO_SAVE';

    // Prepare Blob for fast & reliable cross-browser download + mobile Web Share
    if (canvas.toBlob) {
      canvas.toBlob((blob) => {
        if (!blob) return;
        if (latestMemoryObjectUrl) {
          URL.revokeObjectURL(latestMemoryObjectUrl);
        }
        latestMemoryBlob = blob;
        latestMemoryObjectUrl = URL.createObjectURL(blob);

        // Reveal native Share/Save button on mobile browsers supporting file share
        try {
          const testFile = new File([blob], latestMemoryFilename, { type: 'image/png' });
          if (navigator.canShare && navigator.canShare({ files: [testFile] })) {
            btnShareMemory.classList.remove('hidden');
          }
        } catch (_) {}
      }, 'image/png');
    }
  }

  function triggerMemoryDownload() {
    if (!latestMemoryCanvas) {
      renderMemoryCardPreview();
    }

    const filename = latestMemoryFilename;
    const downloadUrl = latestMemoryObjectUrl || latestMemoryDataUrl;
    if (!downloadUrl) {
      memoryStatusLine.textContent = 'STATUS> RENDER_ERROR // tap REFRESH_CARD';
      return;
    }

    try {
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = filename;
      link.rel = 'noopener';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      memoryStatusLine.textContent = `STATUS> SAVED [${filename}] // jika belum tersimpan di HP, tekan lama gambar`;
    } catch (_) {
      window.open(downloadUrl, '_blank', 'noopener');
      memoryStatusLine.textContent = 'STATUS> OPENED_IN_TAB // tahan gambar untuk simpan';
    }
  }

  async function triggerMemoryShare() {
    if (!latestMemoryBlob) {
      renderMemoryCardPreview();
      return;
    }
    try {
      const file = new File([latestMemoryBlob], latestMemoryFilename, { type: 'image/png' });
      await navigator.share({
        title: `Nadya's Birthday Memory Card`,
        text: `Happy ${formatOrdinal(currentAge || 20)} Birthday, Nadya!`,
        files: [file]
      });
      memoryStatusLine.textContent = 'STATUS> SHARED_SUCCESSFULLY';
    } catch (err) {
      if (err && err.name !== 'AbortError') {
        triggerMemoryDownload();
      }
    }
  }

  btnRefreshMemory.addEventListener('click', () => {
    renderMemoryCardPreview();
    memoryStatusLine.textContent = 'STATUS> CARD_REFRESHED // READY_TO_SAVE';
  });
  btnDownloadMemory.addEventListener('click', triggerMemoryDownload);
  btnShareMemory.addEventListener('click', triggerMemoryShare);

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
    } catch (_) {}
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
