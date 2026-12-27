import React, { useEffect } from 'react';

const FLAKES = 80;
// U+FE0E asks for the plain text glyph rather than an emoji
const SHAPES = ['\u2744\uFE0E', '\u2745\uFE0E', '\u2746\uFE0E', '\u25CF'];
const SEASON_MONTHS = [11, 0, 1]; // December, January, February

export const isSnowSeason = (date: Date = new Date()) =>
  SEASON_MONTHS.includes(date.getMonth());

// Positions are derived from the index so they stay the same across renders.
const flakeStyle = (i: number): React.CSSProperties => {
  const size = 12 + (i % 5) * 4; // 12px to 28px
  const duration = 9 + ((i * 7) % 10);
  return {
    left: `${(i * 37) % 100}%`,
    fontSize: SHAPES[i % SHAPES.length] === '\u25CF' ? size * 0.6 : size,
    opacity: 0.65 + (i % 4) * 0.1,
    animationDuration: `${duration}s`,
    // Negative delay: flakes are already mid-fall when the page loads
    animationDelay: `-${(i * 1.7) % duration}s`,
  };
};

const Snowfall: React.FC = () => {
  const snowing = isSnowSeason();

  // Lets the stylesheet switch to the darker winter background
  useEffect(() => {
    if (!snowing) return;
    document.body.classList.add('snow-season');
    return () => document.body.classList.remove('snow-season');
  }, [snowing]);

  if (!snowing) return null;
  return (
    <div className="snowfall" aria-hidden="true">
      {Array.from({ length: FLAKES }, (_, i) => (
        <span key={i} className="snowfall__flake" style={flakeStyle(i)}>
          {SHAPES[i % SHAPES.length]}
        </span>
      ))}
    </div>
  );
};

export default Snowfall;
