import { useState, useEffect, useCallback } from 'react';
import FoodTypeSelector from './components/FoodTypeSelector';
import Knob from './components/Knob';
import CountdownDisplay from './components/CountdownDisplay';
import ItemList from './components/ItemList';
import VoiceControl from './components/VoiceControl';
import FoodImageRecognition from './components/FoodImageRecognition';
import MultiStageHeating from './components/MultiStageHeating';
import DietSuggestion from './components/DietSuggestion';
import CompletionReminder from './components/CompletionReminder';
import { 
  FoodType, 
  HeatingResult, 
  HistoryItem, 
  WaterCategory,
  RecognizedFood,
  MultiStageProgram,
  HeatingStage
} from './types';

const API_BASE = '/api';

type FeatureTab = 'manual' | 'voice' | 'recognition' | 'multi-stage';

function App() {
  const [selectedType, setSelectedType] = useState<FoodType | null>(null);
  const [weight, setWeight] = useState(200);
  const [waterCategory, setWaterCategory] = useState<WaterCategory>('medium_water');
  const [calculation, setCalculation] = useState<HeatingResult | null>(null);
  const [isCountdownRunning, setIsCountdownRunning] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [favorites, setFavorites] = useState<HistoryItem[]>([]);
  const [activeTab, setActiveTab] = useState<'history' | 'favorites'>('history');
  
  const [activeFeature, setActiveFeature] = useState<FeatureTab>('manual');
  const [showCompletion, setShowCompletion] = useState(false);
  const [currentFoodName, setCurrentFoodName] = useState<string | null>(null);
  const [selectedProgram, setSelectedProgram] = useState<MultiStageProgram | null>(null);
  const [isMultiStageMode, setIsMultiStageMode] = useState(false);
  const [currentStages, setCurrentStages] = useState<HeatingStage[]>([]);
  const [currentStageIndex, setCurrentStageIndex] = useState(0);

  const fetchHistory = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/history`);
      const data = await res.json();
      setHistory(data);
    } catch (err) {
      console.error('Failed to fetch history:', err);
    }
  }, []);

  const fetchFavorites = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/favorites`);
      const data = await res.json();
      setFavorites(data);
    } catch (err) {
      console.error('Failed to fetch favorites:', err);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
    fetchFavorites();
  }, [fetchHistory, fetchFavorites]);

  useEffect(() => {
    if (!selectedType || isMultiStageMode) return;

    const calculate = async () => {
      try {
        const res = await fetch(
          `${API_BASE}/calculate?foodType=${selectedType}&weight=${weight}&waterCategory=${waterCategory}`
        );
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        setCalculation(data);
      } catch (err) {
        console.error('Calculation error:', err);
      }
    };

    const timer = setTimeout(calculate, 100);
    return () => clearTimeout(timer);
  }, [selectedType, weight, waterCategory, isMultiStageMode]);

  const saveToHistory = useCallback(async (result: HeatingResult) => {
    try {
      await fetch(`${API_BASE}/history`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          foodType: result.foodType,
          weight: result.weight,
          power: result.power,
          time: result.time,
          waterCategory: result.waterCategory,
          foodName: currentFoodName
        })
      });
      fetchHistory();
    } catch (err) {
      console.error('Failed to save history:', err);
    }
  }, [fetchHistory, currentFoodName]);

  const handleStartHeating = () => {
    if (calculation || (isMultiStageMode && currentStages.length > 0)) {
      setIsCountdownRunning(true);
      setCurrentStageIndex(0);
    }
  };

  const handleStopHeating = () => {
    setIsCountdownRunning(false);
    setCurrentStageIndex(0);
  };

  const handleHeatingComplete = () => {
    setIsCountdownRunning(false);
    setCurrentStageIndex(0);
    if (calculation) {
      saveToHistory(calculation);
    }
    setShowCompletion(true);
  };

  const handleDismissCompletion = () => {
    setShowCompletion(false);
    setCurrentFoodName(null);
  };

  const handleAddFavorite = async () => {
    if (!calculation) return;
    try {
      await fetch(`${API_BASE}/favorites`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          foodType: calculation.foodType,
          weight: calculation.weight,
          power: calculation.power,
          time: calculation.time,
          waterCategory: calculation.waterCategory,
          foodName: currentFoodName
        })
      });
      await fetchFavorites();
      alert('✅ 已添加到收藏！');
    } catch (err) {
      console.error('Failed to add favorite:', err);
    }
  };

  const handleDeleteHistory = async (id: number) => {
    try {
      await fetch(`${API_BASE}/history/${id}`, { method: 'DELETE' });
      setHistory(prev => prev.filter(item => item.id !== id));
    } catch (err) {
      console.error('Failed to delete history:', err);
    }
  };

  const handleDeleteFavorite = async (id: number) => {
    try {
      await fetch(`${API_BASE}/favorites/${id}`, { method: 'DELETE' });
      setFavorites(prev => prev.filter(item => item.id !== id));
    } catch (err) {
      console.error('Failed to delete favorite:', err);
    }
  };

  const handleAddFavoriteFromHistory = async (item: HistoryItem) => {
    try {
      await fetch(`${API_BASE}/favorites`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          foodType: item.foodType,
          weight: item.weight,
          power: item.power,
          time: item.time,
          waterCategory: item.waterCategory,
          foodName: item.foodName
        })
      });
      await fetchFavorites();
      alert('✅ 已添加到收藏！');
    } catch (err) {
      console.error('Failed to add favorite:', err);
    }
  };

  const handleApplyItem = (item: HistoryItem) => {
    setSelectedType(item.foodType);
    setWeight(item.weight);
    if (item.waterCategory) {
      setWaterCategory(item.waterCategory);
    }
    if (item.foodName) {
      setCurrentFoodName(item.foodName);
    }
    setActiveFeature('manual');
    setIsMultiStageMode(false);
  };

  const handleVoiceRecognize = (result: RecognizedFood) => {
    if (result.recognized && result.foodType && result.waterCategory) {
      setSelectedType(result.foodType);
      setWaterCategory(result.waterCategory);
      if (result.suggestedWeight) {
        setWeight(result.suggestedWeight);
      }
      if (result.foodName) {
        setCurrentFoodName(result.foodName);
      }
      setIsMultiStageMode(false);
      alert(`🎯 识别成功：${result.foodName}`);
    }
  };

  const handleImageRecognize = (result: RecognizedFood) => {
    if (result.recognized && result.foodType && result.waterCategory) {
      setSelectedType(result.foodType);
      setWaterCategory(result.waterCategory);
      if (result.suggestedWeight) {
        setWeight(result.suggestedWeight);
      }
      if (result.foodName) {
        setCurrentFoodName(result.foodName);
      }
      setIsMultiStageMode(false);
    }
  };

  const handleSelectProgram = (program: MultiStageProgram) => {
    setSelectedProgram(program);
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleUseProgram = (totalTime: number, stages: HeatingStage[]) => {
    setCurrentStages(stages);
    setIsMultiStageMode(true);
    setSelectedProgram(null);
    
    const mockCalculation: HeatingResult = {
      power: stages[0]?.power || 500,
      time: totalTime,
      foodType: selectedType || 'room_temp',
      weight: weight,
      waterCategory: waterCategory,
      waterCategoryName: '自定义程序',
      examples: [],
      formattedTime: formatTime(totalTime)
    };
    setCalculation(mockCalculation);
    
    setCurrentStageIndex(0);
    setActiveFeature('manual');
  };

  const getCurrentStage = () => {
    if (!isMultiStageMode || currentStages.length === 0) return null;
    return currentStages[currentStageIndex];
  };

  const featureTabs = [
    { id: 'manual' as FeatureTab, name: '🎛️ 手动设置', desc: '传统方式' },
    { id: 'voice' as FeatureTab, name: '🎤 语音控制', desc: '免手操作' },
    { id: 'recognition' as FeatureTab, name: '📷 智能识别', desc: 'AI识别' },
    { id: 'multi-stage' as FeatureTab, name: '⏰ 多段编程', desc: '专业加热' }
  ];

  return (
    <div className="app">
      <header className="header">
        <h1>🍲 智能微波炉助手</h1>
        <p className="subtitle">支持语音控制 · 智能识别 · 多段加热</p>
      </header>

      <div className="feature-tabs">
        {featureTabs.map(tab => (
          <button
            key={tab.id}
            className={`feature-tab ${activeFeature === tab.id ? 'active' : ''}`}
            onClick={() => setActiveFeature(tab.id)}
          >
            <span className="tab-name">{tab.name}</span>
            <span className="tab-desc">{tab.desc}</span>
          </button>
        ))}
      </div>

      <div className="main-content">
        {activeFeature === 'manual' && (
          <>
            <div className="control-panel">
              <h2 className="section-title">🎛️ 控制面板</h2>
              
              {isMultiStageMode && currentStages.length > 0 && (
                <div className="multi-stage-indicator">
                  <h4>📋 多段加热程序</h4>
                  <div className="stages-progress">
                    {currentStages.map((stage, index) => (
                      <div 
                        key={stage.stage}
                        className={`stage-indicator ${index === currentStageIndex ? 'current' : ''} ${index < currentStageIndex ? 'completed' : ''}`}
                      >
                        <span className="stage-num">{index + 1}</span>
                        <span className="stage-label">{stage.name}</span>
                        <span className="stage-power">{stage.power}W</span>
                        <span className="stage-time">{formatTime(stage.time)}s</span>
                      </div>
                    ))}
                  </div>
                  <button 
                    className="btn-exit-multi"
                    onClick={() => {
                      setIsMultiStageMode(false);
                      setCurrentStages([]);
                    }}
                  >
                    ✕ 退出多段模式
                  </button>
                </div>
              )}

              {!isMultiStageMode && (
                <>
                  <h3 style={{ marginBottom: '15px', opacity: 0.9 }}>选择食物类型</h3>
                  <FoodTypeSelector 
                    selectedType={selectedType} 
                    onSelect={setSelectedType}
                    selectedWaterCategory={waterCategory}
                    onWaterCategoryChange={setWaterCategory}
                  />

                  <h3 style={{ marginBottom: '15px', opacity: 0.9, marginTop: '20px' }}>调整重量</h3>
                  <Knob
                    min={10}
                    max={2000}
                    step={10}
                    value={weight}
                    onChange={setWeight}
                  />
                </>
              )}
            </div>

            <div className="display-panel">
              <h2 className="section-title">📊 加热建议</h2>
              
              {currentFoodName && (
                <div className="food-name-badge">
                  🍽️ 当前食物：<strong>{currentFoodName}</strong>
                </div>
              )}
              
              {selectedType && calculation ? (
                <>
                  <div className="calculation-result">
                    {!isMultiStageMode && (
                      <div className="result-item">
                        <span className="result-label">含水量</span>
                        <span className="result-value">{calculation.waterCategoryName}</span>
                      </div>
                    )}
                    <div className="result-item">
                      <span className="result-label">
                        {isMultiStageMode ? '当前功率' : '建议功率'}</span>
                      <span className="result-value">{calculation.power}W</span>
                    </div>
                    <div className="result-item">
                      <span className="result-label">建议时间</span>
                      <span className="result-value">{calculation.formattedTime}</span>
                    </div>
                    {!isMultiStageMode && (
                      <div className="result-item">
                        <span className="result-label">当前设置</span>
                        <span className="result-value">{calculation.weight}g</span>
                      </div>
                    )}
                  </div>

                  <div className="action-buttons">
                    <button 
                      className="btn btn-secondary" 
                      onClick={handleAddFavorite}
                    >
                      ⭐ 收藏
                    </button>
                  </div>

                  <CountdownDisplay
                    totalSeconds={calculation.time}
                    isRunning={isCountdownRunning}
                    onComplete={handleHeatingComplete}
                    onStart={handleStartHeating}
                    onStop={handleStopHeating}
                  />
                </>
              ) : (
                <div className="empty-state">
                  <p>👆 请先选择食物类型或使用其他功能</p>
                </div>
              )}
            </div>
          </>
        )}

        {activeFeature === 'voice' && (
          <div className="feature-panel full">
            <VoiceControl
              onRecognize={handleVoiceRecognize}
              onStartHeating={handleStartHeating}
              onStopHeating={handleStopHeating}
            />
            
            <div className="voice-tips">
              <h4>💡 语音命令示例</h4>
              <ul>
                <li>"饺子 300克" - 自动识别并设置参数</li>
                <li>"开始加热" - 启动倒计时</li>
                <li>"停止加热" - 暂停/停止</li>
              </ul>
            </div>
          </div>
        )}

        {activeFeature === 'recognition' && (
          <div className="feature-panel full">
            <FoodImageRecognition onRecognize={handleImageRecognize} />
            
            <div className="recognition-tips">
              <h4>💡 使用说明</h4>
              <ol>
                <li>上传食物照片（可选）</li>
                <li>选择照片中的食物特征</li>
                <li>点击"开始识别"获取推荐</li>
              </ol>
            </div>
          </div>
        )}

        {activeFeature === 'multi-stage' && (
          <div className="feature-panel full">
            <MultiStageHeating
              onSelectProgram={handleSelectProgram}
              onUseProgram={handleUseProgram}
            />
            
            <div className="multi-tips">
              <h4>💡 多段加热说明</h4>
              <ul>
                <li>预设程序：适合常见食材的最佳方案</li>
                <li>自定义程序：根据需求自由组合</li>
                <li>每个阶段独立设置功率和时间</li>
              </ul>
            </div>
          </div>
        )}
      </div>

      {selectedType && !isMultiStageMode && (
        <div className="diet-section">
          <DietSuggestion
            foodType={selectedType}
            waterCategory={waterCategory}
            weight={weight}
          />
        </div>
      )}

      <div className="history-section">
        <h2 className="section-title">📚 记录</h2>
        <div className="tabs">
          <button
            className={`tab-btn ${activeTab === 'history' ? 'active' : ''}`}
            onClick={() => setActiveTab('history')}
          >
            🕐 加热历史 ({history.length})
          </button>
          <button
            className={`tab-btn ${activeTab === 'favorites' ? 'active' : ''}`}
            onClick={() => setActiveTab('favorites')}
          >
            ⭐ 我的收藏 ({favorites.length})
          </button>
        </div>
        
        {activeTab === 'history' ? (
          <ItemList
            items={history}
            type="history"
            onDelete={handleDeleteHistory}
            onFavorite={handleAddFavoriteFromHistory}
            onApply={handleApplyItem}
          />
        ) : (
          <ItemList
            items={favorites}
            type="favorites"
            onDelete={handleDeleteFavorite}
            onApply={handleApplyItem}
          />
        )}
      </div>

      <CompletionReminder
        isVisible={showCompletion}
        onDismiss={handleDismissCompletion}
        foodName={currentFoodName || undefined}
        time={calculation?.time}
        power={calculation?.power}
      />

      <style>{`
        .app {
          max-width: 1200px;
          margin: 0 auto;
          padding: 20px;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }

        .header {
          text-align: center;
          margin-bottom: 20px;
        }

        .header h1 {
          margin: 0;
          font-size: 32px;
          color: #1976d2;
        }

        .subtitle {
          margin: 8px 0 0;
          color: #666;
          font-size: 14px;
        }

        .feature-tabs {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 10px;
          margin-bottom: 20px;
        }

        .feature-tab {
          padding: 15px;
          border: 2px solid #e0e0e0;
          border-radius: 12px;
          background: white;
          cursor: pointer;
          transition: all 0.3s ease;
          text-align: center;
        }

        .feature-tab:hover {
          border-color: #4a90d9;
          transform: translateY(-2px);
        }

        .feature-tab.active {
          border-color: #4a90d9;
          background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%);
        }

        .tab-name {
          display: block;
          font-size: 15px;
          font-weight: 600;
          color: #333;
        }

        .tab-desc {
          display: block;
          font-size: 12px;
          color: #888;
          margin-top: 4px;
        }

        .feature-tab.active .tab-name {
          color: #1976d2;
        }

        .main-content {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
          margin-bottom: 20px;
        }

        .feature-panel.full {
          grid-column: 1 / -1;
        }

        .control-panel, .display-panel {
          background: white;
          border-radius: 16px;
          padding: 24px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
        }

        .section-title {
          margin: 0 0 20px;
          font-size: 18px;
          color: #333;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .food-name-badge {
          background: linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%);
          padding: 10px 16px;
          border-radius: 20px;
          margin-bottom: 15px;
          font-size: 14px;
          color: #e65100;
          text-align: center;
        }

        .multi-stage-indicator {
          background: #f5f5f5;
          padding: 15px;
          border-radius: 12px;
          margin-bottom: 20px;
        }

        .multi-stage-indicator h4 {
          margin: 0 0 12px;
          font-size: 14px;
          color: #333;
        }

        .stages-progress {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 12px;
        }

        .stage-indicator {
          display: grid;
          grid-template-columns: 30px 1fr 80px 80px;
          align-items: center;
          gap: 10px;
          padding: 10px;
          background: white;
          border-radius: 8px;
          font-size: 13px;
        }

        .stage-indicator.current {
          background: #e3f2fd;
          border: 2px solid #1976d2;
        }

        .stage-indicator.completed {
          opacity: 0.6;
        }

        .stage-num {
          width: 24px;
          height: 24px;
          background: #90a4ae;
          color: white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          font-weight: 600;
        }

        .stage-indicator.current .stage-num {
          background: #1976d2;
        }

        .stage-indicator.completed .stage-num {
          background: #4caf50;
        }

        .stage-label {
          font-weight: 500;
        }

        .stage-power, .stage-time {
          color: #666;
          text-align: right;
        }

        .btn-exit-multi {
          width: 100%;
          padding: 8px 16px;
          border: 1px solid #ef9a9a;
          border-radius: 8px;
          background: white;
          color: #c62828;
          cursor: pointer;
          font-size: 13px;
          transition: all 0.2s;
        }

        .btn-exit-multi:hover {
          background: #ffebee;
        }

        .calculation-result {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          margin-bottom: 20px;
        }

        .result-item {
          background: #f5f5f5;
          padding: 16px;
          border-radius: 10px;
          text-align: center;
        }

        .result-label {
          display: block;
          font-size: 12px;
          color: #888;
          margin-bottom: 4px;
        }

        .result-value {
          display: block;
          font-size: 20px;
          font-weight: 700;
          color: #1976d2;
        }

        .action-buttons {
          display: flex;
          gap: 10px;
          margin-bottom: 20px;
        }

        .btn {
          flex: 1;
          padding: 12px 20px;
          border: none;
          border-radius: 10px;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .btn-secondary {
          background: linear-gradient(135deg, #ffc107 0%, #ffb300 100%);
          color: #856404;
        }

        .btn-secondary:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(255, 193, 7, 0.4);
        }

        .empty-state {
          text-align: center;
          padding: 60px 20px;
          color: #888;
        }

        .diet-section {
          margin-bottom: 20px;
        }

        .history-section {
          background: white;
          border-radius: 16px;
          padding: 24px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
        }

        .tabs {
          display: flex;
          gap: 10px;
          margin-bottom: 20px;
        }

        .tab-btn {
          padding: 10px 20px;
          border: 2px solid #e0e0e0;
          border-radius: 20px;
          background: white;
          cursor: pointer;
          font-size: 14px;
          font-weight: 500;
          transition: all 0.2s;
        }

        .tab-btn:hover {
          border-color: #4a90d9;
        }

        .tab-btn.active {
          background: #1976d2;
          color: white;
          border-color: #1976d2;
        }

        .voice-tips, .recognition-tips, .multi-tips {
          margin-top: 15px;
          background: #f5f5f5;
          padding: 15px;
          border-radius: 10px;
        }

        .voice-tips h4, .recognition-tips h4, .multi-tips h4 {
          margin: 0 0 10px;
          font-size: 14px;
          color: #333;
        }

        .voice-tips ul, .multi-tips ul {
          margin: 0;
          padding-left: 20px;
          font-size: 13px;
          color: #666;
        }

        .recognition-tips ol {
          margin: 0;
          padding-left: 20px;
          font-size: 13px;
          color: #666;
        }

        .voice-tips li, .recognition-tips li, .multi-tips li {
          margin-bottom: 5px;
        }

        @media (max-width: 768px) {
          .feature-tabs {
            grid-template-columns: repeat(2, 1fr);
          }

          .main-content {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}

export default App;
