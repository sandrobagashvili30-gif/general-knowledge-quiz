const openMapWithoutReset = openMap;
openMap = function (mapIndex) {
  const returningToSameIsland = mapIndex === currentMapIndex;
  const heartsToKeep = hearts;
  openMapWithoutReset(mapIndex);
  if (returningToSameIsland) {
    hearts = heartsToKeep;
    updateHearts();
  }
};

const showQuestionWithCounter = showQuestion;
showQuestion = function () {
  showQuestionWithCounter();
  document.querySelector('#question-count').textContent = `QUESTION ${currentQuestionIndex + 1} OF ${currentQuestions.length}`;
};

const combatStyles = `
.pip-fighter{transition:filter .25s ease}
.pip-expression{position:absolute;z-index:3;top:31%;left:50%;display:grid;width:44px;height:40px;place-items:center;border:2px solid #294b4e;border-radius:48%;background:#c9ffe8;font-size:27px;line-height:1;transform:translateX(-50%);box-shadow:0 3px 8px #0005}
.pip-blood{position:absolute;z-index:4;right:13%;top:41%;font-size:20px;filter:drop-shadow(0 2px 3px #0006);animation:drip .85s ease-in infinite alternate}
.pip-fighter[data-hearts="3"] .pip-expression{display:none}
.pip-fighter[data-hearts="2"] .pip-expression{background:#d5f4c7}
.pip-fighter[data-hearts="1"] .pip-expression{background:#ffdfcb;animation:low-heart-twitch .34s linear infinite}
.pip-fighter[data-hearts="1"] svg{animation:low-heart-twitch .34s linear infinite}
.pip-fighter[data-hearts="2"] .pip-blood{font-size:17px}
.pip-fighter[data-hearts="1"] .pip-blood{right:7%;top:35%;font-size:27px;animation:drip .34s ease-in infinite alternate}
.battle-arena.critical{border-color:#ff6279a8;box-shadow:inset 0 0 28px #ff23402b,0 0 20px #ff234033}
.battle-arena.critical .fight-spark{color:#ff6279;text-shadow:0 0 18px #ff2340;animation:critical-pulse .48s ease-in-out infinite alternate}
.battle-arena.monster-attacking .monster-fighter{animation:creature-lunge .4s cubic-bezier(.15,.75,.2,1)}
.battle-arena.attacking .pip-fighter{animation:pip-attack .38s cubic-bezier(.15,.75,.2,1)}
.battle-arena.attacking .monster-fighter{animation:monster-hit .4s ease}
.low-heart-alert{position:absolute;z-index:6;left:50%;top:7px;min-width:215px;padding:10px 15px;border:1px solid #ff7b89;border-radius:12px;color:white;background:linear-gradient(110deg,#8e1e3c,#46162f);box-shadow:0 0 28px #ff284e99;text-align:center;font-size:12px;font-weight:900;letter-spacing:1.2px;transform:translateX(-50%);animation:alert-pop .32s cubic-bezier(.2,1.4,.4,1)}
.level-node.bonus-node{left:84%!important;top:82%!important}
.level-node.bonus-node .node-disc{border-color:#fff1b3;color:#4f3911;background:linear-gradient(145deg,#fff19c,#ffbf55);box-shadow:0 4px 0 #b87926,0 0 18px #ffdb6088}
.level-node.bonus-node .node-name{border-color:#f8d77e;color:#543e11;background:#fff9dd}
.bonus-branch-line{position:absolute;z-index:1;left:43%;top:63%;width:30%;height:4px;border-top:4px dashed #fffde0;filter:drop-shadow(0 1px 3px #0005);transform:rotate(30deg);transform-origin:left center;pointer-events:none}
@keyframes low-heart-twitch{0%,100%{transform:translateX(-50%) rotate(0)}25%{transform:translateX(calc(-50% - 3px)) rotate(-6deg)}75%{transform:translateX(calc(-50% + 3px)) rotate(6deg)}}
@keyframes pip-attack{25%{transform:translateX(15px) rotate(12deg)}55%{transform:translateX(5px) rotate(-8deg)}100%{transform:translateX(0)}}
@keyframes creature-lunge{35%{transform:translateX(-24px) scale(1.16) rotate(-10deg)}65%{transform:translateX(-10px) scale(1.08)}100%{transform:translateX(0)}}
@keyframes drip{to{transform:translateY(7px) rotate(12deg)}}
@keyframes critical-pulse{to{transform:scale(1.45);opacity:.6}}
@keyframes alert-pop{from{opacity:0;transform:translate(-50%,-10px) scale(.8)}to{opacity:1;transform:translate(-50%,0) scale(1)}}
@media(prefers-reduced-motion:reduce){.pip-fighter[data-hearts="1"] .pip-expression,.pip-fighter[data-hearts="1"] svg,.pip-fighter[data-hearts="2"] .pip-blood,.pip-fighter[data-hearts="1"] .pip-blood,.battle-arena.critical .fight-spark{animation:none}}
`;
const combatStyleSheet = document.createElement('style');
combatStyleSheet.textContent = combatStyles;
document.head.append(combatStyleSheet);

let bonusMode = false;
let bonusClaimed = new Set(loadBonusClaims());
let heartTimer = null;
let lowHeartAlertTimer = null;

function loadBonusClaims() {
  try {
    const saved = JSON.parse(localStorage.getItem('curious-island-battle-progress-v2') || '{}');
    return Array.isArray(saved.bonus) ? saved.bonus.filter((mapIndex) => Number.isInteger(mapIndex) && mapIndex >= 0 && mapIndex < maps.length) : [];
  } catch (error) {
    console.warn('Could not load optional heart-trail progress.', error);
    return [];
  }
}

function saveBonusClaim(mapIndex) {
  try {
    const storageKey = 'curious-island-battle-progress-v2';
    const saved = JSON.parse(localStorage.getItem(storageKey) || '{"completed":[]}');
    saved.bonus = [...bonusClaimed];
    localStorage.setItem(storageKey, JSON.stringify(saved));
  } catch (error) {
    console.warn('Could not save optional heart-trail progress.', error);
  }
}

function ensureExpression() {
  const fighter = document.querySelector('#pip-fighter');
  if (!fighter.querySelector('.pip-expression')) {
    const expression = document.createElement('span');
    expression.className = 'pip-expression';
    expression.setAttribute('aria-hidden', 'true');
    fighter.append(expression);
    const blood = document.createElement('span');
    blood.className = 'pip-blood';
    blood.setAttribute('aria-hidden', 'true');
    blood.textContent = '🩸';
    fighter.append(blood);
  }
}

const updateHeartsBeforeCombatPolish = updateHearts;
updateHearts = function () {
  updateHeartsBeforeCombatPolish();
  ensureExpression();
  const fighter = document.querySelector('#pip-fighter');
  fighter.dataset.hearts = String(hearts);
  fighter.querySelector('.pip-expression').textContent = hearts === 1 ? '😫' : hearts === 2 ? '😟' : '🙂';
  fighter.querySelector('.pip-blood').textContent = hearts === 1 ? '🩸💧' : hearts === 2 ? '🩸' : '';
  document.querySelector('#battle-arena').classList.toggle('critical', hearts === 1);
  if (hearts === 1 && soundOn && !heartTimer) {
    heartTimer = setInterval(() => playCriticalPulse(), 1500);
  } else if (hearts !== 1 && heartTimer) {
    clearInterval(heartTimer);
    heartTimer = null;
  }
};

function showLowHeartAlert() {
  const arena = document.querySelector('#battle-arena');
  let alert = arena.querySelector('.low-heart-alert');
  if (!alert) {
    alert = document.createElement('div');
    alert.className = 'low-heart-alert';
    alert.setAttribute('role', 'alert');
    alert.setAttribute('aria-live', 'assertive');
    arena.append(alert);
  }
  alert.textContent = 'OH NO! ONLY 1 HEART LEFT!';
  alert.hidden = false;
  if (lowHeartAlertTimer) clearTimeout(lowHeartAlertTimer);
  lowHeartAlertTimer = setTimeout(() => { alert.hidden = true; }, 2600);
}

function playTone(frequency, duration, type = 'sine', volume = 0.08, endFrequency = null, delay = 0) {
  if (!soundOn || !audioContext) return;
  const now = audioContext.currentTime + delay;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, now);
  if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), now + duration);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(now);
  oscillator.stop(now + duration + 0.02);
}

function playNoise(duration, volume, filterType, frequency, delay = 0) {
  if (!soundOn || !audioContext) return;
  const now = audioContext.currentTime + delay;
  const buffer = audioContext.createBuffer(1, Math.ceil(audioContext.sampleRate * duration), audioContext.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  const source = audioContext.createBufferSource();
  const filter = audioContext.createBiquadFilter();
  const gain = audioContext.createGain();
  source.buffer = buffer;
  filter.type = filterType;
  filter.frequency.setValueAtTime(frequency, now);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(audioContext.destination);
  source.start(now);
}

function playCreatureSound(isMonsterAttacking) {
  if (!soundOn || !audioContext) return;
  const [name, emoji] = maps[currentMapIndex].monsters[currentLevelIndex];
  const creature = `${name} ${emoji}`.toLowerCase();
  const attackPitch = isMonsterAttacking ? 1 : 0.72;
  if (/frog|toad/.test(creature)) {
    playTone(isMonsterAttacking ? 205 : 145, .24, 'sawtooth', .075, isMonsterAttacking ? 82 : 95);
    playTone(isMonsterAttacking ? 250 : 180, .2, 'triangle', .05, 105, .11);
  } else if (/lizard|viper|snake/.test(creature)) {
    playNoise(.3, .11, 'highpass', isMonsterAttacking ? 1500 : 1000);
    playTone(680 * attackPitch, .16, 'sawtooth', .025, 280);
  } else if (/bat/.test(creature)) {
    playNoise(.17, .08, 'bandpass', 720, 0);
    playNoise(.19, .07, 'bandpass', 560, .16);
    playTone(isMonsterAttacking ? 760 : 420, .18, 'triangle', .035, 190, .05);
  } else if (/bug|beetle|crab|spider/.test(creature)) {
    playNoise(.09, .09, 'bandpass', /crab/.test(creature) ? 2500 : 3800);
    playTone(/crab/.test(creature) ? 300 : 520, .12, 'square', .045, 180, .1);
    playNoise(.08, .055, 'highpass', 3100, .13);
  } else if (/dragon|hydra|gargoyle|titan|fang/.test(creature)) {
    playTone(isMonsterAttacking ? 125 : 95, .38, 'sawtooth', .12, isMonsterAttacking ? 42 : 38);
    playTone(isMonsterAttacking ? 245 : 170, .27, 'triangle', .065, 65, .04);
    playNoise(.25, .075, 'lowpass', 900, .04);
  } else if (/squid|kraken/.test(creature)) {
    playTone(isMonsterAttacking ? 340 : 210, .3, 'sine', .085, 55);
    playTone(isMonsterAttacking ? 190 : 130, .23, 'triangle', .05, 75, .1);
    playNoise(.12, .04, 'lowpass', 600, .1);
  } else {
    playTone(isMonsterAttacking ? 330 : 210, .2, 'square', .06, isMonsterAttacking ? 85 : 130);
    playTone(isMonsterAttacking ? 500 : 280, .16, 'triangle', .045, 110, .1);
    playNoise(.13, .045, 'bandpass', isMonsterAttacking ? 1500 : 900, .04);
  }
  if (isMonsterAttacking) playTone(82, .2, 'sine', .09, 38, .08);
}

function playCriticalPulse() {
  if (!soundOn || hearts !== 1) return;
  playTone(78, .24, 'sine', .14, 36);
  playTone(66, .22, 'sine', .1, 32, .28);
  if (currentMapIndex === 2) playNoise(.12, .045, 'lowpass', 180, .3);
}

const originalQAnswered = qAnswered;
qAnswered = function (correct) {
  if (correct) {
    document.querySelector('#battle-arena').classList.add('attacking');
    document.querySelector('#battle-arena').classList.remove('defeated');
    playCreatureSound(false);
    setTimeout(() => document.querySelector('#battle-arena').classList.remove('attacking'), 430);
    originalQAnswered(correct);
    return;
  }

  const arena = document.querySelector('#battle-arena');
  const monster = document.querySelector('#monster-fighter');
  const pip = document.querySelector('#pip-fighter');
  actionButton.disabled = true;
  arena.classList.remove('hit', 'attacking');
  arena.classList.add('monster-attacking');
  monster.setAttribute('aria-label', `${maps[currentMapIndex].monsters[currentLevelIndex][0]} attacks Pip`);
  playCreatureSound(true);
  setTimeout(() => {
    arena.classList.remove('monster-attacking');
    arena.classList.add('hurt');
    pip.classList.add('damaged');
    originalQAnswered(false);
    updateHearts();
    if (hearts === 1) {
      showLowHeartAlert();
      playCriticalPulse();
    }
    setTimeout(() => {
      arena.classList.remove('hurt');
      pip.classList.remove('damaged');
    }, 500);
  }, 420);
};

const originalStartLevel = startLevel;
startLevel = function (mapIndex, levelIndex) {
  bonusMode = false;
  if (heartTimer) { clearInterval(heartTimer); heartTimer = null; }
  const arena = document.querySelector('#battle-arena');
  arena.classList.remove('defeated', 'attacking', 'monster-attacking', 'hurt', 'critical', 'hit');
  originalStartLevel(mapIndex, levelIndex);
  document.querySelector('#monster-fighter').setAttribute('aria-label', `${maps[mapIndex].monsters[levelIndex][0]} island boss`);
  updateHearts();
  if (soundOn && hearts === 1) heartTimer = setInterval(() => playCriticalPulse(), 1500);
};

const originalRenderLevels = renderLevels;
renderLevels = function (mapIndex) {
  originalRenderLevels(mapIndex);
  if (bonusClaimed.has(mapIndex) || completedCount(mapIndex) < 2) return;
  const nodes = document.querySelector('#level-nodes');
  const branch = document.createElement('span');
  branch.className = 'bonus-branch-line';
  branch.setAttribute('aria-hidden', 'true');
  nodes.append(branch);
  const node = document.createElement('button');
  node.type = 'button';
  node.className = 'level-node bonus-node current';
  node.setAttribute('aria-label', 'Optional Heart Grove challenge. Win three questions to earn one heart. This does not count toward island completion.');
  const disc = document.createElement('span');
  disc.className = 'node-disc';
  disc.setAttribute('aria-hidden', 'true');
  disc.textContent = '♥';
  const label = document.createElement('span');
  label.className = 'node-name';
  label.textContent = 'Heart Grove';
  node.append(disc, label);
  node.addEventListener('click', startBonusChallenge);
  nodes.append(node);
};

function startBonusChallenge() {
  bonusMode = true;
  currentQuestionIndex = 0;
  correctHits = 0;
  selectedAnswer = null;
  answered = false;
  currentQuestions = [
    { question: 'Which part of a plant carries water from its roots?', correct: 'Stem', wrong: ['Petal', 'Seed', 'Fruit'] },
    { question: 'What is the name for a group of stars forming a pattern?', correct: 'Constellation', wrong: ['Comet', 'Crater', 'Galaxy'] },
    { question: 'Which vitamin is made by our skin in sunlight?', correct: 'Vitamin D', wrong: ['Vitamin A', 'Vitamin C', 'Vitamin K'] }
  ];
  const arena = document.querySelector('#battle-arena');
  arena.classList.remove('defeated', 'attacking', 'monster-attacking', 'hurt', 'hit', 'critical');
  arena.dataset.map = String(currentMapIndex);
  document.querySelector('#level-label').textContent = `${maps[currentMapIndex].name.toUpperCase()} · BONUS TRAIL`;
  document.querySelector('#boss-name').textContent = 'HEART GARDEN SPIRIT';
  document.querySelector('#monster-emoji').textContent = '🌸';
  document.querySelector('#monster-fighter').setAttribute('aria-label', 'Heart Garden Spirit');
  document.querySelector('#boss-hp-text').textContent = '3 HP';
  document.querySelector('#boss-fill').style.width = '100%';
  document.querySelector('#category-label').textContent = 'OPTIONAL HEART CHALLENGE';
  scoreCount.textContent = '0 HITS';
  progressTrack.setAttribute('aria-valuemax', '3');
  progressTrack.setAttribute('aria-valuenow', '0');
  progressFill.style.width = '0%';
  document.querySelector('#boss-fill').style.width = '100%';
  showQuestion();
  showScreen(document.querySelector('#question-screen'));
  questionText.focus();
  updateHearts();
}

const originalShowResults = showResults;
showResults = function () {
  if (!bonusMode) {
    originalShowResults();
    return;
  }
  bonusMode = false;
  bonusClaimed.add(currentMapIndex);
  saveBonusClaim(currentMapIndex);
  hearts = Math.min(3, hearts + 1);
  updateHearts();
  renderLevels(currentMapIndex);
  document.querySelector('#map-progress').textContent = `${completedCount(currentMapIndex)} OF 5 MONSTERS DEFEATED`;
  document.querySelector('#final-score').textContent = `${correctHits}/3`;
  document.querySelector('#result-title').textContent = hearts === 3 ? 'Bonus heart earned!' : 'Heart Grove cleared!';
  document.querySelector('#result-copy').textContent = hearts === 3
    ? 'The Heart Garden Spirit shared a heart with Pip! Pip is back to full health. This is a side trail, so the five main monsters still guard the island.'
    : 'The Heart Garden Spirit shared a heart with Pip! This side trail does not count toward the five main monsters.';
  document.querySelector('#result-emoji').textContent = '💖';
  const button = document.querySelector('#result-next-button');
  button.innerHTML = 'Back to the island <span aria-hidden="true">→</span>';
  button.onclick = () => openMap(currentMapIndex);
  document.querySelector('#result-home-button').hidden = false;
  showScreen(document.querySelector('#result-screen'));
  button.focus();
};

const originalResetIsland = resetIsland;
resetIsland = function () {
  bonusMode = false;
  originalResetIsland();
  const arena = document.querySelector('#battle-arena');
  arena.classList.remove('defeated', 'attacking', 'monster-attacking', 'hurt', 'hit', 'critical');
};

const originalToggleSound = toggleSound;
toggleSound = function () {
  originalToggleSound();
  if (soundOn) {
    if (heartTimer) clearInterval(heartTimer);
    heartTimer = hearts === 1 ? setInterval(() => playCriticalPulse(), 1500) : null;
  } else if (heartTimer) {
    clearInterval(heartTimer);
    heartTimer = null;
  }
};

playMusic = function (mapIndex) {
  if (!soundOn) return;
  stopMusic();
  try {
    audioContext ??= new (window.AudioContext || window.webkitAudioContext)();
    audioContext.resume();
    const settings = [
      { tempo: 136, notes: [196, 246.94, 293.66, 369.99, 440], bass: [98, 98, 146.83, 110], lead: 'triangle' },
      { tempo: 164, notes: [146.83, 174.61, 220, 261.63, 293.66], bass: [73.42, 73.42, 110, 82.41], lead: 'sawtooth' },
      { tempo: 184, notes: [82.41, 98, 123.47, 146.83, 164.81], bass: [41.2, 41.2, 61.74, 49], lead: 'sawtooth' }
    ];
    const track = settings[mapIndex];
    const melody = [0, 2, 4, 3, 1, 4, 2, 3, 0, 3, 4, 2, 1, 3, 2, 4];
    const beat = 60000 / track.tempo / 2;
    let step = 0;
    const tick = () => {
      if (!soundOn || !audioContext) return;
      const now = audioContext.currentTime;
      const critical = hearts === 1;
      const tension = critical ? 1.22 : 1;
      const noteIndex = melody[step % melody.length];
      const note = track.notes[noteIndex] * (critical && step % 4 === 3 ? 1.06 : 1);
      playTone(note * tension, beat / 1000 * .72, track.lead, mapIndex === 2 ? .043 : .026, note * .98);
      if (step % 2 === 0) {
        playTone(track.bass[(step / 2) % track.bass.length], beat / 1000 * 1.5, mapIndex === 2 ? 'sawtooth' : 'triangle', mapIndex === 2 ? .075 : .048, track.bass[(step / 2) % track.bass.length] * .96);
        playTone(55, .16, 'sine', .16, 35, .001);
      }
      if (step % 4 === 2) playNoise(.11, mapIndex === 0 ? .045 : .095, 'highpass', 2600);
      if (mapIndex === 2 && step % 2 === 1) {
        playTone(track.notes[(noteIndex + 2) % track.notes.length] * .5, beat / 1000 * .8, 'sawtooth', .045, track.notes[(noteIndex + 2) % track.notes.length] * .48);
      }
      step++;
    };
    tick();
    musicTimer = setInterval(tick, beat);
  } catch (error) {
    console.warn('Could not start island music.', error);
  }
};



const buddyArtStyles = [
  '.pip-art{transform-box:fill-box;transform-origin:center bottom;transition:filter .2s ease}',
  '.face-worried,.face-panicked,.scars,.blood-drips,.knife-arm,.pip-ghost{display:none}',
  '.pip-expression,.pip-blood{display:none!important}',
  '.pip-fighter[data-hearts="3"] .face-happy{display:block}',
  '.pip-fighter[data-hearts="2"] .face-worried,.pip-fighter[data-hearts="1"] .face-panicked{display:block}',
  '.pip-fighter[data-hearts="2"] .knife-arm,.pip-fighter[data-hearts="1"] .knife-arm,.pip-fighter[data-hearts="1"] .scars,.pip-fighter[data-hearts="1"] .blood-drips{display:block}',
  '.pip-fighter[data-hearts="2"] .arm-left{transform:rotate(-20deg);transform-origin:45px 95px}',
  '.pip-fighter[data-hearts="2"] .arm-right{transform:rotate(27deg);transform-origin:116px 96px}',
  '.pip-fighter[data-hearts="2"] .face-worried{filter:drop-shadow(0 0 3px #b7f8ff)}',
  '.pip-fighter[data-hearts="1"] .arm-left{transform-origin:45px 95px;animation:panic-left .24s ease-in-out infinite alternate}',
  '.pip-fighter[data-hearts="1"] .arm-right{transform-origin:116px 96px;animation:panic-right .24s ease-in-out infinite alternate}',
  '.pip-fighter[data-hearts="1"] .pip-art{animation:panic-body .19s linear infinite}',
  '.pip-fighter[data-hearts="1"] .blood-drips path{animation:svg-drip .4s ease-in infinite alternate}',
  '.pip-fighter[data-hearts="0"] .pip-art{animation:buddy-pop .48s cubic-bezier(.2,.8,.3,1) forwards}',
  '.pip-fighter[data-hearts="0"] .pip-ghost{display:block;transform-origin:center;animation:ghost-float 1.5s ease-in-out .38s infinite alternate both}',
  '.battle-arena.heart-impacting:after{position:absolute;z-index:5;top:50%;left:27%;width:78px;height:78px;border-radius:50%;background:radial-gradient(circle,#fff 0 12%,#e8ffffd9 20%,#caffff62 43%,transparent 72%);content:"";pointer-events:none;transform:translate(-50%,-50%);animation:heart-impact .48s ease-out forwards}',
  '.battle-arena.pip-exploding:before{position:absolute;z-index:5;top:51%;left:27%;width:178px;height:178px;border-radius:50%;background:radial-gradient(circle,#fff 0,#edffff 18%,#e6fcffad 34%,#d3f8ff24 58%,transparent 72%);content:"";pointer-events:none;transform:translate(-50%,-50%);animation:death-flash .82s ease-out forwards}',
  '.pip-burst{position:absolute;z-index:6;top:51%;left:27%;width:1px;height:1px;pointer-events:none}',
  '.pip-particle{position:absolute;width:var(--size);height:var(--size);border:1px solid #fff;border-radius:3px;background:var(--color);box-shadow:0 0 9px #e8ffff;animation:particle-pop .86s cubic-bezier(.13,.72,.28,1) var(--delay) forwards}',
  '@keyframes panic-left{to{transform:rotate(-43deg) translateY(-8px)}}@keyframes panic-right{to{transform:rotate(40deg) translateY(-9px)}}',
  '@keyframes panic-body{25%{transform:translate(-2px,1px) rotate(-2deg)}75%{transform:translate(2px,-1px) rotate(2deg)}}@keyframes svg-drip{to{transform:translateY(9px)}}',
  '@keyframes buddy-pop{0%{opacity:1;transform:scale(1)}35%{opacity:.9;transform:scale(1.18)}100%{opacity:0;transform:scale(.15) rotate(16deg)}}',
  '@keyframes ghost-float{from{transform:translateY(2px) rotate(-4deg)}to{transform:translateY(-9px) rotate(4deg)}}',
  '@keyframes heart-impact{0%{opacity:1;transform:translate(-50%,-50%) scale(.1)}50%{opacity:1;transform:translate(-50%,-50%) scale(1.25)}100%{opacity:0;transform:translate(-50%,-50%) scale(1.75)}}',
  '@keyframes death-flash{0%{opacity:0;transform:translate(-50%,-50%) scale(.08)}18%{opacity:1;transform:translate(-50%,-50%) scale(1.2)}100%{opacity:0;transform:translate(-50%,-50%) scale(1.75)}}',
  '@keyframes particle-pop{0%{opacity:1;transform:translate(0,0) rotate(0) scale(1)}100%{opacity:0;transform:translate(var(--x),var(--y)) rotate(var(--spin)) scale(.2)}}',
  '@media(prefers-reduced-motion:reduce){.pip-fighter[data-hearts="1"] .arm-left,.pip-fighter[data-hearts="1"] .arm-right,.pip-fighter[data-hearts="1"] .pip-art{animation:none}}'
].join('\n');
const buddyStyle = document.createElement('style');
buddyStyle.textContent = buddyArtStyles;
document.head.append(buddyStyle);

const updateHeartsBeforeRedraw = updateHearts;
updateHearts = function () {
  updateHeartsBeforeRedraw();
  document.querySelector('#pip-fighter').dataset.hearts = String(hearts);
};

function playHeartLossSound() {
  if (!soundOn || !audioContext) return;
  playNoise(.38, .22, 'bandpass', 1900);
  playTone(880, .32, 'sine', .13, 110, .01);
  playTone(620, .27, 'triangle', .11, 90, .08);
}

function playBuddyPopSound() {
  if (!soundOn || !audioContext) return;
  playNoise(.72, .4, 'lowpass', 700);
  playTone(190, .62, 'sawtooth', .2, 28, .01);
  playTone(1040, .28, 'sine', .14, 120, .05);
}

function burstBuddy() {
  const arena = document.querySelector('#battle-arena');
  arena.classList.remove('heart-impacting');
  arena.classList.add('pip-exploding');
  const particles = document.createElement('span');
  particles.className = 'pip-burst';
  particles.setAttribute('aria-hidden', 'true');
  const colors = ['#ffffff', '#d9ffff', '#99f7ff', '#d8d2ff'];
  for (let i = 0; i < 18; i++) {
    const angle = i * 137.5 * Math.PI / 180;
    const distance = 52 + (i % 5) * 15;
    const particle = document.createElement('span');
    particle.className = 'pip-particle';
    particle.style.setProperty('--x', String(Math.cos(angle) * distance) + 'px');
    particle.style.setProperty('--y', String(Math.sin(angle) * distance) + 'px');
    particle.style.setProperty('--spin', String(i * 67) + 'deg');
    particle.style.setProperty('--size', String(7 + i % 5) + 'px');
    particle.style.setProperty('--delay', String(i % 4 * 18) + 'ms');
    particle.style.setProperty('--color', colors[i % colors.length]);
    particles.append(particle);
  }
  arena.append(particles);
  playBuddyPopSound();
  setTimeout(() => particles.remove(), 1100);
}

const answerWithBuddyDamage = qAnswered;
qAnswered = function (correct) {
  answerWithBuddyDamage(correct);
  if (correct) return;
  setTimeout(() => {
    const arena = document.querySelector('#battle-arena');
    if (hearts > 0) {
      arena.classList.remove('heart-impacting');
      void arena.offsetWidth;
      arena.classList.add('heart-impacting');
      playHeartLossSound();
      setTimeout(() => arena.classList.remove('heart-impacting'), 520);
    } else {
      burstBuddy();
    }
  }, 450);
};


const referenceArtStyles = [
  '.buddy-art{display:block;width:100%;height:100%;object-fit:contain;overflow:visible;filter:drop-shadow(0 5px 8px #0005)}',
  '.buddy-home .buddy-art{animation:bob 2.8s ease-in-out infinite}',
  '.pip-fighter[data-hearts="1"] .buddy-art{animation:both-hands-tremble .22s ease-in-out infinite alternate}',
  '.pip-fighter.popping .buddy-art{animation:reference-pop .48s cubic-bezier(.2,.8,.3,1) forwards}',
  '.pip-fighter[data-hearts="0"] .buddy-art{filter:drop-shadow(0 0 14px #d9ffff)}',
  '@keyframes both-hands-tremble{from{transform:translateX(-4px) rotate(-1deg)}to{transform:translateX(4px) rotate(1deg)}}',
  '@keyframes reference-pop{0%{opacity:1;transform:scale(1)}35%{opacity:.92;transform:scale(1.18)}100%{opacity:0;transform:scale(.15) rotate(12deg)}}',
  '@media(prefers-reduced-motion:reduce){.pip-fighter[data-hearts="1"] .buddy-art{animation:none}}'
].join('\n');
const referenceStyle = document.createElement('style');
referenceStyle.textContent = referenceArtStyles;
document.head.append(referenceStyle);

const updateHeartsBeforeReferenceSprites = updateHearts;
updateHearts = function () {
  updateHeartsBeforeReferenceSprites();
  const fighter = document.querySelector('#pip-fighter');
  const sprite = fighter.querySelector('.buddy-art');
  fighter.dataset.hearts = String(hearts);
  if (!sprite) return;
  if (hearts === 3) sprite.src = 'assets/pip-3-hearts.png';
  else if (hearts === 2) sprite.src = 'assets/pip-2-hearts.png';
  else if (hearts === 1) sprite.src = 'assets/pip-1-heart.png';
  else if (!document.querySelector('#battle-arena').classList.contains('pip-exploding')) sprite.src = 'assets/pip-1-heart.png';
};

const burstBuddyWithReference = burstBuddy;
burstBuddy = function () {
  const fighter = document.querySelector('#pip-fighter');
  const sprite = fighter.querySelector('.buddy-art');
  fighter.classList.add('popping');
  burstBuddyWithReference();
  setTimeout(() => {
    sprite.src = 'assets/pip-ghost.png';
    fighter.classList.remove('popping');
  }, 510);
};

const startLevelWithReference = startLevel;
startLevel = function (mapIndex, levelIndex) {
  const fighter = document.querySelector('#pip-fighter');
  fighter.classList.remove('popping');
  startLevelWithReference(mapIndex, levelIndex);
};

const resetIslandWithReference = resetIsland;
resetIsland = function () {
  const fighter = document.querySelector('#pip-fighter');
  fighter.classList.remove('popping');
  resetIslandWithReference();
};

const pipStates = {
  3: 'assets/pip-calm.svg',
  2: 'assets/pip-hurt.svg',
  1: 'assets/pip-panic.svg'
};

function transitionPipSprite(sprite, nextSource, animateOutgoing = true) {
  if (!sprite || sprite.getAttribute('src') === nextSource) return;
  const fighter = sprite.closest('.pip-fighter');
  if (animateOutgoing && fighter) {
    const outgoing = sprite.cloneNode(true);
    outgoing.removeAttribute('id');
    outgoing.setAttribute('alt', '');
    outgoing.setAttribute('aria-hidden', 'true');
    outgoing.classList.add('buddy-art-outgoing');
    fighter.append(outgoing);
    setTimeout(() => outgoing.remove(), 500);
  }
  sprite.setAttribute('src', nextSource);
  sprite.classList.add('buddy-art-arriving');
  setTimeout(() => sprite.classList.remove('buddy-art-arriving'), 500);
}

const pipTransitionStyles = document.createElement('style');
pipTransitionStyles.textContent = `
  .pip-fighter .buddy-art-outgoing{position:absolute;z-index:2;inset:0;pointer-events:none;animation:pip-sprite-out .46s ease-in both!important}
  .pip-fighter .buddy-art-arriving{animation:pip-sprite-in .46s cubic-bezier(.2,.75,.25,1) both!important}
  @keyframes pip-sprite-out{0%{opacity:1;transform:translateX(0) scale(1)}100%{opacity:0;transform:translateX(-8px) scale(.92)}}
  @keyframes pip-sprite-in{0%{opacity:0;transform:translateX(8px) scale(.92)}70%{opacity:1;transform:translateX(-1px) scale(1.025)}100%{opacity:1;transform:translateX(0) scale(1)}}
`;
document.head.append(pipTransitionStyles);

const updateHeartsBeforeSimplePip = updateHearts;
updateHearts = function () {
  const fighter = document.querySelector('#pip-fighter');
  const sprite = fighter.querySelector('.buddy-art');
  const sourceBeforeUpdate = sprite && sprite.getAttribute('src');
  updateHeartsBeforeSimplePip();
  fighter.dataset.hearts = String(hearts);
  if (!sprite) return;
  const nextSource = hearts === 0 ? pipStates[1] : pipStates[hearts];
  if (!nextSource) return;
  if (sourceBeforeUpdate && sprite.getAttribute('src') !== nextSource) sprite.setAttribute('src', sourceBeforeUpdate);
  if (sourceBeforeUpdate !== nextSource) transitionPipSprite(sprite, nextSource);
};

const burstBuddyCore = burstBuddyWithReference;
burstBuddy = function () {
  const fighter = document.querySelector('#pip-fighter');
  const sprite = fighter.querySelector('.buddy-art');
  fighter.classList.add('popping');
  burstBuddyCore();
  setTimeout(() => {
    fighter.classList.remove('popping');
    transitionPipSprite(sprite, 'assets/pip-ghost.svg', false);
  }, 510);
};
