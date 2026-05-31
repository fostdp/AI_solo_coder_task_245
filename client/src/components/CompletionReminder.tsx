import React, { useState, useEffect, useCallback } from 'react';

interface CompletionReminderProps {
  isVisible: boolean;
  onDismiss: () => void;
  foodName?: string;
  time?: number;
  power?: number;
}

const CompletionReminder: React.FC<CompletionReminderProps> = ({
  isVisible,
  onDismiss,
  foodName,
  time,
  power
}) => {
  const [notificationPermission, setNotificationPermission] = useState<'granted' | 'denied' | 'default'>('default');
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if ('Notification' in window) {
      setNotificationPermission(Notification.permission as any);
    }
  }, []);

  const requestNotificationPermission = useCallback(async () => {
    if ('Notification' in window && Notification.permission === 'default') {
      const permission = await Notification.requestPermission();
      setNotificationPermission(permission as any);
    }
  }, []);

  const speakCompletion = useCallback(() => {
    if ('speechSynthesis' in window) {
      const message = `加热完成！${foodName ? foodName + '已' : ''}完成加热，用时${time || 0}秒。请小心取出。`;
      const utterance = new SpeechSynthesisUtterance(message);
      utterance.lang = 'zh-CN';
      utterance.rate = 0.9;
      utterance.pitch = 1;
      
      setIsPlaying(true);
      utterance.onend = () => setIsPlaying(false);
      
      window.speechSynthesis.speak(utterance);
    }
  }, [foodName, time]);

  const showNotification = useCallback(() => {
    if ('Notification' in window && Notification.permission === 'granted') {
      const title = '🍽️ 加热完成！';
      const body = foodName 
        ? `${foodName} 已完成加热（${time}秒 / ${power}W）` 
        : `食物已完成加热（${time || 0}秒）`;
      
      new Notification(title, {
        body,
        icon: '🔥',
        vibrate: [200, 100, 200]
      });
    }
  }, [foodName, time, power]);

  useEffect(() => {
    if (isVisible) {
      speakCompletion();
      showNotification();
      
      const interval = setInterval(() => {
        if (notificationPermission === 'granted') {
          showNotification();
        }
        if ('speechSynthesis' in window && !window.speechSynthesis.speaking) {
          speakCompletion();
        }
      }, 5000);
      
      return () => clearInterval(interval);
    }
  }, [isVisible, speakCompletion, showNotification, notificationPermission]);

  if (!isVisible) return null;

  return (
    <div className="completion-overlay">
      <div className="completion-modal">
        <div className="completion-icon">🎉</div>
        <h2 className="completion-title">加热完成！</h2>
        
        {foodName && (
          <div className="completion-food">
            <span className="food-label">食物：</span>
            <span className="food-name">{foodName}</span>
          </div>
        )}
        
        {time && (
          <div className="completion-stats">
            <div className="stat-item">
              <span className="stat-value">{time}s</span>
              <span className="stat-label">用时</span>
            </div>
            {power && (
              <div className="stat-item">
                <span className="stat-value">{power}W</span>
                <span className="stat-label">功率</span>
              </div>
            )}
          </div>
        )}

        <div className="completion-tips">
          <p>⚠️ 温馨提示：</p>
          <ul>
            <li>小心食物和容器烫手</li>
            <li>建议等待30秒后取出</li>
            <li>可轻轻搅拌确保温度均匀</li>
          </ul>
        </div>

        <div className="completion-actions">
          <button
            onClick={() => {
              if (notificationPermission === 'default') {
                requestNotificationPermission();
              }
            }}
            className="action-btn secondary"
            style={{ display: notificationPermission === 'default' ? 'flex' : 'none' }}
          >
            🔔 开启通知提醒
          </button>
          
          <button
            onClick={speakCompletion}
            disabled={isPlaying}
            className="action-btn secondary"
          >
            {isPlaying ? '🔊 正在播报...' : '🔊 再次提醒'}
          </button>
          
          <button
            onClick={onDismiss}
            className="action-btn primary"
          >
            ✅ 知道了
          </button>
        </div>
      </div>

      <style>{`
        .completion-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.7);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          animation: fadeIn 0.3s ease;
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .completion-modal {
          background: linear-gradient(135deg, #fff9e6 0%, #fff3cd 100%);
          border-radius: 20px;
          padding: 30px;
          max-width: 400px;
          width: 90%;
          text-align: center;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
          animation: slideUp 0.4s ease;
          border: 3px solid #ffc107;
        }

        @keyframes slideUp {
          from {
            transform: translateY(50px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }

        .completion-icon {
          font-size: 60px;
          margin-bottom: 15px;
          animation: bounce 1s infinite;
        }

        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }

        .completion-title {
          font-size: 28px;
          color: #856404;
          margin: 0 0 15px;
          font-weight: 700;
        }

        .completion-food {
          background: white;
          padding: 10px 20px;
          border-radius: 25px;
          margin-bottom: 15px;
          display: inline-block;
        }

        .food-label {
          color: #888;
          font-size: 14px;
        }

        .food-name {
          font-weight: 600;
          color: #856404;
          margin-left: 5px;
          font-size: 16px;
        }

        .completion-stats {
          display: flex;
          justify-content: center;
          gap: 30px;
          margin-bottom: 20px;
        }

        .stat-item {
          display: flex;
          flex-direction: column;
          background: white;
          padding: 10px 20px;
          border-radius: 12px;
        }

        .stat-value {
          font-size: 24px;
          font-weight: 700;
          color: #e65100;
        }

        .stat-label {
          font-size: 12px;
          color: #888;
          margin-top: 2px;
        }

        .completion-tips {
          background: rgba(255, 255, 255, 0.7);
          padding: 15px;
          border-radius: 12px;
          margin-bottom: 20px;
          text-align: left;
        }

        .completion-tips p {
          margin: 0 0 8px;
          font-weight: 600;
          color: #856404;
          font-size: 14px;
        }

        .completion-tips ul {
          margin: 0;
          padding-left: 20px;
          font-size: 13px;
          color: #666;
        }

        .completion-tips li {
          margin-bottom: 4px;
        }

        .completion-actions {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .action-btn {
          padding: 14px 20px;
          border: none;
          border-radius: 10px;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .action-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .action-btn.primary {
          background: linear-gradient(135deg, #4caf50 0%, #45a049 100%);
          color: white;
        }

        .action-btn.primary:hover {
          transform: scale(1.02);
          box-shadow: 0 4px 12px rgba(76, 175, 80, 0.4);
        }

        .action-btn.secondary {
          background: white;
          color: #666;
          border: 2px solid #e0e0e0;
        }

        .action-btn.secondary:hover:not(:disabled) {
          border-color: #4a90d9;
          color: #4a90d9;
        }
      `}</style>
    </div>
  );
};

export default CompletionReminder;