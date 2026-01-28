import React from 'react';

const ProgressRing = ({ duration, timeLeft, isPanic }) => {
  // SVG Configuration
  const radius = 180;
  const stroke = 15;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  
  // Calculate percentage of time remaining
  const progress = (timeLeft / duration) * 100;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  // Color Logic (Green -> Yellow -> Red)
  let color = "#00ff41"; // Terminal Green
  if (progress < 50) color = "#ffff00"; // Yellow
  if (progress < 20) color = "#ff0000"; // Red

  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
      <svg
        height={radius * 2}
        width={radius * 2}
        className="rotate-[-90deg] transition-all duration-100 ease-linear"
      >
        {/* Background Track */}
        <circle
          stroke="#1a1a1a"
          strokeWidth={stroke}
          fill="transparent"
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
        {/* Animated Progress */}
        <circle
          stroke={color}
          strokeWidth={stroke}
          strokeDasharray={circumference + ' ' + circumference}
          style={{ strokeDashoffset, transition: 'stroke-dashoffset 0.1s linear, stroke 0.3s ease' }}
          strokeLinecap="round"
          fill="transparent"
          r={normalizedRadius}
          cx={radius}
          cy={radius}
          className={`${isPanic ? 'animate-pulse' : ''}`}
        />
      </svg>
      {/* Glow Effect */}
      <div 
        className="absolute inset-0 rounded-full"
        style={{ boxShadow: `inset 0 0 20px ${color}20` }}
      ></div>
    </div>
  );
};

export default ProgressRing;