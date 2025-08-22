// Selectors
const container = document.querySelector('.container');
const questionBox = document.querySelector('.question');
const choicesBox = document.querySelector('.choices');
const nextBtn = document.querySelector('.nextBtn');
const scoreCard = document.querySelector('.scoreCard');
const alertBox = document.querySelector('.alert');
const startBtn = document.querySelector('.startBtn');
const timerEl = document.querySelector('.timer');

const topicRadios = document.querySelectorAll('input[name="topic"]');
const testModeCheckbox = document.getElementById('testMode');

// Quiz data: separate topic arrays
const jsQuiz = [
  {
    question: "Which of the following is not a JavaScript data type?",
    choices: ["string", "boolean", "object", "float"],
    answer: "float"
  },
  {
    question: "Which is the correct way to declare an arrow function?",
    choices: ["function myFn() {}", "const myFn = () => {}", "myFn: () => {}", "let myFn => {}"],
    answer: "const myFn = () => {}"
  },
  {
    question: "What does 'this' refer to in JavaScript (in most regular functions)?",
    choices: ["The current object", "The global object (or undefined in strict mode)", "The parent function", "A comment"],
    answer: "The global object (or undefined in strict mode)"
  }
];

const htmlQuiz = [
  {
    question: "Which element is used for the largest heading?",
    choices: ["<h6>", "<heading>", "<h1>", "<head>"],
    answer: "<h1>"
  },
  {
    question: "Which attribute is used to provide alternative text for an image?",
    choices: ["title", "alt", "src", "descr"],
    answer: "alt"
  },
  {
    question: "Which tag is used to create a hyperlink?",
    choices: ["<link>", "<a>", "<href>", "<nav>"],
    answer: "<a>"
  }
];

const cssQuiz = [
  {
    question: "Which CSS property controls the text size?",
    choices: ["font-style", "text-size", "font-size", "text-style"],
    answer: "font-size"
  },
  {
    question: "Which of the following is not a CSS box model property?",
    choices: ["margin", "padding", "border-radius", "border-collapse"],
    answer: "border-collapse"
  },
  {
    question: "How do you select an element with id 'main' in CSS?",
    choices: ["#main", ".main", "main", "*main"],
    answer: "#main"
  }
];

// state
let quiz = [];
let currentQuestionIndex = 0;
let score = 0;
let quizOver = false;
let timeLeft = 15;
let timerID = null;
let testMode = false;

// Utility: show temporary alert
const displayAlert = (msg) => {
  alertBox.style.display = 'block';
  alertBox.textContent = msg;
  setTimeout(() => {
    alertBox.style.display = 'none';
  }, 1800);
};

// show question and choices
const showQuestions = () => {
  const questionDetails = quiz[currentQuestionIndex];
  questionBox.textContent = `Q${currentQuestionIndex + 1}. ${questionDetails.question}`;
  choicesBox.innerHTML = '';

  questionDetails.choices.forEach(choiceText => {
    const choiceDiv = document.createElement('div');
    choiceDiv.classList.add('choice');
    // use span to give a bullet or index
    choiceDiv.innerHTML = `<span class="choice-mark">●</span><span class="choice-text">${choiceText}</span>`;
    choicesBox.appendChild(choiceDiv);

    // click: ensure only one choice is selected
    choiceDiv.addEventListener('click', () => {
      const previouslySelected = choicesBox.querySelector('.choice.selected');
      if (previouslySelected && previouslySelected !== choiceDiv) {
        previouslySelected.classList.remove('selected');
      }
      choiceDiv.classList.toggle('selected');
    });
  });

  if (currentQuestionIndex < quiz.length) {
    startTimer();
  }
};

// check answer (handles testMode)
const checkAnswer = () => {
  const selectedChoiceDiv = document.querySelector('.choice.selected');
  const current = quiz[currentQuestionIndex];

  // If no selection
  if (!selectedChoiceDiv) {
    displayAlert('Select your answer');
    return false; // indicate we didn't advance
  }

  const selectedText = selectedChoiceDiv.querySelector('.choice-text').textContent.trim();

  if (selectedText === current.answer) {
    score++;
    if (!testMode) displayAlert('Correct Answer!');
  } else {
    if (!testMode) displayAlert(`Wrong Answer! "${current.answer}" is correct.`);
  }

  // reset timer and advance
  timeLeft = 15;
  currentQuestionIndex++;
  if (currentQuestionIndex < quiz.length) {
    showQuestions();
  } else {
    stopTimer();
    showScore();
  }
  return true;
};

// show final result
const showScore = () => {
  questionBox.textContent = '';
  choicesBox.innerHTML = '';
  scoreCard.textContent = `You scored ${score} out of ${quiz.length}.`;
  if (testMode) {
    displayAlert('Test completed — score revealed!');
  } else {
    displayAlert('You have completed this quiz!');
  }
  nextBtn.textContent = 'Play Again';
  quizOver = true;
  timerEl.style.display = 'none';
};

// Timer functions
const startTimer = () => {
  clearInterval(timerID);
  timerEl.style.display = 'flex';
  timerEl.textContent = timeLeft;

  const countDown = () => {
    timeLeft--;
    timerEl.textContent = timeLeft;
    if (timeLeft <= 0) {
      clearInterval(timerID);
      // if time up: treat as skipped/wrong; ask user to retry or end
      const confirmUser = confirm('Time Up!!! Do you want to play the quiz again?');
      if (confirmUser) {
        startQuiz();
      } else {
        startBtn.style.display = 'block';
        container.style.display = 'none';
        timerEl.style.display = 'none';
      }
    }
  };

  timerID = setInterval(countDown, 1000);
};

const stopTimer = () => {
  clearInterval(timerID);
};

// shuffle function
const shuffleArray = (arr) => {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
};

// start quiz: read selected topic, testMode & initialize
const startQuiz = () => {
  // determine topic
  const selectedTopic = document.querySelector('input[name="topic"]:checked').value;
  testMode = testModeCheckbox.checked;

  if (selectedTopic === 'js') {
    quiz = JSON.parse(JSON.stringify(jsQuiz)); // clone
  } else if (selectedTopic === 'html') {
    quiz = JSON.parse(JSON.stringify(htmlQuiz));
  } else {
    quiz = JSON.parse(JSON.stringify(cssQuiz));
  }

  shuffleArray(quiz);
  currentQuestionIndex = 0;
  score = 0;
  quizOver = false;
  timeLeft = 15;
  timerEl.style.display = 'flex';
  showQuestions();
};

// UI events
startBtn.addEventListener('click', () => {
  startBtn.style.display = 'none';
  container.style.display = 'block';
  startQuiz();
});

nextBtn.addEventListener('click', () => {
  if (quizOver) {
    nextBtn.textContent = 'Next';
    scoreCard.textContent = '';
    currentQuestionIndex = 0;
    quizOver = false;
    score = 0;
    startQuiz();
    return;
  }

  // Validate selected choice; if no choice -> alert (handled in checkAnswer)
  checkAnswer();
});

// accessibility: allow Enter key to trigger Next if a choice is selected
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && container.style.display === 'block') {
    // simulate click on next
    nextBtn.click();
  }
});
