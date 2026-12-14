import { useEffect, useState } from 'react';
import { animate } from 'framer-motion';
import { formatCompactNumber } from '../utils/languages';

interface RollingNumberProps {
  value: number;
  compact?: boolean;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
}

/**
 * Smooth rolling/odometer numeric counter with tabular-nums typography.
 */
export function RollingNumber({
  value,
  compact = false,
  prefix = '',
  suffix = '',
  duration = 1.15,
  className = '',
}: RollingNumberProps) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const controls = animate(display, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => {
        setDisplay(Math.round(latest));
      },
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, duration]);

  const formatted = compact
    ? formatCompactNumber(display)
    : display.toLocaleString('en-US');

  return (
    <span className={`font-mono-tech tabular-nums ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
