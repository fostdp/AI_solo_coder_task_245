const { calculateHeating, formatTime } = require('../heatingCalculator');

describe('heatingCalculator API Logic Tests', () => {
  describe('calculateHeating - API Validation', () => {
    it('should throw error for invalid food type', () => {
      expect(() => calculateHeating('invalid_type', 200)).toThrow('Invalid food type');
    });

    it('should accept waterCategory parameter', () => {
      const result = calculateHeating('frozen', 200, 'high_water');
      expect(result.waterCategory).toBe('high_water');
    });

    it('should use medium_water as default', () => {
      const result = calculateHeating('frozen', 200);
      expect(result.waterCategory).toBe('medium_water');
    });
  });

  describe('formatTime', () => {
    it('should format seconds correctly for API responses', () => {
      expect(formatTime(65)).toBe('01:05');
      expect(formatTime(120)).toBe('02:00');
      expect(formatTime(59)).toBe('00:59');
    });
  });
});

describe('Mock API CRUD Operations', () => {
  let mockHistory = [];
  let mockFavorites = [];
  let nextHistoryId = 1;
  let nextFavoriteId = 1;

  beforeEach(() => {
    mockHistory = [];
    mockFavorites = [];
    nextHistoryId = 1;
    nextFavoriteId = 1;
  });

  const mockHistoryAPI = {
    getAll: () => [...mockHistory].sort((a, b) => 
      new Date(b.createdAt) - new Date(a.createdAt)
    ),
    create: (data) => {
      const item = {
        id: nextHistoryId++,
        ...data,
        waterCategory: data.waterCategory || 'medium_water',
        createdAt: new Date().toISOString()
      };
      mockHistory.push(item);
      return { id: item.id, message: 'History saved' };
    },
    delete: (id) => {
      const originalLength = mockHistory.length;
      mockHistory = mockHistory.filter(item => item.id !== id);
      return { changes: originalLength - mockHistory.length };
    }
  };

  const mockFavoritesAPI = {
    getAll: () => [...mockFavorites].sort((a, b) => 
      new Date(b.createdAt) - new Date(a.createdAt)
    ),
    create: (data) => {
      const item = {
        id: nextFavoriteId++,
        ...data,
        waterCategory: data.waterCategory || 'medium_water',
        createdAt: new Date().toISOString()
      };
      mockFavorites.push(item);
      return { id: item.id, message: 'Favorite saved' };
    },
    delete: (id) => {
      const originalLength = mockFavorites.length;
      mockFavorites = mockFavorites.filter(item => item.id !== id);
      return { changes: originalLength - mockFavorites.length };
    }
  };

  describe('History API Operations', () => {
    it('should return empty history initially', () => {
      expect(mockHistoryAPI.getAll()).toEqual([]);
    });

    it('should save history item with waterCategory', () => {
      const result = mockHistoryAPI.create({
        foodType: 'frozen',
        weight: 200,
        power: 800,
        time: 120,
        waterCategory: 'high_water'
      });

      expect(result.id).toBe(1);
      expect(result.message).toBe('History saved');

      const history = mockHistoryAPI.getAll();
      expect(history.length).toBe(1);
      expect(history[0].waterCategory).toBe('high_water');
    });

    it('should delete history item', () => {
      mockHistoryAPI.create({
        foodType: 'frozen',
        weight: 200,
        power: 800,
        time: 120
      });

      expect(mockHistoryAPI.getAll().length).toBe(1);

      const deleteResult = mockHistoryAPI.delete(1);
      expect(deleteResult.changes).toBe(1);
      expect(mockHistoryAPI.getAll().length).toBe(0);
    });

    it('should return 0 changes when deleting non-existent history', () => {
      const result = mockHistoryAPI.delete(999);
      expect(result.changes).toBe(0);
    });
  });

  describe('Favorites API Operations', () => {
    it('should return empty favorites initially', () => {
      expect(mockFavoritesAPI.getAll()).toEqual([]);
    });

    it('should save favorite item', () => {
      const result = mockFavoritesAPI.create({
        foodType: 'refrigerated',
        weight: 300,
        power: 600,
        time: 90,
        waterCategory: 'medium_water'
      });

      expect(result.id).toBe(1);
    });

    it('should return favorites after adding', () => {
      mockFavoritesAPI.create({
        foodType: 'refrigerated',
        weight: 300,
        power: 600,
        time: 90
      });

      const favorites = mockFavoritesAPI.getAll();
      expect(favorites.length).toBe(1);
      expect(favorites[0].foodType).toBe('refrigerated');
    });

    it('should delete favorite item', () => {
      mockFavoritesAPI.create({
        foodType: 'room_temp',
        weight: 200,
        power: 700,
        time: 30
      });

      expect(mockFavoritesAPI.getAll().length).toBe(1);

      mockFavoritesAPI.delete(1);
      expect(mockFavoritesAPI.getAll().length).toBe(0);
    });

    it('should maintain multiple favorites', () => {
      mockFavoritesAPI.create({
        foodType: 'frozen',
        weight: 200,
        power: 800,
        time: 120
      });
      mockFavoritesAPI.create({
        foodType: 'refrigerated',
        weight: 300,
        power: 600,
        time: 90
      });

      expect(mockFavoritesAPI.getAll().length).toBe(2);
    });
  });

  describe('Favorite Update after Modification', () => {
    it('should update favorites list after adding new favorite', () => {
      expect(mockFavoritesAPI.getAll().length).toBe(0);

      mockFavoritesAPI.create({
        foodType: 'frozen',
        weight: 200,
        power: 800,
        time: 120
      });

      expect(mockFavoritesAPI.getAll().length).toBe(1);
    });

    it('should update favorites list after deletion', () => {
      mockFavoritesAPI.create({
        foodType: 'frozen',
        weight: 200,
        power: 800,
        time: 120
      });

      expect(mockFavoritesAPI.getAll().length).toBe(1);

      mockFavoritesAPI.delete(1);

      expect(mockFavoritesAPI.getAll().length).toBe(0);
    });

    it('should preserve waterCategory in favorites', () => {
      mockFavoritesAPI.create({
        foodType: 'frozen',
        weight: 200,
        power: 800,
        time: 120,
        waterCategory: 'high_water'
      });

      const favorites = mockFavoritesAPI.getAll();
      expect(favorites[0].waterCategory).toBe('high_water');
    });
  });
});

describe('Calculation API Parameter Tests', () => {
  it('should validate weight range', () => {
    expect(() => calculateHeating('frozen', 5)).not.toThrow();
    expect(() => calculateHeating('frozen', 200)).not.toThrow();
    expect(() => calculateHeating('frozen', 5000)).not.toThrow();
  });

  it('high water should have different time than low water', () => {
    const resultHigh = calculateHeating('frozen', 300, 'high_water');
    const resultLow = calculateHeating('frozen', 300, 'low_water');
    expect(resultHigh.time).toBeGreaterThan(resultLow.time);
  });

  it('should return formatted time for API response', () => {
    const result = calculateHeating('frozen', 200);
    const formatted = formatTime(result.time);
    expect(formatted).toMatch(/^\d{2}:\d{2}$/);
  });

  it('should include all required fields in result', () => {
    const result = calculateHeating('frozen', 200, 'high_water');
    expect(result.foodType).toBe('frozen');
    expect(result.weight).toBe(200);
    expect(result.power).toBeDefined();
    expect(result.time).toBeGreaterThan(0);
    expect(result.waterCategory).toBe('high_water');
    expect(result.waterCategoryName).toBe('高水分');
    expect(result.examples).toBeDefined();
  });
});