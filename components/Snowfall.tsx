import React, { useEffect, useState } from 'react';

const Snowfall: React.FC = () => {
  const [flakes, setFlakes] = useState<number[]>([]);

  useEffect(() => {
    // Generate static count of flakes to avoid re-renders impacting performance too much
    setFlakes(Array.from({ length: 50 }, (_, i) => i));
  }, []);

  return (
    <div className="snow-container" aria-hidden="true">
      {flakes.map((i) => {
        const left = Math.random() * 100;
        const duration = 5 + Math.random() * 10;
        const delay = Math.random() * 5;
        const size = 0.5 + Math.random() * 1;
        const opacity = 0.3 + Math.random() * 0.7;

        return (
          <div
            key={i}
            className="snowflake"
            style={{
              left: `${left}%`,
              animationDuration: `${duration}s`,
              animationDelay: `${delay}s`,
              fontSize: `${size}em`,
              opacity: opacity,
            }}
          >
            ❄
          </div>
        );
      })}
    </div>
  );
};

export default React.memo(Snowfall);