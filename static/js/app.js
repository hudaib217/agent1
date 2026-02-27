// ─── ElevenLabs client import via CDN ───
import { Conversation } from "https://cdn.jsdelivr.net/npm/@11labs/client@latest/+esm";

// ─── State ───
let conversation = null;
let callTimer = null;
let callSeconds = 0;
let isMuted = false;

// DOM refs
const btnCall     = document.getElementById("btn-call");
const btnMute     = document.getElementById("btn-mute");
const iconCall    = document.getElementById("icon-call");
const iconHangup  = document.getElementById("icon-hangup");
const iconSpinner = document.getElementById("icon-spinner");
const ringOuter   = document.getElementById("ring-outer");
const ringInner   = document.getElementById("ring-inner");
const voiceBars   = document.getElementById("voice-bars");
const voiceLabel  = document.getElementById("voice-label");
const voiceStatus = document.getElementById("voice-status-text");
const voiceCtrl   = document.getElementById("voice-controls");
const transcript  = document.getElementById("transcript");
const txEmpty     = document.getElementById("transcript-empty");

const AGENT_ID = window.__AGENT_ID__ || "";

// ─── Navigation ───
document.querySelectorAll("[data-view]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const view = btn.dataset.view;

    // Update nav buttons
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
    const navBtn = document.querySelector(`.nav-btn[data-view="${view}"]`);
    if (navBtn) navBtn.classList.add("active");

    // Show view
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    const targetView = document.getElementById(`view-${view}`);
    if (targetView) targetView.classList.add("active");
  });
});

// ─── Voice Agent ───
function setUIState(state) {
  // state: "idle" | "connecting" | "connected"
  iconCall.style.display    = state === "idle" ? "block" : "none";
  iconHangup.style.display  = state === "connected" ? "block" : "none";
  iconSpinner.style.display = state === "connecting" ? "block" : "none";

  btnCall.classList.remove("connected", "connecting");
  if (state === "connected") btnCall.classList.add("connected");
  if (state === "connecting") btnCall.classList.add("connecting");

  ringOuter.classList.toggle("active", state === "connected");
  ringInner.classList.toggle("active", state === "connected");
  voiceBars.classList.toggle("visible", state === "connected");
  voiceCtrl.style.display = state === "connected" ? "flex" : "none";
}

function setSpeaking(speaking) {
  ringOuter.classList.toggle("speaking", speaking);
  ringInner.classList.toggle("speaking", speaking);
  voiceBars.classList.toggle("speaking", speaking);
  voiceLabel.textContent = speaking ? "Agent is speaking..." : "Listening...";
}

function formatDuration(s) {
  const m = String(Math.floor(s / 60)).padStart(2, "0");
  const sec = String(s % 60).padStart(2, "0");
  return `${m}:${sec}`;
}

function appendMessage(role, text) {
  txEmpty.style.display = "none";
  const div = document.createElement("div");
  div.className = `msg ${role}`;
  div.textContent = text;
  transcript.appendChild(div);
  transcript.scrollTop = transcript.scrollHeight;
}

async function startCall() {
  if (!AGENT_ID) {
    alert("Agent ID is not configured. Set ELEVENLABS_AGENT_ID in your .env file.");
    return;
  }

  try {
    await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch {
    alert("Microphone access is required for voice calls.");
    return;
  }

  setUIState("connecting");
  voiceLabel.textContent = "Connecting...";
  voiceStatus.textContent = "Connecting to agent...";

  // Clear previous transcript
  transcript.querySelectorAll(".msg").forEach((m) => m.remove());
  txEmpty.style.display = "flex";
  callSeconds = 0;

  try {
    // Try signed URL first
    let sessionOpts = { agentId: AGENT_ID };
    try {
      const res = await fetch("/api/signed-url");
      if (res.ok) {
        const data = await res.json();
        if (data.signed_url) {
          sessionOpts = { signedUrl: data.signed_url };
        }
      }
    } catch {
      // Fall through to agentId
    }

    conversation = await Conversation.startSession({
      ...sessionOpts,
      onConnect: () => {
        setUIState("connected");
        voiceLabel.textContent = "Listening...";
        callTimer = setInterval(() => {
          callSeconds++;
          voiceStatus.textContent = `In call — ${formatDuration(callSeconds)}`;
        }, 1000);
      },
      onDisconnect: () => {
        setUIState("idle");
        voiceLabel.textContent = "Start a conversation";
        voiceStatus.textContent = "Click the button below to start a test call";
        if (callTimer) { clearInterval(callTimer); callTimer = null; }
        conversation = null;
      },
      onMessage: (message) => {
        const role = message.source === "ai" ? "agent" : "user";
        appendMessage(role, message.message);
      },
      onModeChange: (mode) => {
        setSpeaking(mode.mode === "speaking");
      },
      onError: (error) => {
        console.error("Conversation error:", error);
      },
    });
  } catch (err) {
    console.error("Failed to start call:", err);
    setUIState("idle");
    voiceLabel.textContent = "Start a conversation";
    voiceStatus.textContent = "Failed to connect — check console for details";
  }
}

async function endCall() {
  if (conversation) {
    await conversation.endSession();
  }
}

btnCall.addEventListener("click", () => {
  if (conversation) {
    endCall();
  } else {
    startCall();
  }
});

// Mute toggle
btnMute.addEventListener("click", () => {
  if (!conversation) return;
  isMuted = !isMuted;
  conversation.setVolume({ volume: isMuted ? 0 : 1 });
  btnMute.classList.toggle("muted", isMuted);
  btnMute.title = isMuted ? "Unmute agent" : "Mute agent";
});

// ─── Mock Data for Call History + Activity ───
const mockCalls = [
  { caller: "+1 (555) 234-8901", duration: "5m 12s", status: "completed", sentiment: "positive", summary: "Product return inquiry — resolved with refund initiated", time: "2 min ago" },
  { caller: "+1 (555) 876-5432", duration: "3m 47s", status: "completed", sentiment: "neutral",  summary: "Order status check — provided tracking information", time: "18 min ago" },
  { caller: "+1 (555) 111-2233", duration: "—",      status: "missed",    sentiment: "neutral",  summary: "Missed call — no voicemail left", time: "32 min ago" },
  { caller: "+1 (555) 654-0987", duration: "8m 03s", status: "completed", sentiment: "negative", summary: "Billing dispute — escalated to human agent", time: "1 hr ago" },
  { caller: "+1 (555) 999-1234", duration: "2m 56s", status: "completed", sentiment: "positive", summary: "Subscription upgrade request — processed successfully", time: "1 hr ago" },
  { caller: "+1 (555) 321-6789", duration: "6m 18s", status: "completed", sentiment: "positive", summary: "Technical support — guided through password reset", time: "2 hr ago" },
  { caller: "+1 (555) 444-5678", duration: "—",      status: "missed",    sentiment: "neutral",  summary: "Missed call — voicemail requesting callback", time: "3 hr ago" },
  { caller: "+1 (555) 789-0123", duration: "4m 41s", status: "completed", sentiment: "neutral",  summary: "General inquiry about business hours and locations", time: "4 hr ago" },
];

// Render call history table
function renderCallTable(filter = "") {
  const tbody = document.getElementById("calls-tbody");
  const empty = document.getElementById("table-empty");
  const q = filter.toLowerCase();

  const filtered = mockCalls.filter(
    (c) => c.caller.includes(q) || c.summary.toLowerCase().includes(q)
  );

  tbody.innerHTML = "";

  if (filtered.length === 0) {
    empty.style.display = "flex";
    return;
  }
  empty.style.display = "none";

  filtered.forEach((call) => {
    const statusLabel = call.status === "completed" ? "Completed" : call.status === "missed" ? "Missed" : "In Progress";
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="caller">${call.caller}</td>
      <td><span class="badge ${call.status}"><span class="badge-dot"></span>${statusLabel}</span></td>
      <td>${call.duration}</td>
      <td><span class="badge ${call.sentiment}">${call.sentiment}</span></td>
      <td class="summary">${call.summary}</td>
      <td>${call.time}</td>
    `;
    tbody.appendChild(tr);
  });
}

// Render recent activity
function renderActivity() {
  const list = document.getElementById("activity-list");
  const recent = mockCalls.slice(0, 5);

  recent.forEach((call) => {
    const iconSvg =
      call.status === "completed"
        ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15.05 5A5 5 0 0 1 19 8.95M15.05 1A9 9 0 0 1 23 8.94m-1 7.98v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`
        : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="1" y1="1" x2="23" y2="23"/><path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.87"/><path d="M5 4.87C3.51 6.11 2.37 7.78 1.73 9.67"/><path d="M10.68 13.31a16 16 0 0 0 3.41 2.6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.11 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91"/></svg>`;

    const div = document.createElement("div");
    div.className = "activity-item";
    div.innerHTML = `
      <div class="activity-icon ${call.status}">${iconSvg}</div>
      <div class="activity-info">
        <div class="activity-top">
          <span class="activity-caller">${call.caller}</span>
          <span class="activity-time">${call.time}</span>
        </div>
        <p class="activity-summary">${call.summary}</p>
      </div>
    `;
    list.appendChild(div);
  });
}

// ─── Search ───
const searchInput = document.getElementById("search-input");
if (searchInput) {
  searchInput.addEventListener("input", (e) => {
    renderCallTable(e.target.value);
  });
}

// ─── Init ───
renderCallTable();
renderActivity();
