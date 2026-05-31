const { calculateHeating, formatTime } = require('../heatingCalculator');

describe('heatingCalculator', () => {
  describe('formatTime', () => {
    it('should format seconds to MM:SS format', () => {
      expect(formatTime(65)).toBe('01:05');
      expect(formatTime(125)).toBe('02:05');
      expect(formatTime(59)).toBe('00:59');
      expect(formatTime(3600)).toBe('60:00');
    });
  });

  describe('calculateHeating', () => {
    it('should throw error for invalid food type', () => {
      expect(() => calculateHeating('invalid_type', 200)).toThrow('Invalid food type');
    });

    it('should calculate heating for frozen food - medium water', () => {
      const result = calculateHeating('frozen', 200, 'medium_water');
      expect(result.foodType).toBe('frozen');
      expect(result.weight).toBe(200);
      expect(result.waterCategory).toBe('medium_water');
      expect(result.waterCategoryName).toBe('中水分');
      expect(result.power).toBeDefined();
      expect(result.time).toBeGreaterThan(0);
      expect(result.examples).toContain('披萨');
    });

    it('should calculate heating for refrigerated food - high water', () => {
      const result = calculateHeating('refrigerated', 200, 'high_water');
      expect(result.foodType).toBe('refrigerated');
      expect(result.waterCategory).toBe('high_water');
      expect(result.waterCategoryName).toBe('高水分');
      expect(result.time).toBeGreaterThan(0);
      expect(result.examples).toContain('汤类');
    });

    it('should calculate heating for room temp food - low water', () => {
      const result = calculateHeating('room_temp', 200, 'low_water');
      expect(result.foodType).toBe('room_temp');
      expect(result.waterCategory).toBe('low_water');
      expect(result.waterCategoryName).toBe('低水分');
      expect(result.time).toBeGreaterThan(0);
      expect(result.examples).toContain('面包');
    });

    it('should use medium water as default', () => {
      const result = calculateHeating('frozen', 200);
      expect(result.waterCategory).toBe('medium_water');
    });

    describe('water category effect on time', () => {
      it('high water should take longer than medium water for same food', () => {
        const high = calculateHeating('refrigerated', 300, 'high_water');
        const medium = calculateHeating('refrigerated', 300, 'medium_water');
        expect(high.time).toBeGreaterThan(medium.time);
      });

      it('low water should take less time than medium water for same food', () => {
        const low = calculateHeating('refrigerated', 300, 'low_water');
        const medium = calculateHeating('refrigerated', 300, 'medium_water');
        expect(low.time).toBeLessThan(medium.time);
      });

      it('high water should have appropriate time for frozen food', () => {
        const result = calculateHeating('frozen', 200, 'high_water');
        const normalMedium = calculateHeating('frozen', 200, 'medium_water');
        const ratio = result.time / normalMedium.time;
        expect(ratio).toBeCloseTo(1.3, 0.1);
      });
    });

    describe('weight effect on time', () => {
      it('heavier food should take longer', () => {
        const light = calculateHeating('frozen', 100, 'medium_water');
        const heavy = calculateHeating('frozen', 500, 'medium_water');
        expect(heavy.time).toBeGreaterThan(light.time);
      });

      it('time should follow 0.7 power law approximately', () => {
        const w1 = calculateHeating('room_temp', 100, 'medium_water');
        const w2 = calculateHeating('room_temp', 400, 'medium_water');
        const weightRatio = 400 / 100;
        const expectedTimeRatio = Math.pow(weightRatio, 0.7);
        const actualTimeRatio = w2.time / w1.time;
        expect(actualTimeRatio).toBeCloseTo(expectedTimeRatio, 0.2);
      });
    });

    describe('power adjustment', () => {
      it('frozen high water should have increased power', () => {
        const high = calculateHeating('frozen', 200, 'high_water');
        const low = calculateHeating('frozen', 200, 'low_water');
        expect(high.power).toBeGreaterThan(low.power);
      });

      it('power should be within reasonable range', () => {
        const results = [
          calculateHeating('frozen', 100, 'high_water'),
          calculateHeating('refrigerated', 300, 'medium_water'),
          calculateHeating('room_temp', 500, 'low_water')
        ];
        results.forEach(result => {
          expect(result.power).toBeGreaterThanOrEqual(400);
          expect(result.power).toBeLessThanOrEqual(900);
        });
      });
    });

    describe('food type examples', () => {
      it('should include appropriate examples for each category', () => {
        const frozenHigh = calculateHeating('frozen', 200, 'high_water');
        expect(frozenHigh.examples).toContain('冷冻饺子');

        const refrig = calculateHeating('refrigerated', 200, 'medium_water');
        expect(refrig.examples).toContain('便当');

        const roomLow = calculateHeating('room_temp', 200, 'low_water');
        expect(roomLow.examples).toContain('饼干');
      });
    });
  });
});