import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import GameButton from './components/GameButton';
import ProgressRing from './components/ProgressRing';
import Visuals from './components/Visuals';

const API_URL = "/api";

function App() {
  const [sessionId, setSessionId] = useState(null);
  const [puzzle, setPuzzle] = useState(null);
  const [clicks, setClicks] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [duration, setDuration] = useState(0); 
  const [gameState, setGameState] = useState("start"); 
  const [message, setMessage] = useState("");
  const [strikes, setStrikes] = useState(0);
  const [shake, setShake] = useState(false); 
  const [showRule, setShowRule] = useState(false);
  
  const submissionTimer = useRef(null);

  const startGame = async () => {
    // 1. SHOW RULES FOR 6 SECONDS
    setShowRule(true);
    setTimeout(async () => {
        setShowRule(false);
        try {
            const res = await axios.post(`${API_URL}/start`);
            setSessionId(res.data.session_id);
            setGameState("waiting");
            setStrikes(0);
            setMessage("");
            loadNextPuzzle(res.data.session_id);
        } catch (err) {
            console.error("Backend offline?");
        }
    }, 6000); 
  };

  const loadNextPuzzle = async (sid) => {
    try {
      // 2. SHOW ROAST/RESULT FOR 2.5 SECONDS
      setTimeout(async () => {
        const res = await axios.get(`${API_URL}/puzzle/${sid}`);
        setPuzzle(res.data);
        setClicks(0);
        setTimeLeft(res.data.duration_seconds);
        setDuration(res.data.duration_seconds);
        
        setGameState("playing");
        setMessage("");
      }, 2500); 
    } catch (err) {
      console.error(err);
    }
  };

  // Timer Countdown
  useEffect(() => {
    if (gameState !== "playing" || !puzzle) return;
    if (timeLeft <= 0) {
      submitAnswer(); 
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 0.1));
    }, 100); 
    return () => clearInterval(timer);
  }, [timeLeft, gameState]);

  const handleBtnClick = () => {
    if (gameState !== "playing") return;
    
    if (puzzle.visual_type === 'countdown') {
        const target = parseInt(puzzle.visual_data[0]);
        if (clicks < target) setClicks(prev => prev + 1);
    } else {
        setClicks(prev => prev + 1);
    }
    
    if (submissionTimer.current) clearTimeout(submissionTimer.current);

    const isCountdown = puzzle.visual_type === 'countdown';
    const delay = isCountdown ? 300 : 900; 

    submissionTimer.current = setTimeout(() => {
      if (isCountdown) {
          const target = parseInt(puzzle.visual_data[0]);
          if (clicks + 1 >= target) submitAnswer(clicks + 1);
      } else {
          if (clicks + 1 > 0) submitAnswer(clicks + 1);
      }
    }, delay); 
  };

  const submitAnswer = async (finalClicks = clicks) => {
    if (gameState !== "playing") return;
    if (submissionTimer.current) clearTimeout(submissionTimer.current);
    
    setGameState("processing");

    try {
      const res = await axios.post(`${API_URL}/answer`, {
        session_id: sessionId,
        clicks: finalClicks
      });

      setMessage(res.data.message);
      
      if (!res.data.correct) triggerShake();

      if (res.data.game_over) {
        setGameState("gameover");
      } else {
        setGameState("result");
        setStrikes(prev => res.data.correct ? prev : prev + 1);
        loadNextPuzzle(sessionId);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const triggerShake = () => {
      setShake(true);
      setTimeout(() => setShake(false), 500);
  }

  return (
    <div className={`min-h-screen bg-black flex flex-col items-center justify-center scanline relative overflow-hidden ${shake ? 'animate-shake' : ''}`}>
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-15px); }
          75% { transform: translateX(15px); }
        }
        .animate-shake { animation: shake 0.4s ease-in-out; }
      `}</style>

      {/* RAT RULE HINT - DISPLAYED LONGER */}
      {showRule && (
        <div className="absolute inset-0 z-50 bg-black flex items-center justify-center animate-pulse">
            <div className="text-center p-8 border-4 border-red-500 bg-black max-w-2xl">
                <h1 className="text-5xl text-red-500 font-black mb-6">PROTOCOL RULES</h1>
                <div className="text-white text-2xl font-mono leading-relaxed space-y-4 text-left">
                    <p>1. <span className="text-terminal-green">IGNORE TEXT</span> IF YOU SEE A <span className="text-terminal-green font-bold">RAT</span>.</p>
                    <p>2. ALWAYS PRESS <span className="text-terminal-green font-bold">ONCE</span> FOR THE RAT.</p>
                    <p>3. COLOR TRAP: <span style={{color: '#0088ff'}}>RED</span> means count letters in "RED" (3).</p>
                    <p>4. EVERYTHING ELSE IS A LIE.</p>
                </div>
                <div className="mt-8 text-sm text-gray-500">STARTING IN...</div>
            </div>
        </div>
      )}

      {/* Background */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-[#001100] to-black opacity-80 pointer-events-none"></div>

      {/* Header */}
      <div className="absolute top-10 w-full max-w-2xl flex justify-between px-10 text-terminal-green text-xl font-bold uppercase z-20 font-mono">
        <div>Strikes: <span className="text-red-500 text-3xl">{"X".repeat(strikes)}</span></div>
        {puzzle && <div className="text-white">ROUND: {puzzle.level}</div>}
      </div>

      <div className="relative w-[600px] h-[600px] flex items-center justify-center">
        
        {puzzle && (
            <ProgressRing 
                duration={duration} 
                timeLeft={timeLeft} 
                isPanic={timeLeft < 1.5}
            />
        )}

        <div className="absolute z-20 flex flex-col items-center justify-center pointer-events-none w-full px-4">
            
            {gameState === "start" && !showRule && (
                <button onClick={startGame} className="pointer-events-auto bg-terminal-green text-black px-10 py-5 text-4xl font-black font-mono tracking-widest hover:scale-110 transition border-4 border-transparent hover:border-white shadow-[0_0_30px_#00ff41]">
                    INITIATE
                </button>
            )}

            {gameState === "gameover" && (
                <div className="text-center z-50">
                    <div className="text-red-600 text-6xl font-black mb-4 glitch-text">ELIMINATED</div>
                    <div className="text-white text-xl mb-2">YOU SURVIVED {puzzle?.level - 1} ROUNDS</div>
                    <div className="text-gray-400 text-lg mb-8 italic px-8">"{message}"</div>
                    <button onClick={startGame} className="pointer-events-auto border-2 border-red-500 text-red-500 px-8 py-3 text-2xl font-bold hover:bg-red-500 hover:text-black transition">
                        RESTART
                    </button>
                </div>
            )}

            {gameState === "playing" && (
                <>
                    <h2 className="text-4xl text-white font-black text-center mb-2 drop-shadow-lg font-mono leading-tight max-w-md bg-black/50 px-2 py-1">
                        {puzzle.text}
                    </h2>
                    
                    <Visuals type={puzzle.visual_type} data={puzzle.visual_data} clicks={clicks} />
                </>
            )}
            
            {/* RESULT SCREEN - SHOWS FOR 2.5s NOW */}
            {gameState === "result" && (
                <div className={`text-4xl font-black text-center px-4 leading-normal ${message.includes("ACCEPTED") || message.includes("VALID") || message.includes("NEXT") ? "text-terminal-green" : "text-red-500"}`}>
                    {message}
                </div>
            )}
        </div>

        <div className="absolute inset-0 flex items-center justify-center">
             <GameButton 
                onClick={handleBtnClick} 
                isPressed={false}
                disabled={gameState !== "playing"}
             />
        </div>
      </div>
    </div>
  );
}

export default App;