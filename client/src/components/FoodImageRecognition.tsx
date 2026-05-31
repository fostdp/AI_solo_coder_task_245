import React, { useState, useRef } from 'react';
import { RecognizedFood } from '../types';

interface FoodImageRecognitionProps {
  onRecognize: (result: RecognizedFood) => void;
}

const featureOptions = [
  { value: '圆形', label: '🍙 圆形（包子、馒头）', icon: '⭕' },
  { value: '液体', label: '🥣 液体/汤汁', icon: '💧' },
  { value: '白色', label: '🍚 白色食物', icon: '⚪' },
  { value: '绿色', label: '🥗 绿色蔬菜', icon: '🟢' },
  { value: '金黄色', label: '🍗 金黄色（油炸）', icon: '🟡' },
  { value: '红色', label: '🍖 红色肉类', icon: '🔴' },
  { value: '米饭', label: '🍚 米饭类', icon: '🍚' },
  { value: '油炸', label: '🍟 油炸食物', icon: '🔥' }
];

const FoodImageRecognition: React.FC<FoodImageRecognitionProps> = ({ onRecognize }) => {
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<RecognizedFood | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const toggleFeature = (feature: string) => {
    setSelectedFeatures(prev => 
      prev.includes(feature) 
        ? prev.filter(f => f !== feature)
        : [...prev, feature]
    );
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setPreviewImage(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeImage = async () => {
    if (selectedFeatures.length === 0) {
      alert('请选择至少一个食物特征');
      return;
    }

    setIsAnalyzing(true);
    setResult(null);

    try {
      const response = await fetch('http://localhost:3001/api/recognize/food', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ features: selectedFeatures })
      });

      if (response.ok) {
        const data = await response.json();
        setResult(data);
        onRecognize(data);
      }
    } catch (error) {
      console.error('识别失败:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const clearAll = () => {
    setSelectedFeatures([]);
    setResult(null);
    setPreviewImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const applyRecommendation = () => {
    if (result && result.recognized) {
      onRecognize(result);
    }
  };

  const getCardClass = () => {
    if (!result) return 'result-card';
    return result.recognized ? 'result-card success' : 'result-card error';
  };

  const getFoodTypeLabel = () => {
    if (!result?.foodType) return '';
    switch (result.foodType) {
      case 'frozen': return '冷冻';
      case 'refrigerated': return '冷藏';
      case 'room_temp': return '常温';
    }
  };

  const getWaterLabel = () => {
    if (!result?.waterCategory) return '';
    switch (result.waterCategory) {
      case 'high_water': return '高水分';
      case 'medium_water': return '中水分';
      case 'low_water': return '低水分';
    }
  };

  return (
    <div className="food-recognition">
      <div className="recognition-header">
        <h3>📷 智能食物识别</h3>
        <button onClick={clearAll} className="clear-btn">
          🔄 重置
        </button>
      </div>

      <div className="upload-section">
        <h4>1. 上传食物照片（可选）</h4>
        <div 
          className="upload-area"
          onClick={() => fileInputRef.current?.click()}
        >
          {previewImage ? (
            <img src={previewImage} alt="食物预览" className="preview-image" />
          ) : (
            <div className="upload-placeholder">
              <span className="upload-icon">📸</span>
              <span>点击上传食物照片</span>
              <small>（模拟AI识别功能）</small>
            </div>
          )}
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          style={{ display: 'none' }}
        />
      </div>

      <div className="features-section">
        <h4>2. 选择食物特征</h4>
        <p className="hint">根据照片特征帮助AI更准确识别</p>
        <div className="features-grid">
          {featureOptions.map(option => (
            <button
              key={option.value}
              onClick={() => toggleFeature(option.value)}
              className={`feature-btn ${selectedFeatures.includes(option.value) ? 'selected' : ''}`}
            >
              <span className="feature-icon">{option.icon}</span>
              <span>{option.label}</span>
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={analyzeImage}
        disabled={isAnalyzing || selectedFeatures.length === 0}
        className="analyze-btn"
      >
        {isAnalyzing ? (
          <>
            <span className="spinner">🔄</span>
            正在识别中...
          </>
        ) : (
          <>
            <span>🔍 开始识别</span>
          </>
        )}
      </button>

      {result && (
        <div className={getCardClass()}>
          {result.recognized ? (
            <>
              <div className="result-header">
              ✅ 识别成功</div>
              <div className="result-content">
                <div className="food-info">
                  <div className="food-name">
                    <span className="label">食物名称：</span>
                    <span className="value">{result.foodName}</span>
                  </div>
                  <div className="confidence">
                    <span className="label">置信度：</span>
                    <span className="value">{(result.confidence * 100).toFixed(0)}%</span>
                  </div>
                  <div className="food-type">
                    <span className="label">类型：</span>
                    <span className="value">{getFoodTypeLabel()}</span>
                  </div>
                  <div className="water-category">
                    <span className="label">含水量：</span>
                    <span className="value">{getWaterLabel()}</span>
                  </div>
                  <div className="suggested-weight">
                    <span className="label">建议重量：</span>
                    <span className="value">{result.suggestedWeight}g</span>
                  </div>
                </div>

                {result.suggestedHeating && (
                  <div className="heating-suggestion">
                    <h5>🔥 建议加热参数</h5>
                    <div className="heating-params">
                      <span className="param">⏱️ {result.suggestedHeating.formattedTime}</span>
                      <span className="param">⚡ {result.suggestedHeating.power}W</span>
                    </div>
                  </div>
                )}

                {result.alternatives && result.alternatives.length > 0 && (
                  <div className="alternatives">
                    <h5>🔄 其他可能</h5>
                    <div className="alt-list">
                      {result.alternatives.map((alt, index) => (
                        <span key={index} className="alt-item">
                          {alt.food} ({(alt.score * 100).toFixed(0)}%)
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <button onClick={applyRecommendation} className="apply-btn">
                ✅ 应用此推荐
              </button>
            </>
          ) : (
            <div className="no-result">
              ❌ 未能识别，请手动选择食物类型
            </div>
          )}
        </div>
      )}

      <style>{`
        .food-recognition {
          background: white;
          border-radius: 12px;
          padding: 20px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        .recognition-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .recognition-header h3 {
          margin: 0;
          font-size: 18px;
        }

        .clear-btn {
          padding: 6px 12px;
          border: none;
          border-radius: 15px;
          background: #f5f5f5;
          cursor: pointer;
          font-size: 12px;
          transition: background 0.2s;
        }

        .clear-btn:hover {
          background: #e0e0e0;
        }

        .upload-section, .features-section {
          margin-bottom: 20px;
        }

        .upload-section h4, .features-section h4 {
          margin: 0 0 10px;
          font-size: 14px;
          color: #333;
        }

        .hint {
          font-size: 12px;
          color: #888;
          margin: 0 0 12px;
        }

        .upload-area {
          border: 2px dashed #ccc;
          border-radius: 12px;
          padding: 30px;
          text-align: center;
          cursor: pointer;
          transition: all 0.3s;
        }

        .upload-area:hover {
          border-color: #4a90d9;
          background: #f5f9ff;
        }

        .upload-placeholder {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .upload-icon {
          font-size: 40px;
        }

        .preview-image {
          max-width: 200px;
          max-height: 150px;
          border-radius: 8px;
        }

        .features-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 8px;
        }

        .feature-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 12px;
          border: 2px solid #e0e0e0;
          border-radius: 8px;
          background: white;
          cursor: pointer;
          transition: all 0.2s;
          font-size: 13px;
        }

        .feature-btn:hover {
          border-color: #4a90d9;
          background: #f5f9ff;
        }

        .feature-btn.selected {
          border-color: #4a90d9;
          background: #4a90d9;
          color: white;
        }

        .feature-icon {
          font-size: 16px;
        }

        .analyze-btn {
          width: 100%;
          padding: 12px;
          border: none;
          border-radius: 8px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          font-size: 15px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.3s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .analyze-btn:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
        }

        .analyze-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .spinner {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .result-card {
          margin-top: 20px;
          border-radius: 12px;
          padding: 16px;
        }

        .result-card.success {
          background: #e8f5e9;
          border: 1px solid #a5d6a7;
        }

        .result-card.error {
          background: #ffebee;
          border: 1px solid #ef9a9a;
        }

        .result-header {
          font-weight: 600;
          margin-bottom: 12px;
          font-size: 15px;
        }

        .food-info {
          display: flex;
          flex-direction: column;
          gap: 6px;
          margin-bottom: 12px;
        }

        .food-name, .confidence, .food-type, .water-category, .suggested-weight {
          display: flex;
          justify-content: space-between;
          font-size: 13px;
        }

        .food-info .label {
          color: #666;
        }

        .food-info .value {
          font-weight: 500;
          color: #2e7d32;
        }

        .heating-suggestion, .alternatives {
          background: rgba(255, 255, 255, 0.5);
          border-radius: 8px;
          padding: 10px;
          margin-top: 10px;
        }

        .heating-suggestion h5, .alternatives h5 {
          margin: 0 0 8px;
          font-size: 13px;
        }

        .heating-params {
          display: flex;
          gap: 16px;
          font-size: 14px;
          font-weight: 500;
        }

        .param {
          background: #fff;
          padding: 4px 10px;
          border-radius: 12px;
        }

        .alt-list {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }

        .alt-item {
          background: white;
          padding: 4px 10px;
          border-radius: 12px;
          font-size: 12px;
        }

        .apply-btn {
          width: 100%;
          margin-top: 12px;
          padding: 10px;
          border: none;
          border-radius: 8px;
          background: #2e7d32;
          color: white;
          cursor: pointer;
          font-size: 14px;
          transition: background 0.2s;
        }

        .apply-btn:hover {
          background: #1b5e20;
        }

        .no-result {
          text-align: center;
          padding: 20px;
          color: #c62828;
        }
      `}</style>
    </div>
  );
};

export default FoodImageRecognition;