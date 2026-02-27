# VoiceDesk AI — ElevenLabs Customer Support Voice Agent

A professional customer support voice agent powered by [ElevenLabs Conversational AI](https://elevenlabs.io/conversational-ai). Accept and handle customer voice calls using an AI agent, with a polished dashboard for monitoring and testing conversations.

**Stack:** Python (FastAPI) + Vanilla JS + ElevenLabs Conversational AI

---

## Features

- **Real-time voice conversations** — Talk to your AI agent directly from the browser
- **Live transcript** — See the conversation as it happens in real time
- **Call history dashboard** — View all past calls with status, sentiment, and summaries
- **Professional dark UI** — Clean, modern dashboard with animated voice visualizations
- **Phone number support** — Accept real phone calls via ElevenLabs or Twilio integration
- **Knowledge base** — Train your agent on your business-specific documents

---

## Prerequisites

- **Python 3.9+** installed ([download](https://www.python.org/downloads/))
- An **ElevenLabs account** ([sign up free](https://elevenlabs.io/))
- ElevenLabs **Creator plan or higher** (required for Conversational AI)

---

## Setup Guide

### Step 1: Get Your ElevenLabs API Key

1. Go to [elevenlabs.io](https://elevenlabs.io/) and sign in
2. Click on your **profile icon** (bottom-left) → **Profile + API key**
3. Copy your **API key**

### Step 2: Create a Conversational AI Agent

1. Navigate to [ElevenLabs Conversational AI](https://elevenlabs.io/app/conversational-ai)
2. Click **Create an AI Agent**
3. Choose **Blank template** or pick a starter template
4. Configure your agent:

   **Agent tab:**

   | Setting        | Recommended Value                                                        |
   | -------------- | ------------------------------------------------------------------------ |
   | Agent Name     | `Customer Support Agent`                                                 |
   | First Message  | `Hello! Thank you for calling. How can I help you today?`                |
   | System Prompt  | See below                                                                |

   **Recommended System Prompt:**

   ```
   You are a friendly and professional customer support agent for [YOUR COMPANY].

   Your responsibilities:
   - Answer questions about products, orders, and services
   - Help with returns, refunds, and exchanges
   - Assist with account and billing inquiries
   - Provide technical support and troubleshooting

   Guidelines:
   - Be concise but thorough in your responses
   - Always confirm you understand the customer's issue before providing solutions
   - If you cannot resolve an issue, offer to escalate to a human agent
   - Never make up information — if unsure, say so honestly
   - Be empathetic and patient with frustrated customers
   ```

   **Voice tab:**
   - Choose a voice that fits your brand (e.g., *Rachel* for professional, *Josh* for friendly)
   - Adjust **Stability** (~0.5) and **Similarity** (~0.75) to taste

5. Click **Save** and copy the **Agent ID** from the URL or agent settings

### Step 3: Set Up the Knowledge Base

The knowledge base gives your agent context about your specific business:

1. In the agent settings, go to the **Knowledge Base** tab
2. Upload documents your agent should know about:
   - **FAQ documents** (`.txt`, `.pdf`, `.docx`)
   - **Product catalogs**
   - **Return/refund policies**
   - **Troubleshooting guides**
3. Alternatively, provide a **website URL** to scrape:
   - Enter your help center or docs URL
   - ElevenLabs will index the content automatically
4. Click **Save** — the knowledge base will be processed and made available to the agent

### Step 4: Configure a Phone Number (for real calls)

ElevenLabs supports inbound phone calls through two methods:

#### Option A: ElevenLabs Phone Number (Simplest)

1. In the agent settings, go to the **Phone Number** tab
2. Click **Buy a Phone Number**
3. Select your country and area code
4. Purchase and assign the number to your agent
5. That's it — the number is now live and routes calls to your AI agent

#### Option B: Twilio Integration (More control)

1. **Create a Twilio account** at [twilio.com](https://www.twilio.com/)
2. Buy a phone number in the Twilio console
3. In your ElevenLabs agent settings → **Phone Number** tab:
   - Select **Twilio** as the provider
   - Enter your Twilio **Account SID** and **Auth Token**
   - Enter the Twilio phone number
4. Save — ElevenLabs will configure the Twilio webhook automatically

> **Note:** Phone number features require a paid ElevenLabs plan. Browser-based conversations work on all plans.

### Step 5: Install and Run the Application

1. **Create a virtual environment (recommended):**

   ```bash
   cd agent
   python -m venv venv

   # Windows
   venv\Scripts\activate

   # macOS / Linux
   source venv/bin/activate
   ```

2. **Install dependencies:**

   ```bash
   pip install -r requirements.txt
   ```

3. **Configure environment variables:**

   ```bash
   cp .env.example .env
   ```

   Edit `.env` and fill in your values:

   ```env
   ELEVENLABS_API_KEY=your_api_key_here
   ELEVENLABS_AGENT_ID=your_agent_id_here
   ```

4. **Start the server:**

   ```bash
   python app.py
   ```

5. **Open the app:**

   Visit [http://localhost:8000](http://localhost:8000) in your browser

---

## Using the Application

### Dashboard

The main dashboard shows:
- **Stats overview** — Total calls, active calls, average duration, and satisfaction score
- **Voice Agent Console** — Click the phone button to start a browser-based test call with your AI agent. Grant microphone permission when prompted. You'll see a live transcript of the conversation.
- **Recent Activity** — Quick view of the latest calls

### Call History

Browse all past conversations with search. Each call shows:
- Caller phone number
- Call status (completed, missed, in-progress)
- Duration and sentiment analysis
- AI-generated summary

### Configuration

A read-only view of your agent's current configuration. To make changes, use the [ElevenLabs Dashboard](https://elevenlabs.io/app/conversational-ai).

---

## Project Structure

```
agent/
├── app.py                  # FastAPI server with ElevenLabs API routes
├── requirements.txt        # Python dependencies
├── .env.example            # Environment variable template
├── templates/
│   └── index.html          # Single-page HTML dashboard
└── static/
    ├── css/
    │   └── styles.css      # Full dark-theme dashboard styles
    └── js/
        └── app.js          # Navigation, voice agent, call history
```

---

## How It Works

1. **Browser Calls:** The frontend imports the ElevenLabs JS client via CDN and uses it to establish a WebSocket connection. Audio from your microphone is streamed to the agent, and the agent's voice response is played back in real time.

2. **Phone Calls:** When a customer dials the configured phone number, ElevenLabs routes the call to your AI agent. The agent handles the conversation autonomously using the system prompt and knowledge base you configured.

3. **Signed URLs:** For security, the backend generates signed URLs via `/api/signed-url` rather than exposing your API key to the browser. Each token is short-lived and scoped to a single conversation.

4. **Conversation History:** The `/api/conversations` endpoint proxies the ElevenLabs API to fetch past conversations for display in the call history view.

---

## API Endpoints

| Method | Path                              | Description                          |
| ------ | --------------------------------- | ------------------------------------ |
| GET    | `/`                               | Serves the dashboard UI              |
| GET    | `/api/signed-url`                 | Generates a signed URL for a session |
| GET    | `/api/conversations`              | Lists all conversations for the agent|
| GET    | `/api/conversations/{id}`         | Gets a single conversation's details |

---

## Troubleshooting

| Issue                         | Solution                                                              |
| ----------------------------- | --------------------------------------------------------------------- |
| Microphone not working        | Ensure you've granted microphone permission in your browser           |
| "Agent ID not configured"     | Check that `ELEVENLABS_AGENT_ID` is set in `.env`                     |
| "Failed to get signed URL"    | Verify your `ELEVENLABS_API_KEY` is correct and has ConvAI access     |
| No audio from agent           | Check your speaker/headphone output and that the agent is not muted   |
| Phone calls not connecting    | Verify phone number is active in ElevenLabs dashboard                 |
| Import error on CDN           | Ensure you're using a modern browser (Chrome, Firefox, Edge)          |

---

## Future Work

### Dynamic Call History with Database Storage

The current call history uses static mock data. To make it fully dynamic, the following changes are planned:

#### 1. Database Setup (SQLite + SQLAlchemy)

Add a `calls` table to persist every conversation:

```
calls
├── id              (primary key)
├── conversation_id (from ElevenLabs)
├── caller          (phone number or "Browser")
├── status          (completed / missed)
├── sentiment       (positive / neutral / negative)
├── summary         (AI-generated summary)
├── duration_secs   (integer)
├── transcript      (JSON — full message history)
├── created_at      (timestamp)
```

Dependencies to add: `sqlalchemy`, `aiosqlite`

#### 2. Storing Conversation Data

Two approaches to capture call data into the database:

**Option A — ElevenLabs Webhook (Recommended)**

ElevenLabs can send a POST request to your server every time a conversation ends. This is real-time and requires no polling.

1. In ElevenLabs agent settings → **Webhooks** tab, set the URL to:
   ```
   https://your-domain.com/api/webhook/conversation-ended
   ```
2. Add a `POST /api/webhook/conversation-ended` route in `app.py` that receives the payload (conversation ID, transcript, analysis with sentiment and summary, duration) and writes it to the database.

**Option B — Poll ElevenLabs API**

After each browser call ends, the frontend calls a backend endpoint which fetches the conversation details from the ElevenLabs API and stores them:

```
Browser call ends → JS calls /api/save-conversation/{id} →
  Backend fetches details from ElevenLabs → Writes to DB
```

#### 3. Serving Real Data to the Frontend

- Replace the existing `/api/conversations` route to read from the local database instead of proxying ElevenLabs
- Add a `GET /api/calls` endpoint that returns paginated, filterable call records
- The frontend `app.js` replaces the `mockCalls` array with a `fetch("/api/calls")` call

#### Data Flow Summary

```
Customer calls → ElevenLabs handles conversation →
  Webhook fires → POST /api/webhook route → Writes to SQLite →
  Frontend fetches GET /api/calls → Renders real data in table
```

---

## License

MIT
