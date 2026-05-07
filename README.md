# AI Writing Coach — Gemini Edition
### Powered by Node.js + Google Gemini

---

## Step-by-Step Setup (follow in order)

### STEP 1 — Start the Backend Server

The backend securely holds your Gemini API key and communicates with the AI.

1. Get your Gemini API key from **https://aistudio.google.com/app/apikey**
2. In the `server` folder, create a file named `.env` and paste your key like this:
   ```env
   GEMINI_API_KEY=your_actual_key_here
   ```
3. Open a terminal and run the server:
   ```powershell
   cd server
   npm install
   npm run dev
   ```
   *The server will start on http://localhost:3000*

---

### STEP 2 — Start the React Frontend

Open a **NEW** terminal (keep the backend server running in the first one):

```powershell
cd client
npm install
npm run dev
```
Open **http://localhost:5173** in your browser to use the app! 🎉

---

## How it works

```
React App (localhost:5173)
        │
        │  POST { type, text, option, audience }
        ▼
  Node.js Server (localhost:3000/api/ai-writing-coach)
        │
        ▼
  Server builds the right prompt based on type:
    • Coach   → writing feedback prompt
    • Rewrite → style rewrite prompt  
    • Prompts → idea generation prompt
    • Grammar → proofreading prompt
        │
        ▼
  Gemini 2.0 Flash — generates the response
        │
        ▼
  Server sends { result: "..." } back to app
```

---

## Troubleshooting

**"Failed to fetch" or "API error: HTTP 500"** → Make sure the Node.js server is running on port 3000 and your `.env` file is set up correctly with a valid API key.

**"API key invalid"** → Get a new key from https://aistudio.google.com/app/apikey and restart the server.
