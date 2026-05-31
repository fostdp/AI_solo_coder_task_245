import React, { useState, useEffect } from 'react';
import { MultiStageProgram, HeatingStage } from '../types';

interface MultiStageHeatingProps {
  onSelectProgram: (program: MultiStageProgram) => void;
  onUseProgram: (totalTime: number, stages: HeatingStage[]) => void;
}

const stageColors = [
  { name: '解冻', color: '#4fc3f7', icon: '❄️' },
  { name: '预热', color: '#81c784', icon: '🔥' },
  { name: '加热', color: '#ffb74d', icon: '⚡' },
  { name: '主烹饪', color: '#e57373', icon: '🔥' },
  { name: '焖烧', color: '#ba68c8', icon: '🌡️' },
  { name: '保温', color: '#9575cd', icon: '♨️' },
  { name: '静置', color: '#a1887f', icon: '⏱️' },
  { name: '均匀化', color: '#78909c', icon: '🔄' }
];

const MultiStageHeating: React.FC<MultiStageHeatingProps> = ({
  onSelectProgram, onUseProgram }) => {
  const [programs, setPrograms] = useState<MultiStageProgram[]>([]);
  const [selectedProgram, setSelectedProgram] = useState<MultiStageProgram | null>(null);
  const [customMode, setCustomMode] = useState(false);
  const [customStages, setCustomStages] = useState<HeatingStage[]>([
    { stage: 1, name: '阶段1', power: 500, time: 60, description: '自定义阶段' }
  ]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPrograms();
  }, []);

  const loadPrograms = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/multi-stage');
      if (response.ok) {
        const data = await response.json();
        setPrograms(data);
      }
    } catch (error) {
      console.error('加载程序失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getStageColor = (stageName: string) => {
    const match = stageColors.find(s => stageName.includes(s.name));
    return match || { color: '#90a4ae', icon: '⚙️' };
  };

  const selectProgram = (program: MultiStageProgram) => {
    setSelectedProgram(program);
    setCustomMode(false);
    onSelectProgram(program);
  };

  const applyProgram = (program: MultiStageProgram) => {
    onUseProgram(program.totalTime, program.stages);
  };

  const addStage = () => {
    if (customStages.length >= 6) return;
    const newStage: HeatingStage = {
      stage: customStages.length + 1,
      name: `阶段${customStages.length + 1}`,
      power: 500,
      time: 60,
      description: '自定义阶段'
    };
    setCustomStages([...customStages, newStage]);
  };

  const removeStage = (index: number) => {
    if (customStages.length <= 1) return;
    const updated = customStages.filter((_, i) => i !== index);
    setCustomStages(updated.map((s, i) => ({ ...s, stage: i + 1 })));
  };

  const updateStage = (index: number, field: keyof HeatingStage, value: string | number) => {
    const updated = [...customStages];
    (updated[index] as any)[field] = value;
    setCustomStages(updated);
  };

  const applyCustomProgram = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/multi-stage/custom', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stages: customStages })
      });

      if (response.ok) {
        const program = await response.json();
        onUseProgram(program.totalTime, program.stages);
      }
    } catch (error) {
      console.error('自定义程序失败:', error);
    }
  };

  const totalCustomTime = customStages.reduce((sum, s) => sum + s.time, 0);
  const avgCustomPower = Math.round(customStages.reduce((sum, s) => sum + s.power, 0) / customStages.length);

  if (loading) {
    return (
      <div className="multi-stage-loading">
        <div className="spinner">🔄</div>
        <span>加载中...</span>
      </div>
    );
  }

  return (
    <div className="multi-stage-heating">
      <div className="stage-header">
        <h3>⏰ 多段加热编程</h3>
        <button
          onClick={() => setCustomMode(!customMode)}
          className={`mode-toggle ${customMode ? 'active' : ''}`}
        >
          {customMode ? '📋 预设模式' : '✏️ 自定义'}
        </button>
      </div>

      {!customMode ? (
        <div className="programs-grid">
          {programs.map((program) => (
            <div
              key={program.name}
              className={`program-card ${selectedProgram?.name === program.name ? 'selected' : ''}`}
              onClick={() => selectProgram(program)}
            >
              <div className="program-info">
                <div className="program-name">{program.name}</div>
                <div className="program-meta">
                  <span>⏱️ {formatTime(program.totalTime)}</span>
                  <span>⚡ ~{program.avgPower}W</span>
                  <span>📊 {program.stages.length}段</span>
                </div>
              </div>
              <div className="program-stages">
                {program.stages.map(stage => {
                  const { color, icon } = getStageColor(stage.name);
                  return (
                    <div
                      key={stage.stage}
                      className="stage-tag"
                      style={{ borderLeftColor: color }}
                    >
                      <span className="stage-icon">{icon}</span>
                      <span className="stage-name">{stage.name}</span>
                      <span className="stage-time">{formatTime(stage.time)}s</span>
                    </div>
                  );
                })}
              </div>
              <button
                className="use-program-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  applyProgram(program);
                }}
              >
                ▶️ 使用此程序
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="custom-program">
          <h4>自定义加热程序</h4>
          <p className="hint">添加多个加热阶段，每个阶段可独立设置功率和时间</p>
          
          <div className="stages-list">
            {customStages.map((stage, index) => {
              const { color, icon } = getStageColor(stage.name);
              return (
                <div key={stage.stage} className="custom-stage" style={{ borderLeftColor: color }}>
                  <div className="stage-header-row">
                    <span className="stage-index">{stage.stage}</span>
                    <input
                      type="text"
                      value={stage.name}
                      onChange={(e) => updateStage(index, 'name', e.target.value)}
                      className="stage-name-input"
                      placeholder="阶段名称"
                    />
                    {customStages.length > 1 && (
                      <button
                        onClick={() => removeStage(index)}
                        className="remove-stage-btn"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                  
                  <div className="stage-controls">
                    <div className="control-group">
                      <label>功率 (W)</label>
                      <input
                        type="range"
                        min="0"
                        max="1000"
                        step="50"
                        value={stage.power}
                        onChange={(e) => updateStage(index, 'power', parseInt(e.target.value))}
                        className="power-slider"
                      />
                      <span className="power-value">{stage.power}W</span>
                    </div>
                    
                    <div className="control-group">
                      <label>时间 (秒)</label>
                      <input
                        type="number"
                        min="10"
                        max="600"
                        value={stage.time}
                        onChange={(e) => updateStage(index, 'time', parseInt(e.target.value))}
                        className="time-input"
                      />
                      <span className="time-formatted">{formatTime(stage.time)}</span>
                    </div>
                  </div>
                  
                  <input
                    type="text"
                    value={stage.description}
                    onChange={(e) => updateStage(index, 'description', e.target.value)}
                    className="stage-desc"
                    placeholder="阶段描述（可选）"
                  />
                </div>
              );
            })}
          </div>

          <div className="custom-controls">
            <button
              onClick={addStage}
              disabled={customStages.length >= 6}
              className="add-stage-btn"
            >
              ➕ 添加阶段 ({customStages.length}/6)
            </button>
          </div>

          <div className="custom-summary">
            <div className="summary-item">
              <span>总时间：</span>
              <span className="highlight">{formatTime(totalCustomTime)}</span>
            </div>
            <div className="summary-item">
              <span>平均功率：</span>
              <span className="highlight">{Math.round(avgCustomPower)}W</span>
            </div>
            <div className="summary-item">
              <span>阶段数：</span>
              <span className="highlight">{customStages.length}段</span>
            </div>
          </div>

          <button
            onClick={applyCustomProgram}
            className="apply-custom-btn"
          >
            ▶️ 应用自定义程序
          </button>
        </div>
      )}

      <style>{`
        .multi-stage-heating {
          background: white;
          border-radius: 12px;
          padding: 20px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        .multi-stage-loading {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 40px;
          color: #666;
        }

        .stage-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .stage-header h3 {
          margin: 0;
          font-size: 18px;
        }

        .mode-toggle {
          padding: 8px 16px;
          border: 2px solid #e0e0e0;
          border-radius: 20px;
          background: white;
          cursor: pointer;
          font-size: 13px;
          transition: all 0.2s;
        }

        .mode-toggle:hover {
          border-color: #4a90d9;
          color: #4a90d9;
        }

        .mode-toggle.active {
          background: #4a90d9;
          color: white;
          border-color: #4a90d9;
        }

        .programs-grid {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .program-card {
          border: 2px solid #e0e0e0;
          border-radius: 12px;
          padding: 16px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .program-card:hover {
          border-color: #4a90d9;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(74, 144, 217, 0.15);
        }

        .program-card.selected {
          border-color: #4a90d9;
          background: #f0f7ff;
        }

        .program-info {
          margin-bottom: 12px;
        }

        .program-name {
          font-size: 16px;
          font-weight: 600;
          margin-bottom: 8px;
        }

        .program-meta {
          display: flex;
          gap: 16px;
          font-size: 13px;
          color: #666;
        }

        .program-stages {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 12px;
        }

        .stage-tag {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 6px 10px;
          background: #f5f5f5;
          border-radius: 20px;
          font-size: 12px;
          border-left: 3px solid;
        }

        .stage-icon {
          font-size: 14px;
        }

        .stage-name {
          font-weight: 500;
        }

        .stage-time {
          color: #888;
        }

        .use-program-btn {
          width: 100%;
          padding: 10px;
          border: none;
          border-radius: 8px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          font-size: 14px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .use-program-btn:hover {
          transform: scale(1.02);
        }

        .custom-program h4 {
          margin: 0 0 8px;
          font-size: 15px;
        }

        .hint {
          font-size: 13px;
          color: #888;
          margin: 0 0 16px;
        }

        .stages-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-bottom: 16px;
        }

        .custom-stage {
          border: 2px solid #e0e0e0;
          border-radius: 10px;
          padding: 14px;
          border-left: 4px solid;
          background: #fafafa;
        }

        .stage-header-row {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 10px;
        }

        .stage-index {
          width: 24px;
          height: 24px;
          background: #4a90d9;
          color: white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          font-weight: 600;
        }

        .stage-name-input {
          flex: 1;
          padding: 6px 10px;
          border: 1px solid #ddd;
          border-radius: 6px;
          font-size: 14px;
        }

        .remove-stage-btn {
          width: 24px;
          height: 24px;
          border: none;
          border-radius: 50%;
          background: #ffcdd2;
          color: #c62828;
          cursor: pointer;
          font-size: 12px;
        }

        .stage-controls {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          margin-bottom: 10px;
        }

        .control-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .control-group label {
          font-size: 12px;
          color: #666;
        }

        .power-slider {
          width: 100%;
          cursor: pointer;
        }

        .power-value, .time-formatted {
          font-size: 13px;
          font-weight: 500;
          color: #4a90d9;
        }

        .time-input {
          padding: 6px 10px;
          border: 1px solid #ddd;
          border-radius: 6px;
          font-size: 14px;
          width: 80px;
        }

        .stage-desc {
          width: 100%;
          padding: 6px 10px;
          border: 1px solid #ddd;
          border-radius: 6px;
          font-size: 13px;
          background: white;
        }

        .custom-controls {
          margin-bottom: 16px;
        }

        .add-stage-btn {
          width: 100%;
          padding: 10px;
          border: 2px dashed #ccc;
          border-radius: 8px;
          background: white;
          cursor: pointer;
          font-size: 14px;
          color: #666;
          transition: all 0.2s;
        }

        .add-stage-btn:hover:not(:disabled) {
          border-color: #4a90d9;
          color: #4a90d9;
          background: #f5f9ff;
        }

        .add-stage-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .custom-summary {
          display: flex;
          justify-content: space-around;
          padding: 12px;
          background: #f5f5f5;
          border-radius: 8px;
          margin-bottom: 12px;
        }

        .summary-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
          font-size: 13px;
          color: #666;
        }

        .summary-item .highlight {
          font-weight: 600;
          color: #4a90d9;
          font-size: 15px;
        }

        .apply-custom-btn {
          width: 100%;
          padding: 12px;
          border: none;
          border-radius: 8px;
          background: linear-gradient(135deg, #2e7d32 0%, #1b5e20 100%);
          color: white;
          font-size: 15px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .apply-custom-btn:hover {
          transform: scale(1.02);
        }
      `}</style>
    </div>
  );
};

export default MultiStageHeating;