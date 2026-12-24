const questions = [
  { question: 'Which planet is the largest in our solar system?', answers: ['Saturn', 'Jupiter', 'Neptune', 'Earth'], correct: 1 },
  { question: 'What is the capital city of Japan?', answers: ['Kyoto', 'Seoul', 'Tokyo', 'Osaka'], correct: 2 },
  { question: 'How many sides does a hexagon have?', answers: ['Five', 'Six', 'Seven', 'Eight'], correct: 1 },
  { question: 'Which ocean is the largest on Earth?', answers: ['Atlantic Ocean', 'Indian Ocean', 'Arctic Ocean', 'Pacific Ocean'], correct: 3 },
  { question: 'Who painted the Mona Lisa?', answers: ['Vincent van Gogh', 'Claude Monet', 'Leonardo da Vinci', 'Pablo Picasso'], correct: 2 },
  { question: 'What is the chemical symbol for gold?', answers: ['Go', 'Gd', 'Ag', 'Au'], correct: 3 },
  { question: 'Which animal is the tallest in the world?', answers: ['Elephant', 'Giraffe', 'Ostrich', 'Camel'], correct: 1 },
  { question: 'What is the smallest prime number?', answers: ['0', '1', '2', '3'], correct: 2 }
];

const welcomeScreen = document.querySelector('#welcome-screen');
const questionScreen = document.querySelector('#question-screen');
const resultScreen = document.querySelector('#result-screen');
const startButton = document.querySelector('#start-button');
const actionButton = document.querySelector('#action-button');
const restartButton = document.querySelector('#restart-button');
const questionCount = document.querySelector('#question-count');
const scoreCount = document.querySelector('#score-count');
const progressTrack = document.querySelector('.progress-track');
const progressFill = document.querySelector('#progress-fill');
const questionText = document.querySelector('#question-text');
const answerList = document.querySelector('#answer-list');
const feedback = document.querySelector('#feedback');

let questionIndex = 0;
let score = 0;
let selectedAnswer = null;
let answered = false;

function startQuiz() {
  questionIndex = 0;
  score = 0;
  welcomeScreen.hidden = true;
  resultScreen.hidden = true;
  questionScreen.hidden = false;
  showQuestion();
}

function showQuestion() {
  const currentQuestion = questions[questionIndex];
  selectedAnswer = null;
  answered = false;
  questionCount.textContent = `QUESTION ${questionIndex + 1} OF ${questions.length}`;
  scoreCount.textContent = `${score} ${score === 1 ? 'POINT' : 'POINTS'}`;
  progressTrack.setAttribute('aria-valuenow', String(questionIndex));
  progressFill.style.width = `${(questionIndex / questions.length) * 100}%`;
  questionText.textContent = currentQuestion.question;
  feedback.textContent = '';
  feedback.classList.remove('incorrect');
  actionButton.disabled = true;
  actionButton.innerHTML = 'Check answer <span aria-hidden="true">→</span>';
  answerList.replaceChildren();

  currentQuestion.answers.forEach((answer, index) => {
    const option = document.createElement('button');
    option.className = 'answer-option';
    option.type = 'button';
    option.setAttribute('aria-pressed', 'false');
    option.dataset.answer = String(index);

    const letter = document.createElement('span');
    letter.className = 'answer-letter';
    letter.setAttribute('aria-hidden', 'true');
    letter.textContent = String.fromCharCode(65 + index);
    option.append(letter, document.createTextNode(answer));
    option.addEventListener('click', () => selectAnswer(index));
    answerList.append(option);
  });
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
  const currentQuestion = questions[questionIndex];
  const isCorrect = selectedAnswer === currentQuestion.correct;
  if (isCorrect) score += 1;

  answerList.querySelectorAll('.answer-option').forEach((option, index) => {
    option.disabled = true;
    if (index === currentQuestion.correct) option.classList.add('correct');
    if (index === selectedAnswer && !isCorrect) option.classList.add('incorrect');
  });
  scoreCount.textContent = `${score} ${score === 1 ? 'POINT' : 'POINTS'}`;
  feedback.textContent = isCorrect ? 'That’s right! Nice one.' : `Not quite — the answer is ${currentQuestion.answers[currentQuestion.correct]}.`;
  feedback.classList.toggle('incorrect', !isCorrect);
  actionButton.innerHTML = questionIndex === questions.length - 1
    ? 'See my score <span aria-hidden="true">→</span>'
    : 'Next question <span aria-hidden="true">→</span>';
}

function showResults() {
  questionScreen.hidden = true;
  resultScreen.hidden = false;
  document.querySelector('#final-score').textContent = `${score}/${questions.length}`;
  const percentage = score / questions.length;
  const result = percentage === 1
    ? { title: 'Perfect score!', copy: 'You really know your stuff.', emoji: '🏆' }
    : percentage >= 0.625
      ? { title: 'Nicely done!', copy: 'That curious mind of yours is in good shape.', emoji: '🎉' }
      : { title: 'Good effort!', copy: 'Every great fact-finder starts somewhere. Try again?', emoji: '🌱' };
  document.querySelector('#result-title').textContent = result.title;
  document.querySelector('#result-copy').textContent = result.copy;
  document.querySelector('#result-emoji').textContent = result.emoji;
  restartButton.focus();
}

function advanceQuiz() {
  if (!answered) {
    checkAnswer();
    return;
  }
  if (questionIndex === questions.length - 1) {
    showResults();
    return;
  }
  questionIndex += 1;
  showQuestion();
  questionText.focus();
}

startButton.addEventListener('click', startQuiz);
actionButton.addEventListener('click', advanceQuiz);
restartButton.addEventListener('click', startQuiz);
