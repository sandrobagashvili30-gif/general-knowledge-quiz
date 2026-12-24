const maps = [
  {
    name: 'Clover Cove', difficulty: 'EASY PEASY', difficultyName: 'Easy', theme: 'green',
    emoji: '🌿', description: 'A sunny little island for curious beginners.',
    levels: [
      { name: 'Sunny Start', question: 'Which planet is the largest in our solar system?', answers: ['Saturn', 'Jupiter', 'Neptune', 'Earth'], correct: 1 },
      { name: 'Shell Shore', question: 'What is the capital city of Japan?', answers: ['Kyoto', 'Seoul', 'Tokyo', 'Osaka'], correct: 2 },
      { name: 'Daisy Fields', question: 'How many sides does a hexagon have?', answers: ['Five', 'Six', 'Seven', 'Eight'], correct: 1 },
      { name: 'Pebble Path', question: 'Which ocean is the largest on Earth?', answers: ['Atlantic Ocean', 'Indian Ocean', 'Arctic Ocean', 'Pacific Ocean'], correct: 3 },
      { name: 'Palm Point', question: 'Which animal is the tallest in the world?', answers: ['Elephant', 'Giraffe', 'Ostrich', 'Camel'], correct: 1 }
    ]
  },
  {
    name: 'Ember Atoll', difficulty: 'GETTING TRICKY', difficultyName: 'Medium', theme: 'red',
    emoji: '🌺', description: 'A warm red island with a few brain-teasers.',
    levels: [
      { name: 'Coral Camp', question: 'Who painted the Mona Lisa?', answers: ['Vincent van Gogh', 'Claude Monet', 'Leonardo da Vinci', 'Pablo Picasso'], correct: 2 },
      { name: 'Crimson Creek', question: 'What is the chemical symbol for gold?', answers: ['Go', 'Gd', 'Ag', 'Au'], correct: 3 },
      { name: 'Parrot Peak', question: 'What is the smallest prime number?', answers: ['0', '1', '2', '3'], correct: 2 },
      { name: 'Red Rock Bay', question: 'Which is the largest desert on Earth?', answers: ['Sahara', 'Gobi', 'Arabian', 'Antarctic'], correct: 3 },
      { name: 'Sunset Summit', question: 'How many bones are in a typical adult human body?', answers: ['106', '206', '306', '406'], correct: 1 }
    ]
  },
  {
    name: 'Amethyst Isle', difficulty: 'BRAINY TERRITORY', difficultyName: 'Hard', theme: 'purple',
    emoji: '💜', description: 'A mysterious purple island for expert explorers.',
    levels: [
      { name: 'Violet Vale', question: 'Which country has the most natural lakes?', answers: ['Finland', 'Canada', 'Brazil', 'Australia'], correct: 1 },
      { name: 'Crystal Creek', question: 'What is the SI unit of electrical resistance?', answers: ['Watt', 'Volt', 'Ohm', 'Ampere'], correct: 2 },
      { name: 'Moonlit Marsh', question: 'Which metal is liquid at room temperature?', answers: ['Gallium', 'Mercury', 'Sodium', 'Titanium'], correct: 1 },
      { name: 'Echo Cliffs', question: 'What is the deepest known ocean trench?', answers: ['Tonga Trench', 'Java Trench', 'Puerto Rico Trench', 'Mariana Trench'], correct: 3 },
      { name: 'Starfall Peak', question: 'What is the largest moon in our solar system?', answers: ['Titan', 'Europa', 'Ganymede', 'Earth’s Moon'], correct: 2 }
    ]
  }
];

const levelPositions = [[18, 75], [36, 54], [55, 67], [75, 45], [61, 25]];
const storageKey = 'curious-island-progress-v1';
const homeScreen = document.querySelector('#home-screen');
const mapScreen = document.querySelector('#map-screen');
const questionScreen = document.querySelector('#question-screen');
const resultScreen = document.querySelector('#result-screen');
const mapList = document.querySelector('#map-list');
const levelNodes = document.querySelector('#level-nodes');
const islandStage = document.querySelector('#island-stage');
const buddyMessage = document.querySelector('#buddy-message');
const actionButton = document.querySelector('#action-button');
const questionCount = document.querySelector('#question-count');
const scoreCount = document.querySelector('#score-count');
const progressTrack = document.querySelector('.progress-track');
const progressFill = document.querySelector('#progress-fill');
const questionText = document.querySelector('#question-text');
const answerList = document.querySelector('#answer-list');
const feedback = document.querySelector('#feedback');

let completedLevels = loadProgress();
let currentMapIndex = 0;
let currentLevelIndex = 0;
let selectedAnswer = null;
let answered = false;
let lastAnswerCorrect = false;

function loadProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '{"completed":[]}');
    if (!Array.isArray(saved.completed)) return new Set();
    const validKeys = new Set(maps.flatMap((map, mapIndex) => map.levels.map((_, levelIndex) => `${mapIndex}-${levelIndex}`)));
    return new Set(saved.completed.filter((key) => validKeys.has(key)));
  } catch (error) {
    console.warn('Could not load saved island progress.', error);
    return new Set();
  }
}

function saveProgress() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ completed: [...completedLevels] }));
  } catch (error) {
    console.warn('Could not save island progress in this browser.', error);
  }
}

function levelKey(mapIndex, levelIndex) {
  return `${mapIndex}-${levelIndex}`;
}

function isMapUnlocked(mapIndex) {
  if (mapIndex === 0) return true;
  return maps[mapIndex - 1].levels.every((_, levelIndex) => completedLevels.has(levelKey(mapIndex - 1, levelIndex)));
}

function isLevelUnlocked(mapIndex, levelIndex) {
  return levelIndex === 0 || completedLevels.has(levelKey(mapIndex, levelIndex - 1));
}

function completedCount(mapIndex) {
  return maps[mapIndex].levels.filter((_, levelIndex) => completedLevels.has(levelKey(mapIndex, levelIndex))).length;
}

function renderHome() {
  mapList.replaceChildren();
  maps.forEach((map, mapIndex) => {
    const done = completedCount(mapIndex);
    const unlocked = isMapUnlocked(mapIndex);
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'map-tile';
    tile.dataset.map = String(mapIndex);
    tile.disabled = !unlocked;
    tile.setAttribute('aria-label', unlocked
      ? `${map.name}, ${map.difficultyName} difficulty, ${done} of 5 levels complete. Open island.`
      : `${map.name}, locked. Complete the previous island to unlock.`);

    const preview = document.createElement('span');
    preview.className = 'map-preview';
    const island = document.createElement('span');
    island.className = 'mini-island';
    island.setAttribute('aria-hidden', 'true');
    island.textContent = map.emoji;
    preview.append(island);
    if (!unlocked) {
      const lock = document.createElement('span');
      lock.className = 'tile-lock';
      lock.setAttribute('aria-hidden', 'true');
      lock.textContent = '🔒';
      preview.append(lock);
    }

    const title = document.createElement('span');
    title.className = 'map-tile-title';
    title.textContent = map.name;
    const detail = document.createElement('span');
    detail.className = 'map-tile-detail';
    detail.textContent = unlocked ? `${map.difficultyName} · 5 levels` : 'Complete the island before';
    const progress = document.createElement('span');
    progress.className = 'map-tile-progress';
    progress.textContent = unlocked ? `${done} / 5 levels complete` : 'Island locked';
    const track = document.createElement('span');
    track.className = 'tile-progress-track';
    track.setAttribute('aria-hidden', 'true');
    const fill = document.createElement('span');
    fill.className = 'tile-progress-fill';
    fill.style.width = `${done * 20}%`;
    track.append(fill);
    progress.append(track);
    tile.append(preview, title, detail, progress);
    tile.addEventListener('click', () => openMap(mapIndex));
    mapList.append(tile);
  });

  const allDone = maps.every((_, mapIndex) => completedCount(mapIndex) === maps[mapIndex].levels.length);
  const anyProgress = completedLevels.size > 0;
  buddyMessage.textContent = allDone
    ? 'You explored every island! I knew you had a curious mind. Want to revisit a favorite?'
    : anyProgress
      ? 'Look at you go! Your next trail stop is waiting. Pick an open island and let’s keep exploring!'
      : 'Hey, explorer! I’m Pip. Pick an island and let’s find some fun facts!';
}

function showScreen(activeScreen) {
  [homeScreen, mapScreen, questionScreen, resultScreen].forEach((screen) => {
    screen.hidden = screen !== activeScreen;
  });
}

function openMap(mapIndex) {
  if (!isMapUnlocked(mapIndex)) return;
  currentMapIndex = mapIndex;
  const map = maps[mapIndex];
  document.querySelector('#map-title').textContent = map.name;
  document.querySelector('#map-description').textContent = map.description;
  document.querySelector('#map-difficulty').innerHTML = `<span class="eyebrow-dot"></span> ${map.difficulty}`;
  document.querySelector('#map-progress').textContent = `${completedCount(mapIndex)} OF 5 STOPS`;
  islandStage.dataset.map = String(mapIndex);
  document.querySelector('#trail-path').setAttribute('d', `M ${levelPositions.map(([x, y]) => `${x * 10} ${y * 6}`).join(' L ')}`);
  renderLevels(mapIndex);
  showScreen(mapScreen);
  islandStage.style.animation = 'none';
  requestAnimationFrame(() => { islandStage.style.animation = ''; });
}

function renderLevels(mapIndex) {
  levelNodes.replaceChildren();
  maps[mapIndex].levels.forEach((level, levelIndex) => {
    const complete = completedLevels.has(levelKey(mapIndex, levelIndex));
    const unlocked = isLevelUnlocked(mapIndex, levelIndex);
    const [x, y] = levelPositions[levelIndex];
    const node = document.createElement('button');
    node.type = 'button';
    node.className = `level-node${complete ? ' completed' : ''}${unlocked && !complete ? ' current' : ''}`;
    node.style.left = `${x}%`;
    node.style.top = `${y}%`;
    node.disabled = !unlocked;
    node.setAttribute('aria-label', `Level ${levelIndex + 1}, ${level.name}${complete ? ', completed' : unlocked ? ', ready to play' : ', locked'}`);
    const disc = document.createElement('span');
    disc.className = 'node-disc';
    disc.setAttribute('aria-hidden', 'true');
    disc.textContent = complete ? '✓' : unlocked ? String(levelIndex + 1) : '•';
    const name = document.createElement('span');
    name.className = 'node-name';
    name.textContent = level.name;
    node.append(disc, name);
    node.addEventListener('click', () => startLevel(mapIndex, levelIndex));
    levelNodes.append(node);
  });
}

function startLevel(mapIndex, levelIndex) {
  if (!isMapUnlocked(mapIndex) || !isLevelUnlocked(mapIndex, levelIndex)) return;
  currentMapIndex = mapIndex;
  currentLevelIndex = levelIndex;
  selectedAnswer = null;
  answered = false;
  const map = maps[mapIndex];
  const level = map.levels[levelIndex];
  document.querySelector('#level-label').textContent = `${map.name.toUpperCase()} · LEVEL ${levelIndex + 1}`;
  questionCount.textContent = 'QUESTION 1 OF 1';
  scoreCount.textContent = '0 POINTS';
  progressTrack.setAttribute('aria-valuenow', '0');
  progressFill.style.width = '0%';
  questionText.textContent = level.question;
  feedback.textContent = '';
  feedback.classList.remove('incorrect');
  actionButton.disabled = true;
  actionButton.innerHTML = 'Check answer <span aria-hidden="true">→</span>';
  answerList.replaceChildren();
  level.answers.forEach((answer, answerIndex) => {
    const option = document.createElement('button');
    option.className = 'answer-option';
    option.type = 'button';
    option.setAttribute('aria-pressed', 'false');
    const letter = document.createElement('span');
    letter.className = 'answer-letter';
    letter.setAttribute('aria-hidden', 'true');
    letter.textContent = String.fromCharCode(65 + answerIndex);
    option.append(letter, document.createTextNode(answer));
    option.addEventListener('click', () => selectAnswer(answerIndex));
    answerList.append(option);
  });
  showScreen(questionScreen);
  questionText.focus();
}

function selectAnswer(index) {
  if (answered) return;
  selectedAnswer = index;
  answerList.querySelectorAll('.answer-option').forEach((option, optionIndex) => {
    option.setAttribute('aria-pressed', String(optionIndex === index));
  });
  actionButton.disabled = false;
}

function checkAnswer() {
  if (selectedAnswer === null || answered) return;
  answered = true;
  const level = maps[currentMapIndex].levels[currentLevelIndex];
  lastAnswerCorrect = selectedAnswer === level.correct;
  if (lastAnswerCorrect) scoreCount.textContent = '1 POINT';
  answerList.querySelectorAll('.answer-option').forEach((option, index) => {
    option.disabled = true;
    if (index === level.correct) option.classList.add('correct');
    if (index === selectedAnswer && !lastAnswerCorrect) option.classList.add('incorrect');
  });
  feedback.textContent = lastAnswerCorrect
    ? 'That’s right! Nice one.'
    : `Not quite — the answer is ${level.answers[level.correct]}.`;
  feedback.classList.toggle('incorrect', !lastAnswerCorrect);
  actionButton.innerHTML = 'Finish level <span aria-hidden="true">→</span>';
}

function showResults() {
  completedLevels.add(levelKey(currentMapIndex, currentLevelIndex));
  saveProgress();
  renderHome();
  const map = maps[currentMapIndex];
  const mapComplete = completedCount(currentMapIndex) === map.levels.length;
  const nextMapIndex = currentMapIndex + 1;
  const nextMapUnlocked = nextMapIndex < maps.length && isMapUnlocked(nextMapIndex);
  document.querySelector('#final-score').textContent = lastAnswerCorrect ? '1 / 1' : '0 / 1';
  document.querySelector('#result-title').textContent = mapComplete ? 'Island explored!' : lastAnswerCorrect ? 'Brilliant!' : 'Nice exploring!';
  document.querySelector('#result-copy').textContent = mapComplete
    ? nextMapUnlocked ? `You finished ${map.name}! ${maps[nextMapIndex].name} is now open.` : currentMapIndex === maps.length - 1 ? 'You explored every island. Pip is doing a happy dance!' : `You finished ${map.name}! A new island is now open.`
    : 'That stop is complete. The next trail marker is ready when you are.';
  document.querySelector('#result-emoji').textContent = mapComplete ? '🏝️' : lastAnswerCorrect ? '✨' : '🌟';
  const continueButton = document.querySelector('#result-next-button');
  if (nextMapUnlocked) {
    continueButton.textContent = `Explore ${maps[nextMapIndex].name} →`;
    continueButton.onclick = () => openMap(nextMapIndex);
  } else {
    continueButton.innerHTML = 'Back to the island <span aria-hidden="true">→</span>';
    continueButton.onclick = () => openMap(currentMapIndex);
  }
  document.querySelector('#result-home-button').hidden = currentMapIndex === maps.length - 1 && mapComplete;
  showScreen(resultScreen);
  continueButton.focus();
}

document.querySelector('#back-home-button').addEventListener('click', () => {
  renderHome();
  showScreen(homeScreen);
});
document.querySelector('#quiz-back-button').addEventListener('click', () => openMap(currentMapIndex));
document.querySelector('#result-home-button').addEventListener('click', () => {
  renderHome();
  showScreen(homeScreen);
});
actionButton.addEventListener('click', () => {
  if (!answered) checkAnswer();
  else showResults();
});
renderHome();
