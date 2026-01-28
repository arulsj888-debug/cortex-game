import React, { useState, useEffect } from 'react';

const GameButton = ({ onClick, disabled, isPressed }) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        relative w-64 h-64 rounded-full 
        flex items-center justify-center 
        transition-all duration-100
        z-10
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer active:scale-95'}
        ${isPressed 
            ? 'bg-terminal-green text-black shadow-[inset_0_0_20px_rgba(0,0,0,0.5)]' 
            : 'bg-black border-4 border-terminal-green shadow-[0_0_30px_rgba(0,255,65,0.3)]'}
      `}
    >
      <div className="text-center pointer-events-none select-none">
        {/* Inner Decor */}
        <div className={`absolute inset-2 rounded-full border border-terminal-green opacity-30 ${isPressed ? 'scale-90' : 'scale-100'}`}></div>
      </div>
    </button>
  );
};

export default GameButton;