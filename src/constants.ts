import { LevelConfig, IngredientType, Skewer } from './types';

const buildLevel = (id: number, max: number, skewersData: string[][], targetData: (string[] | null)[] = [], victoryCondition: string): LevelConfig => {
  let itemCounter = 0;
  return {
    id,
    numSkewers: skewersData.length,
    maxIngredientsPerSkewer: max,
    initialState: skewersData.map((skewer, i) => {
      const targetRecipe = targetData[i] ? targetData[i] as IngredientType[] : null;
      return {
        id: i,
        targetRecipe,
        ingredients: skewer.map(str => ({ id: `item-${itemCounter++}`, type: str as IngredientType }))
      };
    }),
    victoryCondition
  };
};

export const LEVELS: LevelConfig[] = [
  // Level 1: 初出茅庐 (Classic Sort - Very Easy)
  buildLevel(
    1, 3,
    [
      ['shrimp', 'pepper', 'shrimp'],
      ['pepper', 'shrimp', 'pepper'],
      []
    ],
    [null, null, null],
    "将相同的食材串在同一根签子上"
  ),
  // Level 2: 配方初探 (Introduce Recipe - Easy)
  buildLevel(
    2, 4,
    [
      ['shrimp', 'shrimp', 'pepper'],
      ['pepper', 'pepper', 'shrimp'],
      []
    ],
    [
      ['shrimp', 'pepper', 'shrimp'],
      ['pepper', 'shrimp', 'pepper'],
      null
    ],
    "完成所有配方烤串"
  ),
  // Level 3: 缤纷烤串 (3 Colors Classic - Medium)
  buildLevel(
    3, 4,
    [
      ['shrimp', 'shrimp', 'pepper', 'mushroom'],
      ['pepper', 'pepper', 'mushroom', 'shrimp'],
      ['mushroom', 'mushroom', 'shrimp', 'pepper'],
      []
    ],
    [null, null, null, null],
    "将相同的食材串在同一根签子上"
  ),
  // Level 4: 进阶配方 (3 Colors Recipe - Hard)
  buildLevel(
    4, 4,
    [
      ['shrimp', 'shrimp', 'pepper', 'pepper'],
      ['mushroom', 'mushroom', 'shrimp', 'shrimp'],
      ['pepper', 'pepper', 'mushroom', 'mushroom'],
      []
    ],
    [
      ['shrimp', 'pepper', 'shrimp', 'pepper'],
      ['pepper', 'mushroom', 'pepper', 'mushroom'],
      ['mushroom', 'shrimp', 'mushroom', 'shrimp'],
      null
    ],
    "完成所有配方烤串"
  ),
  // Level 5: 终极挑战 (4 Colors Recipe - Expert)
  buildLevel(
    5, 4,
    [
      ['shrimp', 'shrimp', 'pepper', 'pepper'],
      ['mushroom', 'mushroom', 'squid', 'squid'],
      ['squid', 'squid', 'shrimp', 'shrimp'],
      ['pepper', 'pepper', 'mushroom', 'mushroom'],
      []
    ],
    [
      ['shrimp', 'pepper', 'mushroom', 'squid'],
      ['pepper', 'mushroom', 'squid', 'shrimp'],
      ['mushroom', 'squid', 'shrimp', 'pepper'],
      ['squid', 'shrimp', 'pepper', 'mushroom'],
      null
    ],
    "完成所有配方烤串"
  )
];
