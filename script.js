let matchedVel = false;
const API_URL = '/api/timer'; // Will work automatically on Vercel

// Initialize on page load
window.onload = async function () {
  // ALWAYS sync with server first before doing anything
  await syncWithServer();
  
  // After syncing, check server state
  const flowCompleted = localStorage.getItem("flowCompleted");
  const timerStarted = localStorage.getItem("timerStarted");
  
  if (flowCompleted === "true" && timerStarted === "true") {
    // Flow already completed on server - skip directly to story page
    // This works across ALL browsers and devices
    checkIfShouldShowStory();
  } else {
    // First time visitor or after reset - show the normal flow
    restoreState();
  }
};

// Sync local data with server
async function syncWithServer() {
  try {
    const response = await fetch(API_URL);
    const serverData = await response.json();
    
    // If server explicitly has flowCompleted=false or timerStarted=false, clear local data
    if (serverData.flowCompleted === false || serverData.timerStarted === false) {
      localStorage.removeItem('timerStarted');
      localStorage.removeItem('timerStartTime');
      localStorage.removeItem('timerCompleted');
      localStorage.removeItem('flowCompleted');
      localStorage.removeItem('herName');
      localStorage.removeItem('senderName');
      localStorage.removeItem('matchedVel');
      localStorage.removeItem('accumulatedTime');
      localStorage.removeItem('pageArrivalTime');
      localStorage.removeItem('userReply');
      localStorage.removeItem('feelings');
      return; // Stop here, don't sync any data
    }
    
    // Update localStorage with server data if flow is completed
    if (serverData.timerStarted === true) {
      localStorage.setItem('timerStarted', 'true');
      localStorage.setItem('timerStartTime', serverData.timerStartTime);
      localStorage.setItem('timerCompleted', serverData.timerCompleted ? 'true' : 'false');
    }
    if (serverData.herName) localStorage.setItem('herName', serverData.herName);
    if (serverData.senderName) localStorage.setItem('senderName', serverData.senderName);
    if (serverData.matchedVel !== undefined) localStorage.setItem('matchedVel', String(serverData.matchedVel));
    if (serverData.feelings) localStorage.setItem('feelings', serverData.feelings);
    if (serverData.flowCompleted === true) localStorage.setItem('flowCompleted', 'true');
    if (serverData.userReply) localStorage.setItem('userReply', serverData.userReply);
  } catch (error) {
    console.error('Error syncing with server:', error);
    // Fallback to localStorage if server is unavailable
  }
}

// Update server data
async function updateServer(data) {
  try {
    await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
  } catch (error) {
    console.error('Error updating server:', error);
  }
}

function checkIfShouldShowStory() {
  const flowCompleted = localStorage.getItem("flowCompleted");
  const timerStarted = localStorage.getItem("timerStarted");
  const timerCompleted = localStorage.getItem("timerCompleted");

  if (flowCompleted === "true" && timerStarted === "true") {
    // Hide all other steps and show story page
    document.querySelectorAll(".step").forEach((s) => s.classList.remove("active"));
    showStep("step-story");
    
    // Update title for returning visitors
    const storyTitleEl = document.getElementById("storyTitle");
    if (storyTitleEl) {
      const herName = localStorage.getItem("herName");
      if (herName) {
        storyTitleEl.textContent = `Welcome${herName ? ', ' + herName : ''}`;
      } else {
        storyTitleEl.textContent = "Welcome back";
      }
    }

    if (timerCompleted === "true") {
      showStory();
    } else {
      startCountdown();
    }

    checkReply();
  }
}



function restoreState() {
  // Restore input values
  const savedName = localStorage.getItem("herName");
  const savedSender = localStorage.getItem("senderName");

  if (savedName) {
    document.getElementById("herName").value = savedName;
  }
  if (savedSender) {
    document.getElementById("senderName").value = savedSender;
  }
}

function showStep(id) {
  document
    .querySelectorAll(".step")
    .forEach((s) => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
}

function goBack(stepId) {
  showStep(stepId);
}

function nextFromName() {
  const name = document.getElementById("herName").value.trim();
  if (!name) return alert("Please enter your name");
  localStorage.setItem("herName", name);
  updateServer({ herName: name });
  showStep("step-sender");
}

function nextFromSender() {
  const sender = document.getElementById("senderName").value.trim();
  if (!sender) return alert("Please enter a name");

  localStorage.setItem("senderName", sender);
  
  // Check if sender name contains "vel" (case-insensitive)
  // Matches: vel, Vel, VEL, velu, Velu, velmurugan, Velmurugan, etc.
  const senderLower = sender.toLowerCase();
  matchedVel = senderLower.includes("vel");
  
  localStorage.setItem("matchedVel", matchedVel);
  
  updateServer({ 
    senderName: sender,
    matchedVel: matchedVel 
  });

  if (matchedVel) {
    showStep("step-feelings");
  } else {
    showStep("step-other");
  }
}

function answerFeelings(answer) {
  if (!answer) {
    // User answered "No" - save this to server
    updateServer({ 
      feelings: 'no',
      flowCompleted: false 
    });
    showStep("step-other");
    return;
  }

  const matched = localStorage.getItem("matchedVel") === "true";

  if (matched) {
    localStorage.setItem("flowCompleted", "true");

    // ðŸ”‘ START TIMER ONLY ON FIRST ARRIVAL
    if (!localStorage.getItem("timerStarted")) {
      const startTime = Date.now();
      localStorage.setItem("timerStarted", "true");
      localStorage.setItem("timerStartTime", startTime);
      localStorage.setItem("accumulatedTime", "0");
      
      // Sync timer start with server AND save "Yes" answer
      updateServer({
        feelings: 'yes',
        flowCompleted: true,
        timerStarted: true,
        timerStartTime: startTime,
        timerCompleted: false
      });
    }

    showStep("step-story");
    startCountdown();
  } else {
    showStep("step-other");
  }
}



function startCountdown() {
  const timerStarted = localStorage.getItem("timerStarted");
  const timerCompleted = localStorage.getItem("timerCompleted");

  if (!timerStarted || timerCompleted === "true") {
    updateCountdown(0);
    return;
  }

  // Duration (TEST: 2 minutes)
  const DURATION = 2 * 60; // change to 3 * 24 * 60 * 60 later

  if (window.countdownInterval) {
    clearInterval(window.countdownInterval);
  }

  window.countdownInterval = setInterval(() => {
    const startTime = parseInt(localStorage.getItem("timerStartTime"));
    const elapsed = Math.floor((Date.now() - startTime) / 1000);

    updateCountdown(elapsed, DURATION);
  }, 1000);
}


// Save accumulated time when user leaves the page
window.addEventListener("beforeunload", function () {
  const pageArrivalTime = localStorage.getItem("pageArrivalTime");
  if (pageArrivalTime) {
    const sessionTime = Math.floor(
      (Date.now() - parseInt(pageArrivalTime)) / 1000,
    );
    const previousTime = parseInt(localStorage.getItem("accumulatedTime")) || 0;
    localStorage.setItem("accumulatedTime", previousTime + sessionTime);
  }
});

function updateCountdown(elapsed, duration) {
  const remaining = duration - elapsed;
  const countdownDiv = document.getElementById("countdown");

  if (remaining <= 0) {
    localStorage.setItem("timerCompleted", "true");
    
    // Sync timer completion with server
    updateServer({ timerCompleted: true });

    countdownDiv.innerHTML =
      '<p class="timer-complete">✨ The wait is over ✨</p>';

    showStory();
    clearInterval(window.countdownInterval);
    return;
  }

  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;

  countdownDiv.innerHTML = `
    <div class="countdown-timer">
      <p>Time until the story is revealed:</p>
      <div class="timer-display">
        <div class="time-unit">
          <span class="time-value">${minutes}</span>
          <span class="time-label">min</span>
        </div>
        <div class="time-unit">
          <span class="time-value">${seconds}</span>
          <span class="time-label">sec</span>
        </div>
      </div>
    </div>
  `;
}


function showStory() {
  const storyDiv = document.getElementById("storyText");
  const replySection = document.getElementById("replySection");

  // Get story content from admin panel
  const adminStory = localStorage.getItem("adminStoryContent");
  let storyHTML = "";

  if (adminStory) {
    try {
      const storyData = JSON.parse(adminStory);
      const userName = localStorage.getItem("herName") || "friend";

      // Replace {name} placeholder with actual name
      const processedContent = storyData.content.replace(/{name}/gi, userName);

      storyHTML = `
        <div class="story-content">
          ${storyData.title ? `<h3>${storyData.title}</h3>` : ""}
          ${processedContent
            .split("\n")
            .map((p) => (p.trim() ? `<p>${p}</p>` : ""))
            .join("")}
        </div>
      `;
    } catch (e) {
      storyHTML = `
        <div class="story-content">
          <p>Dear ${localStorage.getItem("herName") || "friend"},</p>
          <p>Thank you for your patience and honesty. Here is what I wanted to tell you...</p>
          <p><em>[Story content not yet uploaded. Please ask the admin to upload the story through the admin panel.]</em></p>
        </div>
      `;
    }
  } else {
    storyHTML = `
      <div class="story-content">
        <p>Dear ${localStorage.getItem("herName") || "friend"},</p>
        <p>Thank you for your patience and honesty. Here is what I wanted to tell you...</p>
        <p><em>[Story content not yet uploaded. Please ask the admin to upload the story through the admin panel.]</em></p>
      </div>
    `;
  }

  storyDiv.innerHTML = storyHTML;
  replySection.style.display = "block";
  checkReply();
}

function saveReply() {
  const replyText = document.getElementById("replyText").value.trim();
  if (!replyText) return alert("Please write something before sending");

  const replyData = {
    text: replyText,
    timestamp: Date.now(),
    name: localStorage.getItem("herName"),
  };

  const replyJSON = JSON.stringify(replyData);
  localStorage.setItem("userReply", replyJSON);
  
  // Sync reply with server
  updateServer({ userReply: replyJSON });
  
  displaySavedReply(replyData);
}

function displaySavedReply(replyData) {
  const savedReplyDiv = document.getElementById("savedReply");
  const replyContent = document.getElementById("replyContent");

  replyContent.textContent = replyData.text;
  savedReplyDiv.style.display = "block";
  document.getElementById("replyText").style.display = "none";
  document.querySelector("#replySection button").style.display = "none";
}

function checkReply() {
  const savedReply = localStorage.getItem("userReply");
  if (savedReply) {
    const replyData = JSON.parse(savedReply);
    const age = Date.now() - replyData.timestamp;
    const thirtyMinutes = 30 * 60 * 1000;

    if (age < thirtyMinutes) {
      displaySavedReply(replyData);
    } else {
      // Reply expired, clear it
      localStorage.removeItem("userReply");
    }
  }
}

// Optional: Function to manually clear all data (for testing)
function resetAll() {
  localStorage.clear();
  location.reload();
}