import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import FoodTypeSelector from '../FoodTypeSelector';

describe('FoodTypeSelector', () => {
  const defaultProps = {
    selectedType: null,
    onSelect: jest.fn(),
    selectedWaterCategory: 'medium_water' as const,
    onWaterCategoryChange: jest.fn()
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Food Type Selection', () => {
    it('should display all three food type buttons', () => {
      render(<FoodTypeSelector {...defaultProps} />);
      
      expect(screen.getByText(/❄️ 冷冻/)).toBeInTheDocument();
      expect(screen.getByText(/🧊 冷藏/)).toBeInTheDocument();
      expect(screen.getByText(/🌡️ 常温/)).toBeInTheDocument();
    });

    it('should call onSelect when food type is clicked', () => {
      const onSelect = jest.fn();
      render(<FoodTypeSelector {...defaultProps} onSelect={onSelect} />);
      
      fireEvent.click(screen.getByText(/❄️ 冷冻/));
      expect(onSelect).toHaveBeenCalledWith('frozen');
      
      fireEvent.click(screen.getByText(/🧊 冷藏/));
      expect(onSelect).toHaveBeenCalledWith('refrigerated');
      
      fireEvent.click(screen.getByText(/🌡️ 常温/));
      expect(onSelect).toHaveBeenCalledWith('room_temp');
    });

    it('should show active state for selected food type', () => {
      const { container } = render(<FoodTypeSelector {...defaultProps} selectedType="frozen" />);
      
      const buttons = container.querySelectorAll('.food-type-btn');
      const frozenButton = Array.from(buttons).find(btn => 
        btn.textContent?.includes('❄️ 冷冻')
      );
      
      expect(frozenButton?.classList.contains('active')).toBe(true);
    });

    it('should show examples for each food type', () => {
      render(<FoodTypeSelector {...defaultProps} />);
      
      expect(screen.getByText(/冷冻饺子/)).toBeInTheDocument();
      expect(screen.getByText(/便当/)).toBeInTheDocument();
      expect(screen.getByText(/米饭/)).toBeInTheDocument();
    });
  });

  describe('Water Category Selection', () => {
    it('should not show water category buttons when no food type is selected', () => {
      const { container } = render(<FoodTypeSelector {...defaultProps} />);
      
      expect(screen.queryByText(/高水分/)).not.toBeInTheDocument();
      expect(screen.queryByText(/中水分/)).not.toBeInTheDocument();
      expect(screen.queryByText(/低水分/)).not.toBeInTheDocument();
    });

    it('should show water category buttons when food type is selected', () => {
      render(<FoodTypeSelector {...defaultProps} selectedType="frozen" />);
      
      expect(screen.getByText(/高水分/)).toBeInTheDocument();
      expect(screen.getByText(/中水分/)).toBeInTheDocument();
      expect(screen.getByText(/低水分/)).toBeInTheDocument();
    });

    it('should call onWaterCategoryChange when water category is clicked', () => {
      const onWaterCategoryChange = jest.fn();
      render(<FoodTypeSelector 
        {...defaultProps} 
        selectedType="refrigerated"
        onWaterCategoryChange={onWaterCategoryChange}
      />);
      
      fireEvent.click(screen.getByText(/💧 高水分/));
      expect(onWaterCategoryChange).toHaveBeenCalledWith('high_water');
      
      fireEvent.click(screen.getByText(/💦 中水分/));
      expect(onWaterCategoryChange).toHaveBeenCalledWith('medium_water');
      
      fireEvent.click(screen.getByText(/🍞 低水分/));
      expect(onWaterCategoryChange).toHaveBeenCalledWith('low_water');
    });

    it('should show active state for selected water category', () => {
      const { container } = render(<FoodTypeSelector 
        {...defaultProps} 
        selectedType="frozen"
        selectedWaterCategory="high_water"
      />);
      
      const buttons = container.querySelectorAll('.food-type-btn');
      const highWaterButton = Array.from(buttons).find(btn => 
        btn.textContent?.includes('💧 高水分')
      );
      
      expect(highWaterButton?.classList.contains('active')).toBe(true);
    });

    it('should display descriptions for water categories', () => {
      render(<FoodTypeSelector {...defaultProps} selectedType="frozen" />);
      
      expect(screen.getByText(/汤、粥、饺子等/)).toBeInTheDocument();
      expect(screen.getByText(/便当、米饭、肉类等/)).toBeInTheDocument();
      expect(screen.getByText(/面包、糕点、饼干等/)).toBeInTheDocument();
    });
  });

  describe('Integration Tests', () => {
    it('should allow selecting both food type and water category', () => {
      const onSelect = jest.fn();
      const onWaterCategoryChange = jest.fn();
      
      render(<FoodTypeSelector 
        selectedType={null}
        onSelect={onSelect}
        selectedWaterCategory="medium_water"
        onWaterCategoryChange={onWaterCategoryChange}
      />);
      
      fireEvent.click(screen.getByText(/❄️ 冷冻/));
      expect(onSelect).toHaveBeenCalledWith('frozen');
    });
  });
});