export type IngredientType = 'shrimp' | 'scallop' | 'pepper' | 'squid' | 'mushroom';

export interface Ingredient {
  id: string;
  type: IngredientType;
}

export interface Skewer {
  id: number;
  ingredients: Ingredient[];
  targetRecipe?: IngredientType[] | null;
}

export interface LevelConfig {
  id: number;
  numSkewers: number;
  maxIngredientsPerSkewer: number;
  initialState: Skewer[];
  victoryCondition: string;
}
