import { Skewer } from '../types';

export const canMove = (source: Skewer, target: Skewer, maxIngredients: number): boolean => {
  if (source.ingredients.length === 0) return false;
  if (target.ingredients.length >= maxIngredients) return false;
  
  const movingType = source.ingredients[source.ingredients.length - 1].type;
  
  if (target.ingredients.length === 0) return true;
  
  const targetTopType = target.ingredients[target.ingredients.length - 1].type;
  
  // Classic rule: same type
  if (targetTopType === movingType) return true;
  
  // Recipe rule: if the target has a recipe, and current ingredients match the prefix,
  // AND the moving type is the NEXT ingredient in the recipe, allow it!
  if (target.targetRecipe && target.targetRecipe.length > 0) {
    let matchesPrefix = true;
    for (let i = 0; i < target.ingredients.length; i++) {
      if (target.ingredients[i].type !== target.targetRecipe[i]) {
        matchesPrefix = false;
        break;
      }
    }
    if (matchesPrefix && target.targetRecipe[target.ingredients.length] === movingType) {
      return true;
    }
  }
  
  return false;
};

export const isVictory = (skewers: Skewer[], maxIngredients: number): boolean => {
  return skewers.every(skewer => {
    if (skewer.targetRecipe && skewer.targetRecipe.length > 0) {
      if (skewer.ingredients.length !== skewer.targetRecipe.length) return false;
      return skewer.ingredients.every((ing, idx) => ing.type === skewer.targetRecipe![idx]);
    } else {
      // If no targetRecipe, it must be empty OR (full and pure)
      if (skewer.ingredients.length === 0) return true;
      if (skewer.ingredients.length !== maxIngredients) return false;
      const firstType = skewer.ingredients[0].type;
      return skewer.ingredients.every(i => i.type === firstType);
    }
  });
};
