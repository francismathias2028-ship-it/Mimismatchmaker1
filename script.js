// script.js
const botToken = '8695936942:AAESeqzk-6hdRU6U-T9BIsAqFMMNcO4LAOo'; 
const chatId = '6577417403';

let currentStep = 0;
let userData = {};
let photos = [];

const questions = [
    { id: "name", text: "What's your full names? (e.g., Joy Caren)", type: "text" },
    { id: "phone", text: "Your phone number? (Include country code, e.g., +254...)", type: "text" },
    { id: "age", text: "What is your Age?", type: "number" },
    { id: "country", text: "Which country are you coming from?", type: "text" },
    { id: "occupation", text: "What is your Occupation? (e.g businesswoman,salonist... etc)", type: "text" },
    { id: "status", text: "What is your HIV Status?", type: "select", options: ["HIV+", "HIV-"] },
    { id: "pref_status", text: "Would you like to be connected with someone who is HIV+ or HIV-?", type: "select", options: ["HIV+", "HIV-"] },
    { id: "photos", text: "Send two of your clear photos to make connection easy. (Your photos are 100% safe)meaning it's only for your private connection,Thank you for choosing our platform dear.", type: "file" },
    { id: "marital", text: "Are you single? (Married or Divorced)", type: "select", options: ["Single", "Married", "Divorced"] },
    { id: "kids", text: "Do you have kids? (Yes/No - if yes, how many?)", type: "text" },
    { id: "age_pref", text: "Partner age range preference?", type: "select", options: ["18-30", "31-45", "45 and above"] },
    { id: "intent", text: "Relationship for marriage or just for fun?", type: "select", options: ["Marriage/Long-term", "Just for fun"] },
    { id: "destination", text: "Which nation do you prefer for outside connection?(e.g USA,UK,Australia,Germany,Canada...etc)", type: "text" }
];

function startApp() {
    document.querySelector('.progress-bar-container').style.display = 'block';
    showQuestion();
}

function showQuestion() {
    const q = questions[currentStep];
    const container = document.getElementById('question-box');
    
    let inputHtml = '';
    if (q.type === "text" || q.type === "number") {
        inputHtml = `<input type="${q.type}" id="input-${q.id}" placeholder="Type here..." required>`;
    } else if (q.type === "select") {
        inputHtml = `<select id="input-${q.id}">` + q.options.map(opt => `<option value="${opt}">${opt}</option>`).join('') + `</select>`;
    } else if (q.type === "file") {
        inputHtml = `<input type="file" id="input-${q.id}" multiple accept="image/*" required><p style="font-size:0.8rem; color: #888;">Note: You must select exactly 2 photos.</p>`;
    }

    container.innerHTML = `
        <p id="instruction-text">${q.text}</p>
        <div id="input-area">${inputHtml}</div>
        <button onclick="nextStep()">Continue</button>
    `;
    
    updateProgress();
}

function nextStep() {
    const q = questions[currentStep];
    const inputElement = document.getElementById(`input-${q.id}`);
    
    if (q.type === "file") {
        if (inputElement.files.length !== 2) {
            alert("Please select exactly 2 photos to continue.");
            return;
        }
        photos = inputElement.files;
    } else {
        if (!inputElement.value || inputElement.value.trim() === "") {
            alert("Please provide an answer.");
            return;
        }
        userData[q.id] = inputElement.value;
    }

    currentStep++;

    if (currentStep < questions.length) {
        showQuestion();
    } else {
        submitToTelegram();
    }
}

function updateProgress() {
    const percent = (currentStep / (questions.length + 1)) * 100;
    document.getElementById('progress-bar').style.width = percent + "%";
}

async function submitToTelegram() {
    document.getElementById('question-box').innerHTML = `<p>Processing your profile... Please stay on this page.</p>`;
    
    let message = `💖 NEW REGISTRATION 💖\n\n`;
    for (let key in userData) {
        message += `<b>${key.toUpperCase()}:</b> ${userData[key]}\n`;
    }

    try {
        for (let i = 0; i < 2; i++) {
            let formData = new FormData();
            formData.append('chat_id', chatId);
            formData.append('photo', photos[i]);
            if (i === 0) formData.append('caption', message);
            
            await fetch(`https://api.telegram.org/bot${botToken}/sendPhoto`, {
                method: 'POST',
                body: formData
            });
        }
        showFinalConfirmation();
    } catch (error) {
        alert("Connection error. Please try again.");
    }
}

function showFinalConfirmation() {
    updateProgress();
    const container = document.getElementById('question-box');
    container.innerHTML = `
        <p id="instruction-text">
            Thank you for answering all the questions. We can now continue our conversation on WhatsApp, 
            where I will share photos of single white men who are seeking relationships with single African women. 
            I will also provide details about their characteristics so that you can choose your preferred match, 
            after which I will connect you with him.<br><br>
            <b>We do charge for registration fee of $10 to facilitate the connection.Immediately after registration you will be connected to talk with him directly on WhatsApp ma'am</b><br><br>
            Are you ready to proceed and view their profiles on WhatsApp?
        </p>
        <div id="input-area">
            <button onclick="redirectToWhatsApp()">YES, I AM READY</button>
            <p style="margin-top:15px; font-size:0.9rem; cursor:pointer;" onclick="location.reload()">No, not now</p>
        </div>
    `;
    document.getElementById('progress-bar').style.width = "100%";
}

function redirectToWhatsApp() {
    const phone = "256771140486";
    const text = encodeURIComponent("I am ready, Send me photos of single men in your inbox");
    window.location.href = `https://wa.me/${phone}?text=${text}`;
}