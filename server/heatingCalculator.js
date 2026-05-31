const foodDatabase = {
  frozen: {
    baseTime: 0.45,
    power: 800,
    multiplier: 2.0,
    categories: {
      high_water: {
        name: '高水分',
        waterMultiplier: 1.3,
        examples: ['冷冻饺子', '汤圆', '冷冻包子', '冷冻海鲜', '冷冻蔬菜']
      },
      medium_water: {
        name: '中水分',
        waterMultiplier: 1.0,
        examples: ['披萨', '冷冻便当', '冷冻肉类', '汉堡肉饼']
      },
      low_water: {
        name: '低水分',
        waterMultiplier: 0.7,
        examples: ['冷冻薯条', '鸡块', '炸鸡块', '冷冻面包']
      }
    }
  },
  refrigerated: {
    baseTime: 0.25,
    power: 600,
    multiplier: 1.5,
    categories: {
      high_water: {
        name: '高水分',
        waterMultiplier: 1.2,
        examples: ['汤类', '粥', '蔬菜', '水果', '乳制品']
      },
      medium_water: {
        name: '中水分',
        waterMultiplier: 1.0,
        examples: ['便当', '米饭', '面条', '肉类', '海鲜']
      },
      low_water: {
        name: '低水分',
        waterMultiplier: 0.6,
        examples: ['面包', '馒头', '糕点', '坚果']
      }
    }
  },
  room_temp: {
    baseTime: 0.15,
    power: 700,
    multiplier: 1.0,
    categories: {
      high_water: {
        name: '高水分',
        waterMultiplier: 1.1,
        examples: ['米饭', '粥', '汤类', '面条']
      },
      medium_water: {
        name: '中水分',
        waterMultiplier: 1.0,
        examples: ['包子', '饺子', '馒头', '便当']
      },
      low_water: {
        name: '低水分',
        waterMultiplier: 0.5,
        examples: ['面包', '糕点', '饼干', '坚果']
      }
    }
  }
};

function calculateHeating(foodType, weight, waterCategory = 'medium_water') {
  const config = foodDatabase[foodType];
  if (!config) {
    throw new Error('Invalid food type');
  }

  const categoryConfig = config.categories[waterCategory] || config.categories.medium_water;
  const baseTimeSeconds = config.baseTime * 60;
  const weightFactor = Math.pow(weight / 100, 0.7);
  const totalTime = Math.ceil(
    baseTimeSeconds * weightFactor * config.multiplier * categoryConfig.waterMultiplier
  );

  let power = config.power;
  if (foodType === 'frozen') {
    if (weight > 500) {
      power = 750;
    } else if (weight > 300) {
      power = 800;
    }
    if (waterCategory === 'high_water') {
      power = Math.min(power + 50, 900);
    } else if (waterCategory === 'low_water') {
      power = Math.max(power - 100, 500);
    }
  } else if (foodType === 'refrigerated') {
    if (weight > 400) {
      power = 700;
    }
    if (waterCategory === 'high_water') {
      power = Math.min(power + 100, 800);
    } else if (waterCategory === 'low_water') {
      power = Math.max(power - 50, 400);
    }
  } else {
    if (weight > 200) {
      power = 800;
    }
    if (waterCategory === 'high_water') {
      power = Math.min(power + 100, 900);
    } else if (waterCategory === 'low_water') {
      power = Math.max(power - 100, 500);
    }
  }

  return {
    power,
    time: totalTime,
    foodType,
    weight,
    waterCategory,
    waterCategoryName: categoryConfig.name,
    examples: categoryConfig.examples
  };
}

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

module.exports = {
  calculateHeating,
  formatTime,
  foodDatabase
};