import { useEffect, useRef, useState } from 'react';

interface CircularRingProps {
  value: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  label?: string;
  sublabel?: string;
  animated?: boolean;
}

export function CircularRing({
  value,
  size = 120,
  strokeWidth = 10,
  color = '#f97316',
  label,
  sublabel,
  animated = true,
}: CircularRingProps) {
  const [progress, setProgress] = useState(0);
  const requestRef = useRef<number | null>(null);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;
  const center = size / 2;

  useEffect(() => {
    if (!animated) {
      setProgress(Math.min(100, Math.max(0, value)));
      return;
    }
    const start = Date.now();
    const duration = 900;
    const target = Math.min(100, Math.max(0, value));

    const tick = () => {
      const elapsed = Date.now() - start;
      const t = Math.min(elapsed / duration, 1);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(eased * target);
      if (t < 1) requestRef.current = requestAnimationFrame(tick);
    };

    requestRef.current = requestAnimationFrame(tick);
    return () => {
      if (requestRef.current !== null) cancelAnimationFrame(requestRef.current);
    };
  }, [value, animated]);

  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        {/* Track */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="#fde8d8"
          strokeWidth={strokeWidth}
        />
        {/* Progress */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.05s linear' }}
        />
        {/* Center text (un-rotated via transform) */}
        {(label || sublabel) && (
          <g style={{ transform: `rotate(90deg)`, transformOrigin: `${center}px ${center}px` }}>
            {label && (
              <text
                x={center}
                y={sublabel ? center - 4 : center + 5}
                textAnchor="middle"
                fill="#1c1917"
                fontSize={size * 0.175}
                fontWeight="700"
                fontFamily="Inter, sans-serif"
              >
                {label}
              </text>
            )}
            {sublabel && (
              <text
                x={center}
                y={center + size * 0.13}
                textAnchor="middle"
                fill="#78716c"
                fontSize={size * 0.1}
                fontFamily="Inter, sans-serif"
              >
                {sublabel}
              </text>
            )}
          </g>
        )}
      </svg>
    </div>
  );
}
