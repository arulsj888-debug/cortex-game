from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional, Dict
import random
import uuid


app = FastAPI()

from fastapi.middleware.cors import CORSMiddleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- THE SAVAGE ROAST DATABASE ---
ROASTS = {
    "math": [
        "Did you use a calculator for 2+2?", 
        "Asian parents disappointed.", 
        "My cat counts better.",
        "Math is hard. Being stupid is harder."
    ],
    "memory": [
        "Goldfish memory detected.", 
        "I literally JUST showed you.", 
        "Do you have amnesia?",
        "RAM capacity: 2KB."
    ],
    "speed": [
        "Too slow, grandma.", 
        "Lag in your brain?", 
        "Reflexes of a dead sloth.",
        "Did you fall asleep?"
    ],
    "general": [
        "Skill issue.",
        "Emotional damage.",
        "Uninstalling brain.exe...",
        "I bet you play on Easy mode.",
        "Even the Rat is laughing.",
        "404: Intelligence Not Found."
    ]
}

sessions: Dict[str, dict] = {}

class GameState:
    def __init__(self):
        self.level = 1
        self.strikes = 0
        self.max_strikes = 3
        self.last_puzzle_type = None 
        self.last_target = 0
        self.memory = {
            "cats_seen": 0, "rats_seen": 0, 
            "spiders_seen": 0, "shapes_corners_seen": 0
        }

class InitResponse(BaseModel):
    session_id: str

class PuzzleResponse(BaseModel):
    puzzle_id: str
    text: str
    visual_type: str 
    visual_data: List[str] 
    duration_seconds: float 
    level: int
    strikes: int
    category: str

class AnswerRequest(BaseModel):
    session_id: str
    clicks: int

class AnswerResponse(BaseModel):
    correct: bool
    message: str
    game_over: bool
    victory: bool

def generate_puzzle(session_data: GameState) -> dict:
    level = session_data.level
    base_time = max(1.5, 6.0 - (level * 0.15))
    
    # --- LEVEL PROGRESSION ---
    choices = ['simple', 'math', 'shape', 'vowel_count']
    
    if level >= 2: choices.append('troll_text')
    if level >= 3: choices.append('clock')
    if level >= 4: choices.append('rat_rule')
    if level >= 5: choices.extend(['memory_seed', 'same_as_last'])
    if level >= 6: choices.append('stroop') # NEW COLOR TRAP
    if level >= 7: choices.append('countdown')
    
    # Check Memory
    mem_sum = session_data.memory["cats_seen"] + session_data.memory["spiders_seen"]
    if mem_sum > 0 and level > 5: choices.append('memory_recall')

    # Trap Logic
    if session_data.last_puzzle_type == 'shape' and random.random() < 0.35:
         p_type = 'shape_trick'
    else:
        p_type = random.choice(choices)

    session_data.last_puzzle_type = p_type

    # --- NEW PUZZLE LOGIC ---

    # 1. STROOP (Color Trap)
    if p_type == 'stroop':
        # visual_data = [Word, ColorHex]
        colors = {"RED": "#ff0000", "BLUE": "#0088ff", "GREEN": "#00ff41"}
        word = random.choice(list(colors.keys()))
        ink_name, ink_hex = random.choice(list(colors.items()))
        
        # 50% chance to ask for WORD length vs COLOR length
        if random.random() < 0.5:
            text = "PRESS FOR WORD LENGTH"
            target = len(word)
        else:
            text = "PRESS FOR COLOR LENGTH"
            target = len(ink_name) # e.g. Blue ink = 4
            
        return {
            "text": text,
            "visual_type": "stroop",
            "visual_data": [word, ink_hex], 
            "target": target, "duration": base_time + 1, "category": "speed"
        }

    # 2. VOWEL COUNT
    if p_type == 'vowel_count':
        words = ["BANANA", "CHEESE", "PIZZA", "PROTOCOL", "GAME", "FAILURE"]
        word = random.choice(words)
        vowels = "AEIOU"
        count = sum(1 for char in word if char in vowels)
        return {
            "text": f"PRESS PER VOWEL IN: '{word}'",
            "visual_type": "text", "visual_data": [],
            "target": count, "duration": base_time, "category": "math"
        }

    # --- EXISTING LOGIC ---

    if p_type == 'rat_rule':
        txt = "PRESS 500 TIMES" if random.random() < 0.6 else "DO NOT PRESS"
        return {
            "text": txt, "visual_type": "icons", "visual_data": ["rat"],
            "target": 1, "duration": 4.0, "category": "memory"
        }

    if p_type == 'memory_recall':
        options = []
        if session_data.memory["cats_seen"] > 0: options.append('cat')
        if session_data.memory["spiders_seen"] > 0: options.append('spider')
        if not options: return generate_puzzle(session_data)
        animal = random.choice(options)
        count = session_data.memory[f"{animal}s_seen"]
        return {
            "text": f"PRESS ONCE PER {animal.upper()} SEEN SO FAR",
            "visual_type": "icons", "visual_data": [animal],
            "target": count, "duration": 6.5, "category": "memory"
        }

    if p_type == 'memory_seed':
        animal = random.choice(['cat', 'spider'])
        count = random.randint(2, 4)
        session_data.memory[f"{animal}s_seen"] += count
        return {
            "text": "MEMORIZE THIS.",
            "visual_type": "icons", "visual_data": [animal] * count,
            "target": 0, "duration": 2.5, "category": "memory"
        }

    if p_type == 'clock':
        h = random.randint(1, 9)
        return {
            "text": "WHAT TIME IS IT?",
            "visual_type": "clock", "visual_data": [str(h)],
            "target": h, "duration": base_time + 1, "category": "general"
        }

    if p_type == 'countdown':
        target = random.randint(5, 9)
        return {
            "text": "MASH TO ZERO!",
            "visual_type": "countdown", "visual_data": [str(target)],
            "target": target, "duration": 3.0, "category": "speed"
        }

    if p_type == 'shape_trick':
        return {
            "text": "PRESS PER CORNER",
            "visual_type": "shape", "visual_data": ["circle"],
            "target": 0, "duration": base_time - 0.5, "category": "general"
        }

    if p_type == 'shape':
        shape = random.choice(['square', 'triangle'])
        target = 4 if shape == 'square' else 3
        return {
            "text": "PRESS PER CORNER",
            "visual_type": "shape", "visual_data": [shape],
            "target": target, "duration": base_time, "category": "general"
        }

    if p_type == 'troll_text':
        s = random.choice([
            {"t": "PRESS 10 TIMES... MINUS 8", "a": 2},
            {"t": "PRESS 2 + 2 - 4 TIMES", "a": 0},
            {"t": "PRESS 0 TIMES", "a": 0},
            {"t": "PRESS 1... NO WAIT, 2 TIMES", "a": 2}
        ])
        return {
            "text": s['t'], "visual_type": "text", "visual_data": [],
            "target": s['a'], "duration": base_time + 1, "category": "math"
        }

    if p_type == 'same_as_last':
        t = session_data.last_target if session_data.last_target > 0 else 1
        return {
            "text": "SAME AS LAST ROUND", "visual_type": "text", "visual_data": [],
            "target": t, "duration": base_time, "category": "memory"
        }

    if p_type == 'math':
        a, b = random.randint(1, 3), random.randint(1, 3)
        return {
            "text": f"PRESS {a} + {b} TIMES", "visual_type": "text", "visual_data": [],
            "target": a+b, "duration": base_time, "category": "math"
        }

    target = random.randint(1, 3)
    return {
        "text": f"PRESS {target} TIMES", "visual_type": "text", "visual_data": [],
        "target": target, "duration": base_time, "category": "simple"
    }

@app.post("/api/start", response_model=InitResponse)
def start_game():
    uid = str(uuid.uuid4())
    sessions[uid] = { "state": GameState(), "current_puzzle": None }
    return {"session_id": uid}

@app.get("/api/puzzle/{session_id}", response_model=PuzzleResponse)
def get_puzzle(session_id: str):
    if session_id not in sessions: raise HTTPException(status_code=404)
    session = sessions[session_id]
    logic = generate_puzzle(session["state"])
    session["current_puzzle"] = logic
    return {
        "puzzle_id": str(uuid.uuid4()),
        "text": logic["text"],
        "visual_type": logic["visual_type"],
        "visual_data": logic["visual_data"],
        "duration_seconds": logic["duration"],
        "level": session["state"].level,
        "strikes": session["state"].strikes,
        "category": logic["category"]
    }

@app.post("/api/answer", response_model=AnswerResponse)
def submit_answer(req: AnswerRequest):
    if req.session_id not in sessions: raise HTTPException(status_code=404)
    session = sessions[req.session_id]
    puzzle = session["current_puzzle"]
    state = session["state"]

    correct = (req.clicks == puzzle["target"])
    msg = random.choice(["ACCEPTED", "VALID", "NEXT", "OK"])
    
    if correct:
        state.level += 1
        state.last_target = puzzle["target"]
    else:
        state.strikes += 1
        cat = puzzle.get("category", "general")
        roast = random.choice(ROASTS.get(cat, ROASTS["general"]))
        msg = f"{roast} (Ans: {puzzle['target']})"

    game_over = state.strikes >= state.max_strikes

    return {
        "correct": correct,
        "message": msg,
        "game_over": game_over,
        "victory": False
    }

