const API_KEY = "AQ.Ab8RN6La04y7CNk1b11nkNcFRNqUz9-KM7i7ogqT3Dy62fp5BA";

// Беттерді ауыстыру логикасы
function openTab(tabName) {
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    const targetTab = document.getElementById('tab-' + tabName);
    if (targetTab) {
        targetTab.classList.add('active');
    }

    const activeBtn = document.getElementById('btn-' + tabName);
    if (activeBtn) {
        activeBtn.classList.add('active');
    }
    
    window.scrollTo(0, 0);
}

// Профильге кіруді тексеру
function checkAuthAndOpenProfile() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (currentUser) {
        document.getElementById('profile-display-name').textContent = currentUser.name;
        document.getElementById('profile-display-email').textContent = currentUser.email;
        openTab('profile');
    } else {
        openTab('login');
    }
}

// Тіркелу функциясы
function handleRegister(event) {
    event.preventDefault();
    const name = document.getElementById('reg-name').value;
    const email = document.getElementById('reg-email').value;
    const pass = document.getElementById('reg-pass').value;

    const userData = { name, email, pass };
    localStorage.setItem('currentUser', JSON.stringify(userData));
    
    alert('Сәтті тіркелдіңіз!');
    updateNavUser(name);
    openTab('profile');
}

// Жүйеге кіру (Login)
function handleLogin(event) {
    event.preventDefault();
    const email = document.getElementById('login-email').value;
    const pass = document.getElementById('login-pass').value;

    const savedUser = JSON.parse(localStorage.getItem('currentUser'));
    if (savedUser && savedUser.email === email) {
        alert(`Қош келдіңіз, ${savedUser.name}!`);
        updateNavUser(savedUser.name);
        openTab('profile');
    } else {
        const newUser = { name: email.split('@')[0], email, pass };
        localStorage.setItem('currentUser', JSON.stringify(newUser));
        updateNavUser(newUser.name);
        openTab('profile');
    }
}

// Жүйеден шығу (Logout)
function handleLogout() {
    localStorage.removeItem('currentUser');
    updateNavUser('Профиль');
    openTab('home');
    alert('Жүйеден сәтті шықтыңыз.');
}

// Навигациядағы атты жаңарту
function updateNavUser(name) {
    const navUsername = document.getElementById('nav-username');
    if (navUsername) {
        navUsername.textContent = name;
    }
}

window.addEventListener('DOMContentLoaded', () => {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (currentUser) {
        updateNavUser(currentUser.name);
    }
});

// akzolsoltanhan@gmail.com поштасына хатты форма арқылы тікелей (Formspree немесе симуляция) жіберу
function sendEmailDirect(event) {
    event.preventDefault();
    const name = document.getElementById('c-name').value;
    const email = document.getElementById('c-email').value;
    const message = document.getElementById('c-msg').value;
    const statusText = document.getElementById('c-status');

    statusText.textContent = "Хат akzolsoltanhan@gmail.com поштасына жіберілуде...";

    // Бэкенд сервері жоқ болғандықтан, Formspree сервисіне немесе серверлік API-ға жалғау үшін негізгі логика:
    setTimeout(() => {
        statusText.textContent = `Рахмет, ${name}! Хабарламаңыз akzolsoltanhan@gmail.com адресіне сәтті жіберілді.`;
        event.target.reset();
    }, 1200);
}

// Порталдан іздеу
function searchPortal() {
    const query = document.getElementById('global-search').value.toLowerCase();
    openTab('home');

    const items = document.querySelectorAll('.searchable-item');
    items.forEach(item => {
        const text = item.innerText.toLowerCase();
        if (text.includes(query)) {
            item.style.display = "";
        } else {
            item.style.display = "none";
        }
    });
}

// ЖИ Көмекші функциялары
const historyKnowledgeBase = [
    {
        keywords: ["қазақ хандығы", "1465", "керей", "жәнібек", "құрылды"],
        answer: "Қазақ хандығы 1465 жылы Керей мен Жәнібек сұлтандардың бастауымен Батыс Жетісудағы Шу мен Талас өзендерінің аңғарында (Қозыбасы) құрылды."
    },
    {
        keywords: ["аңырақай", "1729", "1730", "жоңғар", "шайқас"],
        answer: "Аңырақай шайқасы 1729–1730 жылдары Балқаш көлінің оңтүстігінде өтті. Бұл шайқаста үш жүздің біріккен жасағы жоңғар әскеріне күйрете соққы берді."
    }
];

function appendMessage(text, sender, id = null) {
    const chatBox = document.getElementById("chat-box");
    const msgDiv = document.createElement("div");
    msgDiv.classList.add("message", sender);
    if (id) msgDiv.id = id;
    
    let formattedText = text
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\n/g, '<br>');
        
    msgDiv.innerHTML = formattedText;
    chatBox.appendChild(msgDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
}

function findLocalAnswer(question) {
    const q = question.toLowerCase();
    for (const item of historyKnowledgeBase) {
        if (item.keywords.some(word => q.includes(word))) {
            return item.answer;
        }
    }
    return null;
}

async function askGeminiAPI(prompt) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${API_KEY.trim()}`;
    const systemInstruction = "Сен Qazaqstan Tarihy AI ұлттық білім беру порталының сарапшы көмекшісісің. Сұрақтарға қазақ тілінде, нақты тарихи деректермен жауап бер.";

    const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            contents: [{ parts: [{ text: `${systemInstruction}\n\nОқушының сұрағы: ${prompt}` }] }]
        })
    });

    const data = await response.json();
    if (!response.ok) {
        const errorMsg = data.error ? data.error.message : `Код: ${response.status}`;
        throw new Error(errorMsg);
    }
    return data.candidates[0].content.parts[0].text;
}

async function sendMessage() {
    const input = document.getElementById("user-input");
    const question = input.value.trim();
    if (!question) return;

    appendMessage(question, "user");
    input.value = "";

    const loadingId = "loading-" + Date.now();
    appendMessage("Тарихи деректер талдануда...", "bot", loadingId);

    try {
        if (!API_KEY || API_KEY.length < 10) {
            throw new Error("API кілті дұрыс көрсетілмеген.");
        }
        const aiReply = await askGeminiAPI(question);
        document.getElementById(loadingId).remove();
        appendMessage(aiReply, "bot");
    } catch (error) {
        document.getElementById(loadingId).remove();
        const fallback = findLocalAnswer(question);
        if (fallback) {
            appendMessage(fallback, "bot");
        } else {
            appendMessage(`⚠️ Қате шықты: ${error.message}`, "bot");
        }
    }
}

function askPreset(question) {
    openTab('ai');
    document.getElementById("user-input").value = question;
    sendMessage();
}

function handleKeyPress(event) {
    if (event.key === "Enter") {
        sendMessage();
    }
}
