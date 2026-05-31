import React, { useRef, useState, useEffect, useCallback } from 'react';

interface KnobProps {
  min: number;
  max: number;
  value: number;
  step?: number;
  onChange: (value: number) => void;
}

const Knob: React.FC<KnobProps> = ({ min, max, value, step = 10, onChange }) => {
  const knobRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const angleRange = 270;
  const startAngle = -135;

  const getAngleFromValue = (val: number) => {
    const normalized = (val - min) / (max - min);
    return startAngle + normalized * angleRange;
  };

  const getValueFromAngle = (angle: number) => {
    let normalizedAngle = angle - startAngle;
    if (normalizedAngle < 0) normalizedAngle = 0;
    if (normalizedAngle > angleRange) normalizedAngle = angleRange;
    const normalized = normalizedAngle / angleRange;
    const rawValue = min + normalized * (max - min);
    const stepped = Math.round(rawValue / step) * step;
    return Math.max(min, Math.min(max, stepped));
  };

  const calculateAngle = useCallback((clientX: number, clientY: number) => {
    if (!knobRef.current) return 0;
    const rect = knobRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const deltaX = clientX - centerX;
    const deltaY = clientY - centerY;
    return Math.atan2(deltaY, deltaX) * (180 / Math.PI);
  }, []);

  const handleStart = useCallback((clientX: number, clientY: number) => {
    setIsDragging(true);
    const angle = calculateAngle(clientX, clientY);
    const newValue = getValueFromAngle(angle);
    onChange(newValue);
  }, [calculateAngle, onChange]);

  const handleMove = useCallback((clientX: number, clientY: number) => {
    if (!isDragging) return;
    const angle = calculateAngle(clientX, clientY);
    const newValue = getValueFromAngle(angle);
    onChange(newValue);
  }, [isDragging, calculateAngle, onChange]);

  const handleEnd = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => handleMove(e.clientX, e.clientY);
    const handleMouseUp = () => handleEnd();
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        handleMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    };
    const handleTouchEnd = () => handleEnd();

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchmove', handleTouchMove);
      window.addEventListener('touchend', handleTouchEnd);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [isDragging, handleMove, handleEnd]);

  const currentAngle = getAngleFromValue(value);

  return (
    <div className="knob-container">
      <div
        ref={knobRef}
        className="knob"
        onMouseDown={(e) => handleStart(e.clientX, e.clientY)}
        onTouchStart={(e) => {
          if (e.touches.length > 0) {
            handleStart(e.touches[0].clientX, e.touches[0].clientY);
          }
        }}
      >
        <div
          className="knob-pointer"
          style={{ transform: `translateX(-50%) rotate(${currentAngle}deg)` }}
        />
        <div className="knob-inner">
          <span className="knob-value">{value}</span>
          <span className="knob-unit">克 (g)</span>
        </div>
      </div>
      <div className="weight-info">
        拖动旋钮调整重量 ({min}g - {max}g)
      </div>
    </div>
  );
};

export default Knob;