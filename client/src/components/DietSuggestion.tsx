import React, { useState, useEffect } from 'react';
import { DietSuggestion as DietSuggestionType, FoodType, WaterCategory } from '../types';

interface DietSuggestionProps {
  foodType: FoodType;
  waterCategory: WaterCategory;
  weight: number;
}

const getFoodTypeLabel = (type: FoodType): string => {
  switch (type) {
    case 'frozen': return '冷冻';
    case 'refrigerated': return '冷藏';
    case 'room_temp': return '常温';
  }
};

const getWaterCategoryLabel = (category: WaterCategory): string => {
  switch (category) {
    case 'high_water': return '高水分';
    case 'medium_water': return '中水分';
    case 'low_water': return '低水分';
  }
};

const DietSuggestion: React.FC<DietSuggestionProps> = ({
  foodType,
  waterCategory,
  weight
}) => {
  const [suggestion, setSuggestion] = useState<DietSuggestionType | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadDietSuggestion();
  }, [foodType, waterCategory, weight]);

  const loadDietSuggestion = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `http://localhost:3001/api/diet/${foodType}/${waterCategory}?weight=${weight}`
      );
      if (response.ok) {
        const data = await response.json();
        setSuggestion(data);
      }
    } catch (error) {
      console.error('加载饮食建议失败:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="diet-suggestion">
        <div className="loading">
          <span className="spinner">🔄</span>
          <span>正在获取饮食建议...</span>
        </div>
        <style>{`
          .diet-suggestion .loading {
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 20px;
            justify-content: center;
          }
          .spinner {
            animation: spin 1s linear infinite;
          }
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (!suggestion) {
    return null;
  }

  return (
    <div className="diet-suggestion">
      <div className="diet-header">
        <h3>🍽️ 饮食建议</h3>
        <div className="diet-meta">
          <span className="meta-tag">{getFoodTypeLabel(foodType)}</span>
          <span className="meta-tag">{getWaterCategoryLabel(waterCategory)}</span>
          <span className="meta-tag">{weight}g</span>
        </div>
      </div>

      {suggestion.tags && suggestion.tags.length > 0 && (
        <div className="tags-section">
          {suggestion.tags.map((tag, index) => (
            <span key={index} className="diet-tag">
              🏷️ {tag}
            </span>
          ))}
        </div>
      )}

      {suggestion.estimatedNutrition && (
        <div className="nutrition-card">
          <h4>📊 估算营养成分</h4>
          <div className="nutrition-grid">
            <div className="nutrition-item">
              <span className="nutrition-value">{suggestion.estimatedNutrition.calories}</span>
              <span className="nutrition-label">热量</span>
            </div>
            <div className="nutrition-item">
              <span className="nutrition-value">{suggestion.estimatedNutrition.protein}</span>
              <span className="nutrition-label">蛋白质</span>
            </div>
            <div className="nutrition-item">
              <span className="nutrition-value">{suggestion.estimatedNutrition.carbs}</span>
              <span className="nutrition-label">碳水化合物</span>
            </div>
          </div>
        </div>
      )}

      {suggestion.suggestions && suggestion.suggestions.length > 0 && (
        <div className="suggestions-section">
          <h4>💡 加热建议</h4>
          <ul className="suggestions-list">
            {suggestion.suggestions.map((s, index) => (
              <li key={index}>
                <span className="suggestion-icon">✅</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {suggestion.warnings && suggestion.warnings.length > 0 && (
        <div className="warnings-section">
          <h4>⚠️ 注意事项</h4>
          <ul className="warnings-list">
            {suggestion.warnings.map((w, index) => (
              <li key={index}>
                <span className="warning-icon">⚠️</span>
                <span>{w}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <style>{`
        .diet-suggestion {
          background: white;
          border-radius: 12px;
          padding: 20px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        .diet-header {
          margin-bottom: 15px;
        }

        .diet-header h3 {
          margin: 0 0 10px;
          font-size: 18px;
        }

        .diet-meta {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }

        .meta-tag {
          padding: 4px 10px;
          background: #e3f2fd;
          color: #1976d2;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 500;
        }

        .tags-section {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          margin-bottom: 15px;
        }

        .diet-tag {
          padding: 6px 12px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border-radius: 15px;
          font-size: 12px;
        }

        .nutrition-card {
          background: linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%);
          border-radius: 10px;
          padding: 15px;
          margin-bottom: 15px;
        }

        .nutrition-card h4 {
          margin: 0 0 12px;
          font-size: 14px;
          color: #2e7d32;
        }

        .nutrition-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 10px;
        }

        .nutrition-item {
          text-align: center;
          background: white;
          padding: 10px;
          border-radius: 8px;
        }

        .nutrition-value {
          display: block;
          font-size: 16px;
          font-weight: 600;
          color: #2e7d32;
        }

        .nutrition-label {
          display: block;
          font-size: 11px;
          color: #666;
          margin-top: 4px;
        }

        .suggestions-section h4,
        .warnings-section h4 {
          margin: 0 0 10px;
          font-size: 14px;
          color: #333;
        }

        .suggestions-section {
          margin-bottom: 15px;
        }

        .warnings-section {
          background: #fff8e1;
          border-radius: 10px;
          padding: 12px;
        }

        .suggestions-list,
        .warnings-list {
          list-style: none;
          padding: 0;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .suggestions-list li,
        .warnings-list li {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          font-size: 13px;
          line-height: 1.5;
        }

        .suggestion-icon,
        .warning-icon {
          font-size: 14px;
          flex-shrink: 0;
        }

        .warnings-list li {
          color: #e65100;
        }
      `}</style>
    </div>
  );
};

export default DietSuggestion;