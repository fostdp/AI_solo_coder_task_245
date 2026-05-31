import React from 'react';
import { FoodType, WaterCategory } from '../types';

interface FoodTypeSelectorProps {
  selectedType: FoodType | null;
  onSelect: (type: FoodType) => void;
  selectedWaterCategory: WaterCategory;
  onWaterCategoryChange: (category: WaterCategory) => void;
}

const foodTypes: { type: FoodType; name: string; examples: string[] }[] = [
  { type: 'frozen', name: '❄️ 冷冻', examples: ['冷冻饺子', '披萨', '肉类', '海鲜'] },
  { type: 'refrigerated', name: '🧊 冷藏', examples: ['便当', '蔬菜', '水果', '乳制品'] },
  { type: 'room_temp', name: '🌡️ 常温', examples: ['米饭', '馒头', '包子', '面条'] }
];

const waterCategories: { category: WaterCategory; name: string; icon: string; description: string }[] = [
  { category: 'high_water', name: '高水分', icon: '💧', description: '汤、粥、饺子等' },
  { category: 'medium_water', name: '中水分', icon: '💦', description: '便当、米饭、肉类等' },
  { category: 'low_water', name: '低水分', icon: '🍞', description: '面包、糕点、饼干等' }
];

const FoodTypeSelector: React.FC<FoodTypeSelectorProps> = ({ 
  selectedType, 
  onSelect,
  selectedWaterCategory,
  onWaterCategoryChange
}) => {
  return (
    <div className="food-type-selector">
      {foodTypes.map(({ type, name, examples }) => (
        <button
          key={type}
          className={`food-type-btn ${selectedType === type ? 'active' : ''}`}
          onClick={() => onSelect(type)}
        >
          <span className="food-type-name">{name}</span>
          <span className="food-type-examples">适用于: {examples.join('、')}</span>
        </button>
      ))}
      
      {selectedType && (
        <div style={{ marginTop: '10px' }}>
          <h4 style={{ marginBottom: '8px', opacity: 0.9 }}>含水量分类</h4>
          <div className="food-type-selector" style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {waterCategories.map(({ category, name, icon, description }) => (
              <button
                key={category}
                className={`food-type-btn ${selectedWaterCategory === category ? 'active' : ''}`}
                style={{ flex: 1, minWidth: '120px' }}
                onClick={() => onWaterCategoryChange(category)}
              >
                <span className="food-type-name">{icon} {name}</span>
                <span className="food-type-examples">{description}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default FoodTypeSelector;