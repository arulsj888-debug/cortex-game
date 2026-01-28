import React from 'react';
import { Cat, Rat, Bug, Square, Triangle, Circle, Hexagon } from 'lucide-react';

const Visuals = ({ type, data, clicks }) => {
  if (type === 'text') return null;

  // --- STROOP TRAP (New) ---
  if (type === 'stroop') {
    const word = data[0];
    const color = data[1];
    return (
        <div className="py-8">
            <h1 style={{ color: color }} className="text-7xl font-black font-mono drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">
                {word}
            </h1>
        </div>
    );
  }

  // --- COUNTDOWN ---
  if (type === 'countdown') {
    const startNum = parseInt(data[0]);
    const remaining = startNum - clicks;
    return (
      <div className="flex flex-col items-center justify-center py-4">
        <div className={`text-7xl font-black font-mono ${remaining === 0 ? 'text-terminal-green' : 'text-white'}`}>
            {Math.max(0, remaining)}
        </div>
        <div className="text-xs text-terminal-green uppercase tracking-widest mt-1">REMAINING</div>
      </div>
    );
  }

  // --- CLOCK ---
  if (type === 'clock') {
    const hour = parseInt(data[0]);
    const rotation = hour * 30; 
    return (
      <div className="my-4 relative w-40 h-40 rounded-full border-4 border-white bg-black shadow-[0_0_15px_rgba(255,255,255,0.2)]">
        <div className="absolute top-1 left-1/2 -translate-x-1/2 text-xs font-bold text-gray-500">12</div>
        <div className="absolute bottom-1 left-1/2 -translate-x-1/2 text-xs font-bold text-gray-500">6</div>
        <div className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-500">3</div>
        <div className="absolute left-2 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-500">9</div>
        {[...Array(12)].map((_, i) => (
            <div key={i} className="absolute w-0.5 h-2 bg-gray-600 left-1/2 top-0 origin-bottom" 
                 style={{ transform: `translateX(-50%) rotate(${i * 30}deg) translateY(0px)`, transformOrigin: '50% 80px' }} 
            />
        ))}
        <div className="absolute top-1/2 left-1/2 w-1.5 h-12 bg-terminal-green origin-bottom rounded-full shadow-[0_0_10px_#00ff41]"
            style={{ transform: `translate(-50%, -100%) rotate(${rotation}deg)` }}></div>
        <div className="absolute top-1/2 left-1/2 w-3 h-3 bg-white rounded-full -translate-x-1/2 -translate-y-1/2 z-10"></div>
      </div>
    );
  }

  // --- STANDARD ICONS ---
  const getIcon = (name, index) => {
    const props = { size: 40, className: "text-terminal-green animate-pulse mx-2" };
    switch(name) {
      case 'cat': return <Cat key={index} {...props} />;
      case 'rat': return <Rat key={index} {...props} />;
      case 'spider': return <Bug key={index} {...props} />;
      case 'square': return <Square key={index} size={80} className="text-white fill-current mx-2" />;
      case 'triangle': return <Triangle key={index} size={80} className="text-white fill-current mx-2" />;
      case 'circle': return <Circle key={index} size={80} className="text-white fill-current mx-2" />;
      default: return null;
    }
  };

  return (
    <div className="flex justify-center items-center my-4 flex-wrap max-w-xs">
      {data.map((item, idx) => getIcon(item, idx))}
    </div>
  );
};

export default Visuals;