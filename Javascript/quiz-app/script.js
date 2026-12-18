
const questionBank = {

    javascript: [
        {
            question: "Which keyword declares a constant variable?",
            options: ["var", "let", "const", "static"],
            answer: "const"
        },
        {
            question: "Which method adds an element to an array?",
            options: ["pop()", "push()", "shift()", "remove()"],
            answer: "push()"
        },
        {
            question: "What does typeof return?",
            options: ["Variable value", "Data type", "Array length", "Function name"],
            answer: "Data type"
        },
        {
            question: "Which symbol is used for strict equality?",
            options: ["=", "==", "===", "!="],
            answer: "==="
        },
        {
            question: "Which method converts JSON text into JavaScript data?",
            options: ["JSON.stringify()", "JSON.parse()", "JSON.convert()", "JSON.read()"],
            answer: "JSON.parse()"
        }
    ],

    html: [
        {
            question: "What does HTML stand for?",
            options: ["Hyper Text Markup Language", "High Text Machine Language", "Hyper Tool Multi Language", "Home Tool Markup Language"],
            answer: "Hyper Text Markup Language"
        },
        {
            question: "Which tag creates a hyperlink?",
            options: ["<link>", "<a>", "<href>", "<url>"],
            answer: "<a>"
        },
        {
            question: "Which tag creates an image?",
            options: ["<picture>", "<image>", "<img>", "<src>"],
            answer: "<img>"
        },
        {
            question: "Which tag creates the largest heading?",
            options: ["<h6>", "<head>", "<h1>", "<heading>"],
            answer: "<h1>"
        },
        {
            question: "Which attribute provides alternative image text?",
            options: ["src", "title", "alt", "href"],
            answer: "alt"
        }
    ],

    css: [
        {
            question: "Which property changes text color?",
            options: ["background", "color", "font-style", "text-align"],
            answer: "color"
        },
        {
            question: "Which property enables Flexbox?",
            options: ["display: grid", "position: flex", "display: flex", "flex: display"],
            answer: "display: flex"
        },
        {
            question: "Which unit is relative to the root font size?",
            options: ["px", "em", "rem", "%"],
            answer: "rem"
        },
        {
            question: "Which property adds space inside an element?",
            options: ["margin", "padding", "gap", "border"],
            answer: "padding"
        },
        {
            question: "Which property controls rounded corners?",
            options: ["border-radius", "border-style", "corner", "radius"],
            answer: "border-radius"
        }
    ]

};


// Game state
let questions = [];

let currentQuestion = 0;

let score = 0;

let timeLeft = 15;

let timerInterval = null;

let answered = false;


const startScreen = document.getElementById("start-screen");
const quizScreen = document.getElementById("quiz-screen");
const resultScreen = document.getElementById("result-screen");

const categorySelect = document.getElementById("category");

const startBtn = document.getElementById("start-btn");
const nextBtn = document.getElementById("next-btn");
const restartBtn = document.getElementById("restart-btn");

const questionNumber = document.getElementById("question-number");
const questionText = document.getElementById("question-text");

const optionsContainer = document.getElementById("options-container");

const timerElement = document.getElementById("timer");
const progressBar = document.getElementById("progress-bar");

const feedback = document.getElementById("feedback");

const finalScore = document.getElementById("final-score");
const resultMessage = document.getElementById("result-message");
const bestScoreElement = document.getElementById("best-score");


function startQuiz() {

    const selectedCategory = categorySelect.value;

    questions = questionBank[selectedCategory];

    currentQuestion = 0;

    score = 0;

    startScreen.classList.add("hidden");

    resultScreen.classList.add("hidden");

    quizScreen.classList.remove("hidden");

    showQuestion();

}


function showQuestion() {

    answered = false;

    clearInterval(timerInterval);

    const question = questions[currentQuestion];

    questionNumber.textContent =
        `Question ${currentQuestion + 1}/${questions.length}`;

    questionText.textContent = question.question;

    progressBar.style.width =
        `${((currentQuestion + 1) / questions.length) * 100}%`;

    optionsContainer.innerHTML = "";

    feedback.textContent = "";

    nextBtn.classList.add("hidden");


    question.options.forEach(option => {

        const button = document.createElement("button");

        button.textContent = option;

        button.className = "option-btn";

        button.addEventListener("click", function() {

            checkAnswer(option, button);

        });

        optionsContainer.appendChild(button);

    });

    startTimer();

}


function checkAnswer(selectedOption, selectedButton) {

    if (answered) return;

    answered = true;

    clearInterval(timerInterval);

    const correctAnswer = questions[currentQuestion].answer;

    const optionButtons =
        optionsContainer.querySelectorAll("button");

    optionButtons.forEach(button => {

        button.disabled = true;

        if (button.textContent === correctAnswer) {

            button.classList.add("correct");

        }

    });


    if (selectedOption === correctAnswer) {

        score++;

        feedback.textContent = "Correct Answer!";

        feedback.className = "mt-5 font-semibold text-green-600";

    } else {

        selectedButton.classList.add("wrong");

        feedback.textContent =
            `Wrong Answer! Correct answer: ${correctAnswer}`;

        feedback.className = "mt-5 font-semibold text-red-600";

    }

    nextBtn.classList.remove("hidden");

    nextBtn.textContent =
        currentQuestion === questions.length - 1
            ? "See Results"
            : "Next Question";

}



function startTimer() {

    timeLeft = 15;

    timerElement.textContent = timeLeft;

    timerInterval = setInterval(function() {

        timeLeft--;

        timerElement.textContent = timeLeft;

        if (timeLeft <= 0) {

            clearInterval(timerInterval);

            if (!answered) {

                const correctAnswer =
                    questions[currentQuestion].answer;

                answered = true;

                const optionButtons =
                    optionsContainer.querySelectorAll("button");

                optionButtons.forEach(button => {

                    button.disabled = true;

                    if (button.textContent === correctAnswer) {

                        button.classList.add("correct");

                    }

                });

                feedback.textContent =
                    `Time's up! Correct answer: ${correctAnswer}`;

                feedback.className =
                    "mt-5 font-semibold text-red-600";

                nextBtn.classList.remove("hidden");

                nextBtn.textContent =
                    currentQuestion === questions.length - 1
                        ? "See Results"
                        : "Next Question";

            }

        }

    }, 1000);

}


function nextQuestion() {

    clearInterval(timerInterval);

    currentQuestion++;

    if (currentQuestion < questions.length) {

        showQuestion();

    } else {

        showResults();

    }

}


function showResults() {

    clearInterval(timerInterval);

    quizScreen.classList.add("hidden");

    resultScreen.classList.remove("hidden");

    finalScore.textContent =
        `${score}/${questions.length}`;

    if (score === questions.length) {

        resultMessage.textContent = "Excellent! Perfect Score!";

    } else if (score >= 3) {

        resultMessage.textContent = "Good Job! Keep Learning!";

    } else {

        resultMessage.textContent = "Keep Practicing!";

    }


    const category = categorySelect.value;

    const bestScores = JSON.parse(
        localStorage.getItem("quizBestScores") || "{}"
    );

    const previousBest = bestScores[category] || 0;

    if (score > previousBest) {

        bestScores[category] = score;

        localStorage.setItem(
            "quizBestScores",
            JSON.stringify(bestScores)
        );

    }

    bestScoreElement.textContent =
        Math.max(score, previousBest);

}


startBtn.addEventListener("click", startQuiz);

nextBtn.addEventListener("click", nextQuestion);

restartBtn.addEventListener("click", function() {

    clearInterval(timerInterval);

    startScreen.classList.remove("hidden");

    resultScreen.classList.add("hidden");

    quizScreen.classList.add("hidden");

});
