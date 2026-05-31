import React, { useEffect, useState, useRef, useCallback } from 'react';

interface CountdownDisplayProps {
  totalSeconds: number;
  isRunning: boolean;
  onComplete: () => void;
  onStart: () => void;
  onStop: () => void;
}

const CountdownDisplay: React.FC<CountdownDisplayProps> = ({
  totalSeconds,
  isRunning,
  onComplete,
  onStart,
  onStop
}) => {
  const [remaining, setRemaining] = useState(totalSeconds);
  const [isCompleted, setIsCompleted] = useState(false);
  const startTimeRef = useRef<number | null>(null);
  const initialRemainingRef = useRef(totalSeconds);
  const rafIdRef = useRef<number | null>(null);
  const lastUpdateRef = useRef<number | null>(null);
  const hasCompletedRef = useRef(false);

  useEffect(() => {
    setRemaining(totalSeconds);
    initialRemainingRef.current = totalSeconds;
    setIsCompleted(false);
    hasCompletedRef.current = false;
  }, [totalSeconds]);

  const tick = useCallback(() => {
    if (!startTimeRef.current) return;

    const now = performance.now();
    const elapsedSeconds = (now - startTimeRef.current) / 1000;
    const newRemaining = Math.max(0, initialRemainingRef.current - elapsedSeconds);

    setRemaining(Math.ceil(newRemaining));

    if (newRemaining <= 0) {
      if (!hasCompletedRef.current) {
        hasCompletedRef.current = true;
        setIsCompleted(true);
        setRemaining(0);
        rafIdRef.current = null;
        setTimeout(() => onComplete(), 0);
      }
      return;
    }

    rafIdRef.current = requestAnimationFrame(tick);
  }, [onComplete]);

  useEffect(() => {
    if (isRunning) {
      if (!startTimeRef.current) {
        startTimeRef.current = performance.now();
        initialRemainingRef.current = remaining;
      } else {
        startTimeRef.current = performance.now() - (initialRemainingRef.current - remaining) * 1000;
      }
      setIsCompleted(false);
      lastUpdateRef.current = performance.now();
      rafIdRef.current = requestAnimationFrame(tick);
    } else {
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      if (startTimeRef.current) {
        const elapsedSeconds = (performance.now() - startTimeRef.current) / 1000;
        initialRemainingRef.current = Math.max(0, initialRemainingRef.current - elapsedSeconds);
        startTimeRef.current = null;
      }
    }

    return () => {
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, [isRunning, tick]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden || !isRunning) return;

      const now = performance.now();
      if (lastUpdateRef.current && (now - lastUpdateRef.current) > 1100) {
        if (startTimeRef.current) {
          const elapsedSeconds = (now - startTimeRef.current) / 1000;
          const newRemaining = Math.max(0, initialRemainingRef.current - elapsedSeconds);
          setRemaining(Math.ceil(newRemaining));

          if (newRemaining <= 0 && !hasCompletedRef.current) {
            hasCompletedRef.current = true;
            setIsCompleted(true);
            setRemaining(0);
            if (rafIdRef.current) {
              cancelAnimationFrame(rafIdRef.current);
              rafIdRef.current = null;
            }
            setTimeout(() => onComplete(), 0);
          }
        }
      }
      lastUpdateRef.current = now;
    };

    const intervalId = setInterval(handleVisibilityChange, 500);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isRunning, onComplete]);

  const handleStart = () => {
    setIsCompleted(false);
    hasCompletedRef.current = false;
    if (remaining <= 0) {
      setRemaining(totalSeconds);
      initialRemainingRef.current = totalSeconds;
    }
    onStart();
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const progress = totalSeconds > 0 ? remaining / totalSeconds : 1;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <div className="countdown-display">
      <div className="countdown-circle">
        <div className={`countdown-animation ${isRunning ? 'active' : ''}`} />
        <svg width="200" height="200">
          <defs>
            <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00d4ff" />
              <stop offset="100%" stopColor="#7b2cbf" />
            </linearGradient>
          </defs>
          <circle
            cx="100"
            cy="100"
            r={radius}
            className="countdown-circle-bg"
          />
          <circle
            cx="100"
            cy="100"
            r={radius}
            className="countdown-circle-progress"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
          />
        </svg>
        <div className="countdown-text">{formatTime(remaining)}</div>
      </div>
      <div className="countdown-status">
        {isRunning 
          ? '🔥 正在加热中...' 
          : isCompleted
            ? '✅ 加热完成！'
            : '⏸️ 待机中'}
      </div>
      <div className="action-buttons" style={{ marginTop: '20px' }}>
        {!isRunning ? (
          <button 
            className="btn btn-primary" 
            onClick={handleStart}
            disabled={totalSeconds <= 0}
          >
            ▶️ 开始加热
          </button>
        ) : (
          <button className="btn btn-secondary" onClick={onStop}>
            ⏹️ 停止
          </button>
        )}
      </div>
    </div>
  );
};

export default CountdownDisplay;