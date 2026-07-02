(() => {
  const selectScreen = document.getElementById('select-screen');
  const timerScreen = document.getElementById('timer-screen');
  const doneScreen = document.getElementById('done-screen');

  const ringProgress = document.getElementById('ring-progress');
  const timeDisplay = document.getElementById('time-display');
  const timerMessage = document.getElementById('timer-message');
  const pauseBtn = document.getElementById('pause-btn');
  const stopBtn = document.getElementById('stop-btn');
  const againBtn = document.getElementById('again-btn');

  const RADIUS = 115;
  const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
  ringProgress.style.strokeDasharray = `${CIRCUMFERENCE}`;
  ringProgress.style.strokeDashoffset = '0';

  let totalSeconds = 0;
  let remainingSeconds = 0;
  let tickHandle = null;
  let deadline = 0;
  let isPaused = false;

  const messages = [
    '집중하는 중! 화이팅 🌱',
    '조금만 더 힘내자 🦖',
    '거의 다 왔어요! 🌴',
  ];

  function showScreen(screen) {
    [selectScreen, timerScreen, doneScreen].forEach((s) => s.classList.add('hidden'));
    screen.classList.remove('hidden');
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = Math.floor(sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  function updateRing() {
    const ratio = totalSeconds === 0 ? 0 : remainingSeconds / totalSeconds;
    ringProgress.style.strokeDashoffset = `${CIRCUMFERENCE * (1 - ratio)}`;
  }

  function updateMessage() {
    const ratio = remainingSeconds / totalSeconds;
    if (ratio > 0.66) timerMessage.textContent = messages[0];
    else if (ratio > 0.33) timerMessage.textContent = messages[1];
    else timerMessage.textContent = messages[2];
  }

  function tick() {
    if (isPaused) return;
    const now = Date.now();
    remainingSeconds = Math.max(0, Math.round((deadline - now) / 1000));
    timeDisplay.textContent = formatTime(remainingSeconds);
    updateRing();
    updateMessage();
    if (remainingSeconds <= 0) {
      finishTimer();
    }
  }

  function startTimer(minutes) {
    totalSeconds = minutes * 60;
    remainingSeconds = totalSeconds;
    isPaused = false;
    deadline = Date.now() + totalSeconds * 1000;
    timeDisplay.textContent = formatTime(remainingSeconds);
    pauseBtn.textContent = '⏸ 잠깐 멈추기';
    updateRing();
    updateMessage();
    showScreen(timerScreen);
    clearInterval(tickHandle);
    tickHandle = setInterval(tick, 250);
  }

  function togglePause() {
    if (isPaused) {
      deadline = Date.now() + remainingSeconds * 1000;
      isPaused = false;
      pauseBtn.textContent = '⏸ 잠깐 멈추기';
    } else {
      isPaused = true;
      pauseBtn.textContent = '▶ 다시 시작';
    }
  }

  function stopTimer() {
    clearInterval(tickHandle);
    tickHandle = null;
    showScreen(selectScreen);
  }

  function finishTimer() {
    clearInterval(tickHandle);
    tickHandle = null;
    playAlarm();
    showScreen(doneScreen);
  }

  function playAlarm() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = freq;
        const startTime = ctx.currentTime + i * 0.18;
        gain.gain.setValueAtTime(0, startTime);
        gain.gain.linearRampToValueAtTime(0.3, startTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.35);
        osc.connect(gain).connect(ctx.destination);
        osc.start(startTime);
        osc.stop(startTime + 0.4);
      });
    } catch (e) {
      /* Web Audio 미지원 브라우저는 무음으로 넘어감 */
    }
  }

  document.querySelectorAll('.time-btn[data-minutes]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const minutes = Number(btn.dataset.minutes);
      startTimer(minutes);
    });
  });

  pauseBtn.addEventListener('click', togglePause);
  stopBtn.addEventListener('click', stopTimer);
  againBtn.addEventListener('click', () => showScreen(selectScreen));
})();
