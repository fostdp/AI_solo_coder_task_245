import React, { useState, useRef, useCallback } from 'react';
import { RecognizedFood } from '../types';

interface VoiceControlProps {
  onRecognize: (result: RecognizedFood) => void;
  onStartHeating: () => void;
  onStopHeating: () => void;
  isListening?: boolean;
  onListeningChange?: (isListening: boolean) => void;
}

const voiceCommands: Record<string, { action: string; value?: string }> = {
  '开始': { action: 'start' },
  '开始加热': { action: 'start' },
  '启动': { action: 'start' },
  '停止': { action: 'stop' },
  '停止加热': { action: 'stop' },
  '取消': { action: 'stop' },
  '暂停': { action: 'stop' },
  '冷冻': { action: 'setType', value: 'frozen' },
  '冷藏': { action: 'setType', value: 'refrigerated' },
  '常温': { action: 'setType', value: 'room_temp' },
  '高水分': { action: 'setWater', value: 'high_water' },
  '中水分': { action: 'setWater', value: 'medium_water' },
  '低水分': { action: 'setWater', value: 'low_water' },
};

const foodKeywords = [
  '饺子', '汤圆', '馄饨', '披萨', '便当', '汉堡', '米饭', '面条', '面包',
  '馒头', '包子', '蔬菜', '水果', '汤', '粥', '牛奶', '酸奶', '豆腐',
  '薯条', '鸡块', '炸鸡', '肉类', '牛肉', '猪肉', '鸡肉', '海鲜', '鱼', '虾'
];

const VoiceControl: React.FC<VoiceControlProps> = ({
  onRecognize,
  onStartHeating,
  onStopHeating,
  isListening: externalListening,
  onListeningChange
}) => {
  const [internalListening, setInternalListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);
  
  const isListening = externalListening !== undefined ? externalListening : internalListening;

  const setListening = useCallback((value: boolean) => {
    setInternalListening(value);
    if (onListeningChange) {
      onListeningChange(value);
    }
  }, [onListeningChange]);

  const initRecognition = useCallback(() => {
    if (typeof window === 'undefined') return null;
    
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      return null;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'zh-CN';

    recognition.onresult = (event: any) => {
      let finalTranscript = '';
      let interimTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }

      setTranscript(finalTranscript || interimTranscript);

      if (finalTranscript) {
        processVoiceCommand(finalTranscript.trim());
      }
    };

    recognition.onerror = (event: any) => {
      if (event.error === 'no-speech') {
        setError('未检测到语音');
      } else if (event.error === 'audio-capture') {
        setError('无法访问麦克风');
      } else if (event.error === 'not-allowed') {
        setError('麦克风权限被拒绝');
      } else {
        setError(`语音识别错误: ${event.error}`);
      }
      setListening(false);
    };

    recognition.onend = () => {
      if (isListening) {
        recognition.start();
      }
    };

    return recognition;
  }, [isListening, setListening]);

  const processVoiceCommand = useCallback(async (text: string) => {
    setError(null);
    
    for (const [command, config] of Object.entries(voiceCommands)) {
      if (text.includes(command)) {
        if (config.action === 'start') {
          onStartHeating();
          return;
        } else if (config.action === 'stop') {
          onStopHeating();
          return;
        }
      }
    }

    const weightMatch = text.match(/(\d+)\s*克/);
    const weight = weightMatch ? parseInt(weightMatch[1]) : null;

    const hasFoodKeyword = foodKeywords.some(keyword => text.includes(keyword));
    
    if (hasFoodKeyword) {
      try {
        const response = await fetch('http://localhost:3001/api/recognize/food', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, weight })
        });
        
        if (response.ok) {
          const result = await response.json();
          onRecognize(result);
        }
      } catch (err) {
        console.error('识别失败:', err);
      }
    }
  }, [onRecognize, onStartHeating, onStopHeating]);

  const toggleListening = useCallback(() => {
    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setListening(false);
      setTranscript('');
    } else {
      const recognition = initRecognition();
      if (!recognition) {
        setError('您的浏览器不支持语音识别功能，请使用Chrome或Edge浏览器');
        return;
      }
      
      recognitionRef.current = recognition;
      recognition.start();
      setListening(true);
      setError(null);
    }
  }, [isListening, initRecognition, setListening]);

  const isSupported = typeof window !== 'undefined' && (
    (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
  );

  return (
    <div className="voice-control">
      <div className="voice-header">
        <h3>🎤 语音控制</h3>
        <button
          onClick={toggleListening}
          disabled={!isSupported}
          className={`voice-btn ${isListening ? 'listening' : ''}`}
        >
          {isListening ? (
            <span className="pulse-animation">🔴 正在听...</span>
          ) : (
            <span>🎙️ 点击说话</span>
          )}
        </button>
      </div>

      {!isSupported && (
        <div className="voice-warning">
          ⚠️ 您的浏览器不支持语音识别功能
          <br />
          <small>建议使用 Chrome 或 Edge 浏览器</small>
        </div>
      )}

      {error && (
        <div className="voice-error">
          ❌ {error}
        </div>
      )}

      {transcript && (
        <div className="voice-transcript">
          <span className="label">识别到：</span>
          <span className="text">"{transcript}"</span>
        </div>
      )}

      <div className="voice-commands">
        <h4>支持的命令：</h4>
        <div className="commands-grid">
          <div className="command-item">
            <span className="command-icon">▶️</span>
            <span>"开始加热"</span>
          </div>
          <div className="command-item">
            <span className="command-icon">⏹️</span>
            <span>"停止加热"</span>
          </div>
          <div className="command-item">
            <span className="command-icon">❄️</span>
            <span>"冷冻/冷藏/常温"</span>
          </div>
          <div className="command-item">
            <span className="command-icon">🍜</span>
            <span>"饺子 300克"</span>
          </div>
        </div>
      </div>

      <style>{`
        .voice-control {
          background: white;
          border-radius: 12px;
          padding: 20px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        .voice-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 15px;
        }

        .voice-header h3 {
          margin: 0;
          font-size: 18px;
        }

        .voice-btn {
          padding: 10px 20px;
          border: none;
          border-radius: 20px;
          cursor: pointer;
          font-size: 14px;
          transition: all 0.3s ease;
          background: #e3f2fd;
          color: #1976d2;
        }

        .voice-btn:hover:not(:disabled) {
          background: #bbdefb;
        }

        .voice-btn.listening {
          background: #ffcdd2;
          color: #c62828;
        }

        .voice-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .pulse-animation {
          animation: pulse 1s infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }

        .voice-warning, .voice-error {
          padding: 10px 15px;
          border-radius: 8px;
          margin-bottom: 15px;
          font-size: 14px;
        }

        .voice-warning {
          background: #fff3e0;
          color: #e65100;
        }

        .voice-error {
          background: #ffebee;
          color: #c62828;
        }

        .voice-transcript {
          background: #f3e5f5;
          padding: 12px 15px;
          border-radius: 8px;
          margin-bottom: 15px;
        }

        .voice-transcript .label {
          color: #7b1fa2;
          font-size: 13px;
          margin-right: 5px;
        }

        .voice-transcript .text {
          color: #4a148c;
          font-weight: 500;
        }

        .voice-commands h4 {
          margin: 15px 0 10px;
          font-size: 14px;
          color: #666;
        }

        .commands-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 10px;
        }

        .command-item {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 12px;
          background: #f5f5f5;
          border-radius: 8px;
          font-size: 13px;
        }

        .command-icon {
          font-size: 16px;
        }
      `}</style>
    </div>
  );
};

export default VoiceControl;