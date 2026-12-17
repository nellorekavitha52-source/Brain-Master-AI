const questions = {
quiz: [
{
question: "Which language is used for web page structure?",
options: ["Python", "HTML", "Java", "C++"],
answer: 1
},
{
question: "What does CPU stand for?",
options: [
"Central Processing Unit",
"Computer Personal Unit",
"Central Program Utility",
"Control Processing User"
],
answer: 0
},
{
question: "Which company developed Python?",
options: ["Microsoft", "Google", "Python Software Foundation", "Meta"],
answer: 2
}
],

mock: [
    {
        question: "Which data structure uses FIFO?",
        options: ["Stack", "Queue", "Tree", "Graph"],
        answer: 1
    },
    {
        question: "Which is a database language?",
        options: ["HTML", "CSS", "SQL", "XML"],
        answer: 2
    },
    {
        question: "What is the full form of RAM?",
        options: [
            "Random Access Memory",
            "Read Access Memory",
            "Run Active Memory",
            "Random Application Module"
        ],
        answer: 0
    },
    {
        question: "Which language is mainly used for AI?",
        options: ["Python", "HTML", "CSS", "SQL"],
        answer: 0
    },
    {
        question: "Which is an operating system?",
        options: ["Google", "Windows", "Python", "Oracle"],
        answer: 1
    }
],

aptitude: [
    {
        question: "What is 25 + 35?",
        options: ["50", "60", "70", "80"],
        answer: 1
    },
    {
        question: "What is 12 × 5?",
        options: ["50", "55", "60", "65"],
        answer: 2
    },
    {
        question: "What is 100 divided by 4?",
        options: ["20", "25", "30", "40"],
        answer: 1
    }
],

gk: [
    {
        question: "What is the capital of India?",
        options: ["Mumbai", "New Delhi", "Chennai", "Hyderabad"],
        answer: 1
    },
    {
        question: "Which is the national animal of India?",
        options: ["Lion", "Elephant", "Tiger", "Deer"],
        answer: 2
    },
    {
        question: "Which planet is known as the Red Planet?",
        options: ["Earth", "Mars", "Venus", "Jupiter"],
        answer: 1
    }
],

computer: [
    {
        question: "Which is a programming language?",
        options: ["Python", "HTML", "CSS", "All of these"],
        answer: 3
    },
    {
        question: "What does DBMS stand for?",
        options: [
            "Database Management System",
            "Data Basic Management Software",
            "Digital Base Management System",
            "Database Memory Software"
        ],
        answer: 0
    },
    {
        question: "Which is used to style web pages?",
        options: ["Python", "CSS", "SQL", "Java"],
        answer: 1
    }
]

};

let currentQuestions = [];
let currentIndex = 0;
let score = 0;
let timer = null;
let timeLeft = 60;
let currentCategory = "";

function showSection(sectionId) {
document.querySelectorAll(".page").forEach(page => {
page.classList.remove("active");
});

const selected = document.getElementById(sectionId);

if (selected) {
    selected.classList.add("active");
}

if (sectionId === "quiz") {
    startQuiz("quiz");
}

}

function startQuiz(category) {
currentCategory = category;
currentQuestions = [...(questions[category] || [])];

if (currentQuestions.length === 0) {
    alert("Questions are not available.");
    return;
}

currentIndex = 0;
score = 0;
timeLeft = category === "mock" ? 180 : 60;

document.querySelectorAll(".page").forEach(page => {
    page.classList.remove("active");
});

document.getElementById("quiz").classList.add("active");

clearInterval(timer);

displayQuestion();

timer = setInterval(() => {
    timeLeft--;

    const timerElement = document.getElementById("timer");

    if (timerElement) {
        timerElement.textContent = "Time Left: " + timeLeft + " seconds";
    }

    if (timeLeft <= 0) {
        finishQuiz();
    }
}, 1000);

}

function displayQuestion() {
const area = document.getElementById("quiz-area");
const q = currentQuestions[currentIndex];

area.innerHTML = `
    <h3>Question ${currentIndex + 1} of ${currentQuestions.length}</h3>
    <p id="timer">Time Left: ${timeLeft} seconds</p>
    <h2>${q.question}</h2>

    <div class="options">
        ${q.options.map((option, index) => `
            <button class="option-btn"
                onclick="checkAnswer(${index})">
                ${option}
            </button>
        `).join("")}
    </div>
`;

}

function checkAnswer(selected) {
const buttons = document.querySelectorAll(".option-btn");

buttons.forEach(button => {
    button.disabled = true;
});

if (selected === currentQuestions[currentIndex].answer) {
    score++;
}

setTimeout(() => {
    currentIndex++;

    if (currentIndex < currentQuestions.length) {
        displayQuestion();
    } else {
        finishQuiz();
    }
}, 500);

}

async function finishQuiz() {
clearInterval(timer);

const area = document.getElementById("quiz-area");
const total = currentQuestions.length;
const percentage = Math.round((score / total) * 100);

area.innerHTML = `
    <h2>🎉 Test Completed!</h2>
    <h3>Your Score: ${score} / ${total}</h3>
    <h3>Percentage: ${percentage}%</h3>
    <p>Category: ${currentCategory}</p>
    <button onclick="startQuiz('${currentCategory}')">Try Again</button>
    <button onclick="showSection('dashboard')">Dashboard</button>
`;

try {
    const response = await fetch("/api/save-result", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            username: "Student",
            category: currentCategory,
            score: score,
            total: total
        })
    });

    if (!response.ok) {
        throw new Error("Could not save result");
    }

} catch (error) {
    console.error(error);
    area.innerHTML += "<p>Note: Result could not be saved.</p>";
}

}

async function loadResults() {
const area = document.getElementById("results-area");

area.innerHTML = "Loading results...";

try {
    const response = await fetch("/api/results");

    if (!response.ok) {
        throw new Error("Failed to load results");
    }

    const results = await response.json();

    if (results.length === 0) {
        area.innerHTML = "<p>No results available yet.</p>";
        return;
    }

    area.innerHTML = results.map(result => `
        <div class="card">
            <h3>${result[1]}</h3>
            <p>Student: ${result[0]}</p>
            <p>Score: ${result[2]} / ${result[3]}</p>
            <p>Date: ${result[4]}</p>
        </div>
    `).join("");

} catch (error) {
    area.innerHTML = "<p>Unable to load results.</p>";
}

}

function askAI() {
const input = document.getElementById("ai-question");
const answer = document.getElementById("ai-answer");

const question = input.value.trim().toLowerCase();

if (!question) {
    answer.textContent = "Please enter a question.";
    return;
}

const responses = [
    {
        keywords: ["python"],
        text: "Python is a high-level programming language used in AI, data science and web development."
    },
    {
        keywords: ["html"],
        text: "HTML stands for HyperText Markup Language. It is used to structure web pages."
    },
    {
        keywords: ["sql", "database"],
        text: "SQL is used to store, manage and retrieve data from relational databases."
    },
    {
        keywords: ["ai", "artificial intelligence"],
        text: "Artificial Intelligence enables computers to perform tasks that normally require human intelligence."
    },
    {
        keywords: ["machine learning", "ml"],
        text: "Machine Learning is a branch of AI that enables systems to learn patterns from data."
    },
    {
        keywords: ["java"],
        text: "Java is an object-oriented programming language used to build many types of applications."
    }
];

const result = responses.find(item =>
    item.keywords.some(keyword => question.includes(keyword))
);

answer.innerHTML = result
    ? `<p>${result.text}</p>`
    : "<p>Try asking about Python, HTML, SQL, AI, Machine Learning or Java.</p>";

}
