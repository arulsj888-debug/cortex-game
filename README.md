**Cortex Protocol** is a high-speed, reflex-based cognitive endurance test designed to break your spirit. It combines rapid-fire puzzle solving, memory retention, and impulse control with a hostile AI that roasts you whenever you fail.

**Play the Demo:** https://arul-portfolio-wsau.vercel.app/

---

## 🕹️ The Objective

Survive as many rounds as possible. You are given a prompt (Math, Logic, Speed, or Memory) and a central button. You must click the button the correct number of times before the timer runs out.

**But be careful:** The game lies to you.

### ⚠️ The Rules

1.  **Follow the Instructions:** If it says "Press 5 times," press 5 times.
2.  **The Rat Rule:** If you see a **Rat Icon**, IGNORE the text and press **ONCE**.
3.  **Color Traps (Stroop Effect):** If the text asks for "COLOR LENGTH," count the letters of the *ink color*, not the word itself.
4.  **Memory:** Remember the animals you've seen. The AI will ask you to recall them later (e.g., "Press once per Spider seen").
5.  **Don't Panic:** The timer gets faster every round.

---

## 🔥 Features

*   **Savage AI Commentary:** A database of insults that mocks your math skills, memory, and reaction time upon failure.
*   **Dynamic Difficulty:** The timer decreases and puzzle complexity increases as you level up.
*   **Visual Traps:** Glitch effects, misleading text, and visual distractions designed to force errors.
*   **Game Loop:** Seamless state management between Python (Logic) and React (UI).

---

## 🛠️ Tech Stack

This project uses a hybrid architecture hosted on Vercel.

*   **Frontend:** React (Vite), Tailwind CSS (for the terminal/scanline aesthetic).
*   **Backend:** Python (FastAPI) for game logic, state management, and the "Roast Database."
*   **Communication:** Axios for REST API calls.

---

## 🚀 Local Installation

Follow these steps to run Cortex Protocol locally on your machine.

### 1. Clone the Repo
```bash
git clone https:
cd cortex-protocol
2. Backend Setup (Python)
Navigate to the root directory (where index.py is).
code
Bash
# Create a virtual environment (optional but recommended)
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install fastapi uvicorn pydantic
3. Frontend Setup (React)
code
Bash
# Install Node modules
npm install
4. Running the Game
You need two terminals open.
Terminal 1 (Backend):
code
Bash
uvicorn index:app --reload --port 8000
Terminal 2 (Frontend):
code
Bash
npm run dev
Note: You may need to adjust the API_URL in App.jsx to http://localhost:8000 for local testing if not using a proxy.
