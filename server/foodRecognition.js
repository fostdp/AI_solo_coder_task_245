const foodDatabase = {
  frozen: {
    high_water: {
      keywords: ['饺子', '汤圆', '馄饨', '冷冻蔬菜', '海鲜', '鱼', '虾', '汤', '粥'],
      examples: ['冷冻饺子', '冷冻海鲜', '冷冻蔬菜', '汤圆']
    },
    medium_water: {
      keywords: ['披萨', '便当', '汉堡', '肉饼', '炒饭', '炒面', '肉类', '牛肉', '猪肉', '鸡肉'],
      examples: ['冷冻披萨', '冷冻便当', '汉堡肉饼']
    },
    low_water: {
      keywords: ['薯条', '鸡块', '炸鸡', '面包', '糕点', '饼干', '坚果'],
      examples: ['冷冻薯条', '炸鸡块', '冷冻面包']
    }
  },
  refrigerated: {
    high_water: {
      keywords: ['汤', '粥', '蔬菜', '水果', '牛奶', '酸奶', '豆腐', '豆浆'],
      examples: ['蔬菜汤', '水果沙拉', '牛奶']
    },
    medium_water: {
      keywords: ['便当', '米饭', '面条', '肉类', '海鲜', '鱼', '虾', '牛肉', '猪肉', '鸡肉'],
      examples: ['便当', '米饭', '炒面']
    },
    low_water: {
      keywords: ['面包', '馒头', '糕点', '饼干', '坚果', '奶酪', '黄油'],
      examples: ['面包', '馒头', '糕点']
    }
  },
  room_temp: {
    high_water: {
      keywords: ['米饭', '粥', '汤', '面条', '饺子', '包子'],
      examples: ['米饭', '面条', '粥']
    },
    medium_water: {
      keywords: ['包子', '饺子', '馒头', '便当', '炒饭', '炒面'],
      examples: ['包子', '饺子', '馒头']
    },
    low_water: {
      keywords: ['面包', '糕点', '饼干', '坚果', '薯片', '零食'],
      examples: ['面包', '饼干', '糕点']
    }
  }
};

const foodNames = {
  '饺子': { foodType: 'frozen', waterCategory: 'high_water', weight: 200 },
  '冷冻饺子': { foodType: 'frozen', waterCategory: 'high_water', weight: 300 },
  '汤圆': { foodType: 'frozen', waterCategory: 'high_water', weight: 150 },
  '披萨': { foodType: 'frozen', waterCategory: 'medium_water', weight: 350 },
  '冷冻披萨': { foodType: 'frozen', waterCategory: 'medium_water', weight: 400 },
  '便当': { foodType: 'refrigerated', waterCategory: 'medium_water', weight: 400 },
  '冷藏便当': { foodType: 'refrigerated', waterCategory: 'medium_water', weight: 400 },
  '米饭': { foodType: 'room_temp', waterCategory: 'high_water', weight: 200 },
  '面条': { foodType: 'room_temp', waterCategory: 'high_water', weight: 250 },
  '面包': { foodType: 'room_temp', waterCategory: 'low_water', weight: 100 },
  '馒头': { foodType: 'room_temp', waterCategory: 'medium_water', weight: 150 },
  '包子': { foodType: 'room_temp', waterCategory: 'medium_water', weight: 200 },
  '蔬菜': { foodType: 'refrigerated', waterCategory: 'high_water', weight: 300 },
  '水果': { foodType: 'refrigerated', waterCategory: 'high_water', weight: 250 },
  '汤': { foodType: 'refrigerated', waterCategory: 'high_water', weight: 300 },
  '粥': { foodType: 'refrigerated', waterCategory: 'high_water', weight: 250 },
  '牛奶': { foodType: 'refrigerated', waterCategory: 'high_water', weight: 250 },
  '鸡块': { foodType: 'frozen', waterCategory: 'low_water', weight: 200 },
  '薯条': { foodType: 'frozen', waterCategory: 'low_water', weight: 150 },
  '炸鸡': { foodType: 'frozen', waterCategory: 'low_water', weight: 250 },
  '肉类': { foodType: 'refrigerated', waterCategory: 'medium_water', weight: 250 },
  '牛肉': { foodType: 'refrigerated', waterCategory: 'medium_water', weight: 200 },
  '猪肉': { foodType: 'refrigerated', waterCategory: 'medium_water', weight: 200 },
  '鸡肉': { foodType: 'refrigerated', waterCategory: 'medium_water', weight: 200 },
  '海鲜': { foodType: 'frozen', waterCategory: 'high_water', weight: 200 },
  '鱼': { foodType: 'frozen', waterCategory: 'high_water', weight: 300 },
  '虾': { foodType: 'frozen', waterCategory: 'high_water', weight: 150 }
};

function recognizeFood(text) {
  const lowerText = text.toLowerCase();
  
  for (const [foodName, config] of Object.entries(foodNames)) {
    if (lowerText.includes(foodName)) {
      return {
        recognized: true,
        foodName: foodName,
        foodType: config.foodType,
        waterCategory: config.waterCategory,
        suggestedWeight: config.weight,
        confidence: 0.95
      };
    }
  }

  for (const [foodType, categories] of Object.entries(foodDatabase)) {
    for (const [waterCategory, config] of Object.entries(categories)) {
      for (const keyword of config.keywords) {
        if (lowerText.includes(keyword)) {
          return {
            recognized: true,
            foodName: keyword,
            foodType: foodType,
            waterCategory: waterCategory,
            suggestedWeight: 200,
            confidence: 0.8
          };
        }
      }
    }
  }

  if (lowerText.includes('冷冻') || lowerText.includes('冰')) {
    return {
      recognized: true,
      foodName: '冷冻食物',
      foodType: 'frozen',
      waterCategory: 'medium_water',
      suggestedWeight: 200,
      confidence: 0.6
    };
  }
  
  if (lowerText.includes('冷藏') || lowerText.includes('冰箱')) {
    return {
      recognized: true,
      foodName: '冷藏食物',
      foodType: 'refrigerated',
      waterCategory: 'medium_water',
      suggestedWeight: 200,
      confidence: 0.6
    };
  }

  return {
    recognized: false,
    foodName: null,
    foodType: null,
    waterCategory: null,
    suggestedWeight: null,
    confidence: 0
  };
}

const imageRecognitionKeywords = {
  'steamed': ['包子', '馒头', '饺子', '蒸饺'],
  'boiled': ['汤', '粥', '面条', '饺子'],
  'fried': ['炸鸡', '薯条', '鸡块', '油炸'],
  'white': ['米饭', '馒头', '面包', '包子'],
  'liquid': ['汤', '粥', '牛奶', '豆浆'],
  'green': ['蔬菜', '水果', '沙拉'],
  'yellow': ['面包', '糕点', '饼干', '炸鸡'],
  'red': ['肉类', '牛肉', '猪肉', '番茄']
};

function analyzeImageFeatures(features) {
  const results = [];
  
  if (features.includes('圆形')) {
    results.push({ food: '包子', score: 0.8 });
    results.push({ food: '馒头', score: 0.7 });
    results.push({ food: '披萨', score: 0.6 });
  }
  
  if (features.includes('汤汁') || features.includes('液体')) {
    results.push({ food: '汤', score: 0.9 });
    results.push({ food: '粥', score: 0.85 });
  }
  
  if (features.includes('金黄色') || features.includes('油炸')) {
    results.push({ food: '炸鸡', score: 0.85 });
    results.push({ food: '薯条', score: 0.8 });
  }
  
  if (features.includes('白色') || features.includes('米饭')) {
    results.push({ food: '米饭', score: 0.9 });
  }
  
  if (features.includes('绿色')) {
    results.push({ food: '蔬菜', score: 0.8 });
    results.push({ food: '水果', score: 0.7 });
  }

  if (results.length === 0) {
    results.push({ food: '便当', score: 0.5 });
  }

  results.sort((a, b) => b.score - a.score);
  
  const bestMatch = results[0];
  const recognized = recognizeFood(bestMatch.food);
  
  return {
    ...recognized,
    recognized: true,
    confidence: bestMatch.score,
    alternatives: results.slice(1, 3)
  };
}

module.exports = {
  recognizeFood,
  analyzeImageFeatures,
  foodNames,
  foodDatabase
};