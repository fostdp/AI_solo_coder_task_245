const dietDatabase = {
  frozen: {
    high_water: {
      tags: ['低热量', '高纤维', '易消化'],
      suggestions: [
        '这类食物水分充足，加热后口感更佳',
        '建议搭配新鲜蔬菜食用',
        '注意观察是否完全解冻'
      ],
      warnings: [
        '确保内部温度达到75°C以上',
        '汤类食物注意防止溢出'
      ],
      nutrition: {
        calories: '150-250 kcal/100g',
        protein: '5-15g/100g',
        carbs: '10-30g/100g'
      }
    },
    medium_water: {
      tags: ['均衡营养', '饱腹感强'],
      suggestions: [
        '解冻后再加热效果更好',
        '可搭配米饭或面包',
        '建议添加少许水分防止干燥'
      ],
      warnings: [
        '肉类确保内部完全熟透',
        '注意观察加热均匀性'
      ],
      nutrition: {
        calories: '200-350 kcal/100g',
        protein: '15-25g/100g',
        carbs: '15-35g/100g'
      }
    },
    low_water: {
      tags: ['高热量', '香脆口感'],
      suggestions: [
        '建议使用较低功率避免外焦里生',
        '油炸食品建议搭配蔬菜沙拉',
        '可加盖保鲜膜保持水分'
      ],
      warnings: [
        '高热量，建议适量食用',
        '注意油脂可能飞溅'
      ],
      nutrition: {
        calories: '300-500 kcal/100g',
        protein: '5-20g/100g',
        carbs: '30-50g/100g'
      }
    }
  },
  refrigerated: {
    high_water: {
      tags: ['新鲜', '低热量', '维生素丰富'],
      suggestions: [
        '蔬菜建议短时间加热保留营养',
        '水果建议常温食用',
        '汤类可以适当延长加热时间'
      ],
      warnings: [
        '牛奶类注意不要煮沸溢出',
        '豆腐类加热时间不宜过长'
      ],
      nutrition: {
        calories: '50-200 kcal/100g',
        protein: '3-15g/100g',
        carbs: '5-20g/100g'
      }
    },
    medium_water: {
      tags: ['家常', '营养均衡'],
      suggestions: [
        '便当建议搅拌均匀后加热',
        '肉类可加盖防止干燥',
        '米饭建议喷少许水'
      ],
      warnings: [
        '确保中心温度达标',
        '注意存储时间不要过长'
      ],
      nutrition: {
        calories: '150-300 kcal/100g',
        protein: '10-25g/100g',
        carbs: '15-35g/100g'
      }
    },
    low_water: {
      tags: ['面点', '方便'],
      suggestions: [
        '面包可喷少许水保持松软',
        '糕点建议短时间加热',
        '奶酪类注意不要过热'
      ],
      warnings: [
        '糕点类含糖量较高',
        '注意控制食用量'
      ],
      nutrition: {
        calories: '250-450 kcal/100g',
        protein: '5-15g/100g',
        carbs: '40-60g/100g'
      }
    }
  },
  room_temp: {
    high_water: {
      tags: ['主食', '碳水化合物'],
      suggestions: [
        '米饭建议喷少许水',
        '粥可以适当延长加热时间',
        '面条注意不要加热过久'
      ],
      warnings: [
        '注意存储条件',
        '常温放置不要超过2小时'
      ],
      nutrition: {
        calories: '100-200 kcal/100g',
        protein: '3-8g/100g',
        carbs: '20-40g/100g'
      }
    },
    medium_water: {
      tags: ['面点', '家常'],
      suggestions: [
        '包子/饺子可加盖加热',
        '馒头建议底部放少许水',
        '可搭配汤类食用'
      ],
      warnings: [
        '确保加热均匀',
        '注意防止底部焦糊'
      ],
      nutrition: {
        calories: '150-250 kcal/100g',
        protein: '5-12g/100g',
        carbs: '25-45g/100g'
      }
    },
    low_water: {
      tags: ['零食', '休闲'],
      suggestions: [
        '面包建议短时间加热',
        '饼干类可以不用加热',
        '可搭配牛奶或咖啡'
      ],
      warnings: [
        '零食类注意控制热量',
        '建议搭配水果均衡营养'
      ],
      nutrition: {
        calories: '300-500 kcal/100g',
        protein: '5-10g/100g',
        carbs: '50-70g/100g'
      }
    }
  }
};

const multiStagePrograms = {
  '解冻加热': [
    { stage: 1, name: '解冻', power: 200, time: 120, description: '低功率缓慢解冻' },
    { stage: 2, name: '加热', power: 600, time: 60, description: '中功率加热核心' },
    { stage: 3, name: '保温', power: 100, time: 30, description: '低温保温入味' }
  ],
  '深度烹饪': [
    { stage: 1, name: '预热', power: 300, time: 60, description: '温和预热' },
    { stage: 2, name: '主烹饪', power: 700, time: 180, description: '高功率主烹饪' },
    { stage: 3, name: '焖烧', power: 200, time: 60, description: '低功率焖烧' },
    { stage: 4, name: '静置', power: 0, time: 30, description: '让热量均匀分布' }
  ],
  '精致加热': [
    { stage: 1, name: '快速加热', power: 800, time: 30, description: '快速提升温度' },
    { stage: 2, name: '均匀加热', power: 500, time: 45, description: '中功率均匀加热' },
    { stage: 3, name: '表面处理', power: 700, time: 20, description: '高功率表面处理' }
  ],
  '节能模式': [
    { stage: 1, name: '节能加热', power: 400, time: 120, description: '低功率长时加热' },
    { stage: 2, name: '保温', power: 100, time: 60, description: '持续保温' }
  ],
  '快速解冻': [
    { stage: 1, name: '快速解冻', power: 500, time: 60, description: '中等功率解冻' },
    { stage: 2, name: '均匀化', power: 200, time: 30, description: '让温度均匀' }
  ]
};

function getDietSuggestion(foodType, waterCategory, weight = 200) {
  const category = dietDatabase[foodType]?.[waterCategory];
  
  if (!category) {
    return {
      tags: ['通用'],
      suggestions: ['根据食物类型选择合适的加热参数'],
      warnings: ['注意观察加热状态'],
      nutrition: {
        calories: '未知',
        protein: '未知',
        carbs: '未知'
      }
    };
  }

  const weightFactor = weight / 100;
  
  return {
    ...category,
    estimatedNutrition: {
      calories: Math.round(parseFloat(category.nutrition.calories) * weightFactor) + ' kcal',
      protein: Math.round(parseFloat(category.nutrition.protein) * weightFactor) + 'g',
      carbs: Math.round(parseFloat(category.nutrition.carbs) * weightFactor) + 'g'
    }
  };
}

function getMultiStageProgram(name) {
  return multiStagePrograms[name] || null;
}

function getAllMultiStagePrograms() {
  return Object.entries(multiStagePrograms).map(([name, stages]) => ({
    name,
    stages,
    totalTime: stages.reduce((sum, s) => sum + s.time, 0),
    avgPower: Math.round(stages.reduce((sum, s) => sum + s.power, 0) / stages.length)
  }));
}

function generateCustomProgram(userStages) {
  return userStages.map((stage, index) => ({
    stage: index + 1,
    name: stage.name || `阶段${index + 1}`,
    power: Math.min(1000, Math.max(0, stage.power || 500)),
    time: Math.min(600, Math.max(10, stage.time || 60)),
    description: stage.description || '自定义阶段'
  }));
}

module.exports = {
  dietDatabase,
  multiStagePrograms,
  getDietSuggestion,
  getMultiStageProgram,
  getAllMultiStagePrograms,
  generateCustomProgram
};