// Simple password protection (change this to your preferred password)
const ADMIN_PASSWORD = "vel2025"; // Change this!
const API_URL = '/api/timer';

// Check if already logged in
window.onload = async function() {
  if (localStorage.getItem("adminLoggedIn") === "true") {
    showDashboard();
    await refreshResponses();
    loadCurrentStory();
  }
};

function login() {
  const password = document.getElementById("adminPassword").value;
  const errorMsg = document.getElementById("loginError");
  
  if (password === ADMIN_PASSWORD) {
    localStorage.setItem("adminLoggedIn", "true");
    errorMsg.textContent = "";
    showDashboard();
    refreshResponses();
    loadCurrentStory();
  } else {
    errorMsg.textContent = "❌ Incorrect password";
  }
}

function logout() {
  localStorage.removeItem("adminLoggedIn");
  document.getElementById("login-section").classList.remove("hidden");
  document.getElementById("dashboard").classList.add("hidden");
  document.getElementById("adminPassword").value = "";
}

function showDashboard() {
  document.getElementById("login-section").classList.add("hidden");
  document.getElementById("dashboard").classList.remove("hidden");
}

// Refresh and display user responses
async function refreshResponses() {
  // Sync with server first
  try {
    const response = await fetch(API_URL);
    const serverData = await response.json();
    
    // Update localStorage with server data
    if (serverData.herName) localStorage.setItem('herName', serverData.herName);
    if (serverData.senderName) localStorage.setItem('senderName', serverData.senderName);
    if (serverData.matchedVel !== undefined) localStorage.setItem('matchedVel', serverData.matchedVel);
    if (serverData.feelings) localStorage.setItem('feelings', serverData.feelings);
    if (serverData.userReply) localStorage.setItem('userReply', serverData.userReply);
  } catch (error) {
    console.error('Error syncing with server:', error);
  }
  
  // Get user data
  const userName = localStorage.getItem("herName") || "-";
  const senderGuess = localStorage.getItem("senderName") || "-";
  const matchedVel = localStorage.getItem("matchedVel") === "true" ? "✅ Yes" : "❌ No";
  const feelings = localStorage.getItem("feelings") || "-";
  const feelingsDisplay = feelings === "yes" ? "✅ Yes" : feelings === "no" ? "❌ No" : "-";
  const accumulatedTime = parseInt(localStorage.getItem("accumulatedTime")) || 0;
  
  // Format time spent
  const days = Math.floor(accumulatedTime / (60 * 60 * 24));
  const hours = Math.floor((accumulatedTime % (60 * 60 * 24)) / (60 * 60));
  const minutes = Math.floor((accumulatedTime % (60 * 60)) / 60);
  const seconds = accumulatedTime % 60;
  const timeSpent = `${days}d ${hours}h ${minutes}m ${seconds}s`;
  
  // Get reply
  const replyData = localStorage.getItem("userReply");
  let replyText = "No reply yet";
  let replyTime = "";
  
  if (replyData) {
    try {
      const parsed = JSON.parse(replyData);
      replyText = parsed.text;
      const date = new Date(parsed.timestamp);
      replyTime = `Received: ${date.toLocaleString()}`;
    } catch (e) {
      replyText = "Error reading reply";
    }
  }
  
  // Update UI
  document.getElementById("userName").textContent = userName;
  document.getElementById("senderGuess").textContent = senderGuess;
  document.getElementById("matchedVel").textContent = matchedVel;
  document.getElementById("feelings").textContent = feelingsDisplay;
  document.getElementById("timeSpent").textContent = timeSpent;
  document.getElementById("userReply").textContent = replyText;
  document.getElementById("replyTimestamp").textContent = replyTime;
}

// Save story content
function saveStory() {
  const title = document.getElementById("storyTitle").value.trim();
  const content = document.getElementById("storyContent").value.trim();
  
  if (!content) {
    showStatus("❌ Please enter story content", "error");
    return;
  }
  
  const storyData = {
    title: title,
    content: content,
    lastUpdated: Date.now()
  };
  
  localStorage.setItem("adminStoryContent", JSON.stringify(storyData));
  showStatus("✅ Story saved successfully!", "success");
}

// Load current story
function loadCurrentStory() {
  const storyData = localStorage.getItem("adminStoryContent");
  
  if (storyData) {
    try {
      const parsed = JSON.parse(storyData);
      document.getElementById("storyTitle").value = parsed.title || "";
      document.getElementById("storyContent").value = parsed.content || "";
      
      const date = new Date(parsed.lastUpdated);
      showStatus(`📄 Story loaded (Last updated: ${date.toLocaleString()})`, "info");
    } catch (e) {
      showStatus("⚠️ No saved story found", "info");
    }
  } else {
    showStatus("⚠️ No saved story found", "info");
  }
}

// Preview story
function previewStory() {
  const title = document.getElementById("storyTitle").value.trim();
  const content = document.getElementById("storyContent").value.trim();
  const userName = localStorage.getItem("herName") || "[Name]";
  
  if (!content) {
    showStatus("❌ No content to preview", "error");
    return;
  }
  
  // Replace {name} placeholder with actual name
  const processedContent = content.replace(/{name}/gi, userName);
  
  const previewHTML = `
    ${title ? `<h3>${title}</h3>` : ''}
    <div class="story-content-preview">
      ${processedContent.split('\n').map(p => `<p>${p}</p>`).join('')}
    </div>
  `;
  
  document.getElementById("previewContent").innerHTML = previewHTML;
  document.getElementById("previewCard").classList.remove("hidden");
}

function closePreview() {
  document.getElementById("previewCard").classList.add("hidden");
}

// Show status message
function showStatus(message, type) {
  const statusDiv = document.getElementById("saveStatus");
  statusDiv.textContent = message;
  statusDiv.className = `status-msg ${type}`;
  
  setTimeout(() => {
    statusDiv.textContent = "";
    statusDiv.className = "status-msg";
  }, 5000);
}

// Danger zone functions
async function resetUserData() {
  if (!confirm("⚠️ Are you sure you want to reset all user data? This cannot be undone!")) {
    return;
  }
  
  if (confirm("Really sure? This will delete name, responses, timer progress, and reply!")) {
    // Clear local storage
    localStorage.removeItem("herName");
    localStorage.removeItem("senderName");
    localStorage.removeItem("matchedVel");
    localStorage.removeItem("feelings");
    localStorage.removeItem("accumulatedTime");
    localStorage.removeItem("pageArrivalTime");
    localStorage.removeItem("userReply");
    localStorage.removeItem("timerStarted");
    localStorage.removeItem("timerStartTime");
    localStorage.removeItem("timerCompleted");
    localStorage.removeItem("flowCompleted");
    
    // Also reset on server with explicit false values
    try {
      await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          timerStarted: false,
          timerStartTime: null,
          timerCompleted: false,
          herName: null,
          senderName: null,
          matchedVel: false,
          feelings: null,
          flowCompleted: false,
          userReply: null
        })
      });
    } catch (error) {
      console.error('Error resetting server data:', error);
    }
    
    alert("✅ User data has been reset");
    refreshResponses();
  }
}

async function completeTimer() {
  if (!confirm("⚠️ This will immediately complete the timer and show the story. Continue?")) {
    return;
  }
  
  // Set accumulated time to 3 days worth of seconds
  const threeDays = 3 * 24 * 60 * 60;
  localStorage.setItem("accumulatedTime", threeDays);
  
  // Update server
  try {
    await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ timerCompleted: true })
    });
  } catch (error) {
    console.error('Error updating server:', error);
  }
  
  alert("✅ Timer completed! The story will now be visible.");
  refreshResponses();
}

async function exportData() {
  // Sync from server first
  let serverData = {};
  try {
    const response = await fetch(API_URL);
    serverData = await response.json();
  } catch (error) {
    console.error('Error fetching server data:', error);
  }
  
  const data = {
    userName: localStorage.getItem("herName") || serverData.herName,
    senderGuess: localStorage.getItem("senderName") || serverData.senderName,
    matchedVel: localStorage.getItem("matchedVel") || serverData.matchedVel,
    accumulatedTime: localStorage.getItem("accumulatedTime"),
    userReply: localStorage.getItem("userReply") || serverData.userReply,
    storyContent: localStorage.getItem("adminStoryContent"),
    serverData: serverData,
    exportDate: new Date().toISOString()
  };
  
  const dataStr = JSON.stringify(data, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = `admin-data-export-${Date.now()}.json`;
  a.click();
  
  URL.revokeObjectURL(url);
  showStatus("✅ Data exported successfully!", "success");
}

// Auto-refresh every 10 seconds when on dashboard
setInterval(() => {
  if (!document.getElementById("dashboard").classList.contains("hidden")) {
    refreshResponses();
  }
}, 10000);