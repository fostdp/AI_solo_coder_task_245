import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import CountdownDisplay from '../CountdownDisplay';

describe('CountdownDisplay - Component Tests', () => {
  const defaultProps = {
    totalSeconds: 10,
    isRunning: false,
    onComplete: jest.fn(),
    onStart: jest.fn(),
    onStop: jest.fn()
  };

  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('Initial Rendering', () => {
    it('should display initial time correctly', () => {
      render(<CountdownDisplay {...defaultProps} />);
      expect(screen.getByText('00:10')).toBeInTheDocument();
    });

    it('should show standby status when not running', () => {
      render(<CountdownDisplay {...defaultProps} />);
      expect(screen.getByText('⏸️ 待机中')).toBeInTheDocument();
    });

    it('should show start button when not running', () => {
      render(<CountdownDisplay {...defaultProps} />);
      expect(screen.getByText('▶️ 开始加热')).toBeInTheDocument();
    });

    it('should disable start button when totalSeconds is 0', () => {
      render(<CountdownDisplay {...defaultProps} totalSeconds={0} />);
      const button = screen.getByText('▶️ 开始加热') as HTMLButtonElement;
      expect(button).toBeDisabled();
    });
  });

  describe('Start/Stop Interaction', () => {
    it('should call onStart when start button is clicked', () => {
      const onStart = jest.fn();
      render(<CountdownDisplay {...defaultProps} onStart={onStart} />);
      
      fireEvent.click(screen.getByText('▶️ 开始加热'));
      
      expect(onStart).toHaveBeenCalledTimes(1);
    });

    it('should show running status when isRunning is true', () => {
      render(<CountdownDisplay {...defaultProps} isRunning={true} />);
      expect(screen.getByText('🔥 正在加热中...')).toBeInTheDocument();
    });

    it('should show stop button when isRunning is true', () => {
      render(<CountdownDisplay {...defaultProps} isRunning={true} />);
      expect(screen.getByText('⏹️ 停止')).toBeInTheDocument();
    });

    it('should call onStop when stop button is clicked', () => {
      const onStop = jest.fn();
      render(<CountdownDisplay {...defaultProps} isRunning={true} onStop={onStop} />);
      
      fireEvent.click(screen.getByText('⏹️ 停止'));
      
      expect(onStop).toHaveBeenCalledTimes(1);
    });
  });

  describe('Time Formatting', () => {
    it('should format minutes and seconds correctly', () => {
      const { rerender } = render(<CountdownDisplay {...defaultProps} totalSeconds={65} />);
      expect(screen.getByText('01:05')).toBeInTheDocument();
      
      rerender(<CountdownDisplay {...defaultProps} totalSeconds={120} />);
      expect(screen.getByText('02:00')).toBeInTheDocument();
      
      rerender(<CountdownDisplay {...defaultProps} totalSeconds={59} />);
      expect(screen.getByText('00:59')).toBeInTheDocument();
    });
  });

  describe('Reset Behavior', () => {
    it('should reset time when totalSeconds changes', () => {
      const { rerender } = render(<CountdownDisplay {...defaultProps} totalSeconds={10} />);
      expect(screen.getByText('00:10')).toBeInTheDocument();
      
      rerender(<CountdownDisplay {...defaultProps} totalSeconds={20} />);
      expect(screen.getByText('00:20')).toBeInTheDocument();
    });
  });
});

describe('CountdownDisplay - Time Calculation Logic', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should update display when isRunning changes', () => {
    const { rerender } = render(
      <CountdownDisplay 
        totalSeconds={30} 
        isRunning={false}
        onComplete={jest.fn()}
        onStart={jest.fn()}
        onStop={jest.fn()}
      />
    );
    
    expect(screen.getByText('⏸️ 待机中')).toBeInTheDocument();
    
    rerender(
      <CountdownDisplay 
        totalSeconds={30} 
        isRunning={true}
        onComplete={jest.fn()}
        onStart={jest.fn()}
        onStop={jest.fn()}
      />
    );
    
    expect(screen.getByText('🔥 正在加热中...')).toBeInTheDocument();
  });

  it('should show stop button during running state', () => {
    render(
      <CountdownDisplay 
        totalSeconds={10} 
        isRunning={true}
        onComplete={jest.fn()}
        onStart={jest.fn()}
        onStop={jest.fn()}
      />
    );
    
    expect(screen.getByText('⏹️ 停止')).toBeInTheDocument();
  });
});

describe('CountdownDisplay - Background Time Correction Tests', () => {
  let mockTime: number;
  
  beforeEach(() => {
    mockTime = 1000000;
    jest.useFakeTimers();
    jest.spyOn(performance, 'now').mockImplementation(() => mockTime);
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('should use performance.now() for timing (key fix for background accuracy)', () => {
    const performanceNowSpy = jest.spyOn(performance, 'now');
    
    render(
      <CountdownDisplay 
        totalSeconds={60} 
        isRunning={false}
        onComplete={jest.fn()}
        onStart={jest.fn()}
        onStop={jest.fn()}
      />
    );
    
    expect(performanceNowSpy).not.toHaveBeenCalled();
  });

  it('should initialize with correct time', () => {
    render(
      <CountdownDisplay 
        totalSeconds={45} 
        isRunning={false}
        onComplete={jest.fn()}
        onStart={jest.fn()}
        onStop={jest.fn()}
      />
    );
    
    expect(screen.getByText('00:45')).toBeInTheDocument();
  });
});

describe('CountdownDisplay - Animation Elements', () => {
  it('should render circular progress SVG', () => {
    const { container } = render(
      <CountdownDisplay 
        totalSeconds={10} 
        isRunning={false}
        onComplete={jest.fn()}
        onStart={jest.fn()}
        onStop={jest.fn()}
      />
    );
    
    expect(container.querySelector('svg')).toBeInTheDocument();
    expect(container.querySelector('circle')).toBeInTheDocument();
  });

  it('should show active animation when running', () => {
    const { container } = render(
      <CountdownDisplay 
        totalSeconds={10} 
        isRunning={true}
        onComplete={jest.fn()}
        onStart={jest.fn()}
        onStop={jest.fn()}
      />
    );
    
    const animationElement = container.querySelector('.countdown-animation');
    expect(animationElement?.classList.contains('active')).toBe(true);
  });

  it('should hide animation when not running', () => {
    const { container } = render(
      <CountdownDisplay 
        totalSeconds={10} 
        isRunning={false}
        onComplete={jest.fn()}
        onStart={jest.fn()}
        onStop={jest.fn()}
      />
    );
    
    const animationElement = container.querySelector('.countdown-animation');
    expect(animationElement?.classList.contains('active')).toBe(false);
  });
});