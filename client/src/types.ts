export type FoodType = 'room_temp' | 'refrigerated' | 'frozen';
export type WaterCategory = 'high_water' | 'medium_water' | 'low_water';

export interface HeatingResult {
  power: number;
  time: number;
  foodType: FoodType;
  weight: number;
  waterCategory: WaterCategory;
  waterCategoryName: string;
  examples: string[];
  formattedTime: string;
}

export interface HistoryItem {
  id: number;
  foodType: FoodType;
  weight: number;
  power: number;
  time: number;
  waterCategory: WaterCategory;
  foodName: string | null;
  createdAt: string;
}

export type FavoriteItem = HistoryItem;

export interface RecognizedFood {
  recognized: boolean;
  foodName: string | null;
  foodType: FoodType | null;
  waterCategory: WaterCategory | null;
  suggestedWeight: number | null;
  confidence: number;
  alternatives?: Array<{ food: string; score: number }>;
  suggestedHeating?: HeatingResult;
  dietSuggestion?: DietSuggestion;
}

export interface DietSuggestion {
  tags: string[];
  suggestions: string[];
  warnings: string[];
  nutrition: {
    calories: string;
    protein: string;
    carbs: string;
  };
  estimatedNutrition?: {
    calories: string;
    protein: string;
    carbs: string;
  };
}

export interface HeatingStage {
  stage: number;
  name: string;
  power: number;
  time: number;
  description: string;
}

export interface MultiStageProgram {
  name: string;
  stages: HeatingStage[];
  totalTime: number;
  avgPower: number;
}

export interface NotificationData {
  title: string;
  body: string;
  timestamp: string;
}