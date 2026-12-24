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
