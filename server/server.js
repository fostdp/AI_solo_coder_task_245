const express = require('express');
const cors = require('cors');
const db = require('./database');
const { calculateHeating, formatTime } = require('./heatingCalculator');
const { recognizeFood, analyzeImageFeatures } = require('./foodRecognition');
const { getDietSuggestion, getAllMultiStagePrograms, generateCustomProgram } = require('./dietSuggestions');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

app.get('/api/calculate', (req, res) => {
  try {
    const { foodType, weight, waterCategory } = req.query;
    
    if (!foodType || !weight) {
      return res.status(400).json({ error: 'foodType and weight are required' });
    }

    const weightNum = parseInt(weight);
    if (isNaN(weightNum) || weightNum < 10 || weightNum > 5000) {
      return res.status(400).json({ error: 'Weight must be between 10g and 5000g' });
    }

    const result = calculateHeating(foodType, weightNum, waterCategory);
    res.json({
      ...result,
      formattedTime: formatTime(result.time)
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/history', (req, res) => {
  db.all('SELECT * FROM history ORDER BY createdAt DESC', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

app.post('/api/history', (req, res) => {
  const { foodType, weight, power, time, waterCategory, foodName } = req.body;
  db.run(
    'INSERT INTO history (foodType, weight, power, time, waterCategory, foodName) VALUES (?, ?, ?, ?, ?, ?)',
    [foodType, weight, power, time, waterCategory || 'medium_water', foodName || null],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ id: this.lastID, message: 'History saved' });
    }
  );
});

app.delete('/api/history/:id', (req, res) => {
  db.run('DELETE FROM history WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'History not found' });
    }
    res.json({ message: 'History deleted' });
  });
});

app.get('/api/favorites', (req, res) => {
  db.all('SELECT * FROM favorites ORDER BY createdAt DESC', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

app.post('/api/favorites', (req, res) => {
  const { foodType, weight, power, time, waterCategory, foodName } = req.body;
  db.run(
    'INSERT INTO favorites (foodType, weight, power, time, waterCategory, foodName) VALUES (?, ?, ?, ?, ?, ?)',
    [foodType, weight, power, time, waterCategory || 'medium_water', foodName || null],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ id: this.lastID, message: 'Favorite saved' });
    }
  );
});

app.delete('/api/favorites/:id', (req, res) => {
  db.run('DELETE FROM favorites WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Favorite not found' });
    }
    res.json({ message: 'Favorite deleted' });
  });
});

app.post('/api/recognize/food', (req, res) => {
  try {
    const { text, features } = req.body;
    
    let result;
    if (features && features.length > 0) {
      result = analyzeImageFeatures(features);
    } else if (text) {
      result = recognizeFood(text);
    } else {
      return res.status(400).json({ error: 'text or features required' });
    }
    
    if (result.recognized) {
      const heatingResult = calculateHeating(result.foodType, result.suggestedWeight, result.waterCategory);
      const dietResult = getDietSuggestion(result.foodType, result.waterCategory, result.suggestedWeight);
      
      res.json({
        ...result,
        suggestedHeating: {
          ...heatingResult,
          formattedTime: formatTime(heatingResult.time)
        },
        dietSuggestion: dietResult
      });
    } else {
      res.json({
        recognized: false,
        message: '未能识别食物类型，请手动选择'
      });
    }
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/diet/:foodType/:waterCategory', (req, res) => {
  try {
    const { foodType, waterCategory } = req.params;
    const weight = parseInt(req.query.weight) || 200;
    
    const suggestion = getDietSuggestion(foodType, waterCategory, weight);
    res.json(suggestion);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/multi-stage', (req, res) => {
  try {
    const programs = getAllMultiStagePrograms();
    res.json(programs);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/multi-stage/custom', (req, res) => {
  try {
    const { stages } = req.body;
    
    if (!stages || !Array.isArray(stages) || stages.length === 0) {
      return res.status(400).json({ error: 'stages array is required' });
    }
    
    const customProgram = generateCustomProgram(stages);
    const totalTime = customProgram.reduce((sum, s) => sum + s.time, 0);
    
    res.json({
      name: '自定义程序',
      stages: customProgram,
      totalTime,
      avgPower: Math.round(customProgram.reduce((sum, s) => sum + s.power, 0) / customProgram.length)
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/notify/completed', (req, res) => {
  try {
    const { historyId, foodName, time } = req.body;
    
    res.json({
      success: true,
      message: '加热完成提醒已发送',
      notification: {
        title: '🍽️ 加热完成',
        body: foodName ? `${foodName} 已完成加热（${time}秒）` : `食物已完成加热（${time}秒）`,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Microwave backend server running on http://localhost:${PORT}`);
});