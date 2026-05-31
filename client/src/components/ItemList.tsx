import React from 'react';
import { FoodType, HistoryItem } from '../types';

interface ItemListProps {
  items: HistoryItem[];
  type: 'history' | 'favorites';
  onDelete: (id: number) => void;
  onFavorite?: (item: HistoryItem) => void;
  onApply: (item: HistoryItem) => void;
}

const foodTypeNames: Record<FoodType, string> = {
  frozen: '❄️ 冷冻',
  refrigerated: '🧊 冷藏',
  room_temp: '🌡️ 常温'
};

const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}分${secs}秒`;
};

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr);
  return date.toLocaleString('zh-CN');
};

const ItemList: React.FC<ItemListProps> = ({ items, type, onDelete, onFavorite, onApply }) => {
  if (items.length === 0) {
    return (
      <div className="empty-state">
        <p>{type === 'history' ? '暂无加热历史' : '暂无收藏'}</p>
      </div>
    );
  }

  return (
    <div className="history-list">
      {items.map((item) => (
        <div key={item.id} className="history-item">
          <div className="history-info">
            <div className="history-type">
              {foodTypeNames[item.foodType]}
              {item.foodName && ` - ${item.foodName}`}
            </div>
            <div className="history-details">
              {item.weight}g | {item.power}W | {formatTime(item.time)}
            </div>
            <div className="history-time">{formatDate(item.createdAt)}</div>
          </div>
          <div className="history-actions">
            {type === 'history' && onFavorite && (
              <button 
                className="icon-btn" 
                onClick={() => onFavorite(item)}
                title="添加收藏"
              >
                ⭐
              </button>
            )}
            <button 
              className="icon-btn" 
              onClick={() => onApply(item)}
              title="使用此设置"
            >
              📋
            </button>
            <button 
              className="icon-btn delete" 
              onClick={() => onDelete(item.id)}
              title="删除"
            >
              🗑️
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ItemList;