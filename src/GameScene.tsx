import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { LevelConfig, Skewer, IngredientType } from './types';
import { canMove, isVictory } from './lib/gameLogic';

interface GameSceneProps {
  level: LevelConfig;
  onWin: (levelId: number) => void;
  onExit: () => void;
  isFirstClear: boolean;
}

const IngredientVisual = ({ type }: { type: IngredientType }) => {
  switch (type) {
    case 'shrimp':
      return <div className="w-12 h-10 bg-orange-400 rounded-full shadow-sm border-2 border-orange-500 relative overflow-hidden">
        <div className="absolute top-1 left-2 w-2 h-2 bg-white rounded-full opacity-50"></div>
      </div>;
    case 'scallop':
      return <div className="w-12 h-10 bg-yellow-100 rounded-full shadow-sm border-2 border-yellow-300 flex items-center justify-center">
        <div className="w-8 h-6 bg-white rounded-full opacity-60"></div>
      </div>;
    case 'pepper':
      return <div className="w-12 h-10 bg-green-500 rounded-lg shadow-sm border-2 border-green-600 relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 bg-green-700"></div>
      </div>;
    case 'squid':
      return <div className="w-12 h-10 bg-purple-400 rounded-t-full shadow-sm border-2 border-purple-500 relative">
        <div className="absolute bottom-0 left-1 w-2 h-3 bg-purple-500 rounded-full"></div>
        <div className="absolute bottom-0 right-1 w-2 h-3 bg-purple-500 rounded-full"></div>
      </div>;
    case 'mushroom':
      return <div className="w-12 h-10 bg-amber-200 rounded-t-full shadow-sm border-2 border-amber-400 relative">
        <div className="absolute top-1 left-2 w-3 h-3 bg-white rounded-full opacity-80"></div>
        <div className="absolute top-3 right-2 w-2 h-2 bg-white rounded-full opacity-80"></div>
      </div>;
    default:
      return <div className="w-12 h-10 bg-gray-400 rounded-md"></div>;
  }
};

export default function GameScene({ level, onWin, onExit, isFirstClear }: GameSceneProps) {
  // Deep copy initial state so we don't mutate constants
  const [skewers, setSkewers] = useState<Skewer[]>([]);
  const [history, setHistory] = useState<Skewer[][]>([]);
  const [redoHistory, setRedoHistory] = useState<Skewer[][]>([]);
  const [selection, setSelection] = useState<{ skewerId: number, count: number } | null>(null);
  const [hasWon, setHasWon] = useState(false);
  const [moves, setMoves] = useState(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2000);
  };

  const handleUndo = () => {
    if (history.length > 0) {
      const prev = history[history.length - 1];
      setRedoHistory(prevRedo => [skewers, ...prevRedo]);
      setSkewers(prev);
      setHistory(history.slice(0, -1));
      setSelection(null);
      setMoves(m => Math.max(0, m - 1));
    }
  };

  const handleRedo = () => {
    if (redoHistory.length > 0) {
      const next = redoHistory[0];
      setHistory(prev => [...prev, skewers]);
      setSkewers(next);
      setRedoHistory(redoHistory.slice(1));
      setSelection(null);
      setMoves(m => m + 1);
    }
  };

  useEffect(() => {
    setSkewers(level.initialState.map(s => ({
      ...s,
      ingredients: [...s.ingredients]
    })));
    setHistory([]);
    setRedoHistory([]);
    setSelection(null);
    setHasWon(false);
    setMoves(0);
  }, [level]);

  const handleSkewerClick = (skewerId: number, clickedIndex?: number) => {
    if (hasWon) return;

    if (selection === null) {
      // Select if it has ingredients
      const skewer = skewers.find(s => s.id === skewerId);
      if (skewer && skewer.ingredients.length > 0) {
        let countToSelect = 1;
        if (clickedIndex !== undefined) {
          const clickedType = skewer.ingredients[clickedIndex].type;
          let allSame = true;
          for (let i = clickedIndex; i < skewer.ingredients.length; i++) {
            if (skewer.ingredients[i].type !== clickedType) {
              allSame = false;
              break;
            }
          }
          if (allSame) {
            countToSelect = skewer.ingredients.length - clickedIndex;
          }
        } else {
          // Default to selecting all contiguous identical ingredients from the top
          const topType = skewer.ingredients[skewer.ingredients.length - 1].type;
          let contiguousCount = 0;
          for (let i = skewer.ingredients.length - 1; i >= 0; i--) {
            if (skewer.ingredients[i].type === topType) {
              contiguousCount++;
            } else {
              break;
            }
          }
          countToSelect = contiguousCount;
        }
        setSelection({ skewerId, count: countToSelect });
      }
    } else {
      if (selection.skewerId === skewerId) {
        // Toggle selection count or deselect
        const skewer = skewers.find(s => s.id === skewerId)!;
        let countToSelect = 1;
        if (clickedIndex !== undefined) {
          const clickedType = skewer.ingredients[clickedIndex].type;
          let allSame = true;
          for (let i = clickedIndex; i < skewer.ingredients.length; i++) {
            if (skewer.ingredients[i].type !== clickedType) {
              allSame = false;
              break;
            }
          }
          if (allSame) {
            countToSelect = skewer.ingredients.length - clickedIndex;
          }
        } else {
          // Default to selecting all contiguous identical ingredients from the top
          const topType = skewer.ingredients[skewer.ingredients.length - 1].type;
          let contiguousCount = 0;
          for (let i = skewer.ingredients.length - 1; i >= 0; i--) {
            if (skewer.ingredients[i].type === topType) {
              contiguousCount++;
            } else {
              break;
            }
          }
          countToSelect = contiguousCount;
        }

        if (selection.count === countToSelect) {
          // Deselect
          setSelection(null);
        } else {
          // Switch selection
          setSelection({ skewerId, count: countToSelect });
        }
        return;
      }
      
      const source = skewers.find(s => s.id === selection.skewerId)!;
      const target = skewers.find(s => s.id === skewerId)!;

      if (canMove(source, target, level.maxIngredientsPerSkewer)) {
        // Save history
        setHistory(prev => [...prev, skewers.map(s => ({ ...s, ingredients: [...s.ingredients] }))]);
        setRedoHistory([]);

        // Move
        const newSkewers = skewers.map(s => ({ ...s, ingredients: [...s.ingredients] }));
        const sourceIdx = newSkewers.findIndex(s => s.id === selection.skewerId);
        const targetIdx = newSkewers.findIndex(s => s.id === skewerId);

        const sourceIngredients = newSkewers[sourceIdx].ingredients;
        const targetIngredients = newSkewers[targetIdx].ingredients;

        // Find how much space is in the target
        const availableSpace = level.maxIngredientsPerSkewer - targetIngredients.length;

        // Move the minimum of selection.count and availableSpace
        const numToMove = Math.min(selection.count, availableSpace);
        const itemsToMove = sourceIngredients.splice(sourceIngredients.length - numToMove, numToMove);
        
        targetIngredients.push(...itemsToMove);

        setSkewers(newSkewers);
        setSelection(null);
        setMoves(m => m + 1);

        if (isVictory(newSkewers, level.maxIngredientsPerSkewer)) {
          setHasWon(true);
        }
      } else {
        // Invalid move feedback
        if (target.ingredients.length > 0 && target.ingredients[target.ingredients.length - 1].type !== source.ingredients[source.ingredients.length - 1].type) {
          showToast("食材不相同哦");
        } else if (target.ingredients.length >= level.maxIngredientsPerSkewer) {
          showToast("签子已经满了");
        }
        setSelection(null);
      }
    }
  };

  return (
    <div className="flex flex-col items-center w-full">
      {toastMessage && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 bg-red-500 text-white px-6 py-3 rounded-full shadow-lg font-bold z-50 animate-bounce">
          {toastMessage}
        </div>
      )}
      <div className="w-full flex justify-between items-center mb-6">
        <div className="flex gap-2">
          <button 
            onClick={onExit}
            className="px-4 py-2 bg-game-green rounded-full font-bold shadow-sm hover:scale-105 transition-transform"
          >
            ← 返回
          </button>
          <button 
            onClick={handleUndo}
            disabled={history.length === 0}
            className="px-4 py-2 bg-amber-100 text-amber-900 rounded-full font-bold shadow-sm hover:scale-105 transition-transform disabled:opacity-50 disabled:hover:scale-100"
          >
            ↺ 撤销
          </button>
          <button 
            onClick={handleRedo}
            disabled={redoHistory.length === 0}
            className="px-4 py-2 bg-amber-100 text-amber-900 rounded-full font-bold shadow-sm hover:scale-105 transition-transform disabled:opacity-50 disabled:hover:scale-100"
          >
            ↻ 重做
          </button>
        </div>
        <div className="flex flex-col items-center">
          <div className="text-2xl font-bold">第 {level.id} 关</div>
          <div className="text-sm font-medium text-amber-800 bg-amber-100 px-3 py-1 rounded-full mt-1">步数: {moves}</div>
        </div>
        <button 
          onClick={() => {
            setSkewers(level.initialState.map(s => ({
              ...s,
              ingredients: [...s.ingredients]
            })));
            setHistory([]);
            setRedoHistory([]);
            setSelection(null);
            setMoves(0);
          }}
          className="px-4 py-2 bg-orange-200 text-orange-800 rounded-full font-bold shadow-sm hover:scale-105 transition-transform"
        >
          ↻ 重玩
        </button>
      </div>

      {/* Victory Condition Banner */}
      <div className="mt-2 bg-amber-100 border-2 border-amber-400 text-amber-800 text-center py-2 px-6 rounded-full shadow-md font-bold text-base md:text-lg animate-pulse mx-auto w-fit">
        🎯 胜利条件：{level.victoryCondition}
      </div>

      {/* Cutting Board Area */}
      <div className="bg-amber-950 p-6 pb-10 rounded-3xl border-b-8 border-amber-950 shadow-2xl relative mt-6 w-full max-w-4xl overflow-x-auto">
        <div className="flex gap-8 md:gap-16 justify-center items-end h-[26rem] min-w-max px-4 pt-40">
          {skewers.map(skewer => {
            let isCompleted = false;
            let matchesPrefixCount = 0;
            if (skewer.targetRecipe && skewer.targetRecipe.length > 0) {
              if (skewer.ingredients.length === skewer.targetRecipe.length) {
                isCompleted = skewer.ingredients.every((ing, idx) => ing.type === skewer.targetRecipe![idx]);
              }
              for (let i = 0; i < skewer.ingredients.length; i++) {
                if (skewer.ingredients[i].type === skewer.targetRecipe[i]) {
                  matchesPrefixCount++;
                } else {
                  break;
                }
              }
            } else {
              isCompleted = skewer.ingredients.length === level.maxIngredientsPerSkewer && skewer.ingredients.every(i => i.type === skewer.ingredients[0].type);
            }
            
            const isSelectedSkewer = selection?.skewerId === skewer.id;
            const selectedCount = isSelectedSkewer ? selection.count : 0;

            return (
              <div 
                key={skewer.id}
                onClick={() => handleSkewerClick(skewer.id)}
                className={`relative flex flex-col items-center justify-end h-full cursor-pointer group w-16`}
              >
                {/* Target Recipe Indicator (Top) */}
                {skewer.targetRecipe && (
                  <div className={`absolute -top-40 flex flex-col items-center w-14 gap-1 p-2 rounded-xl border-2 shadow-sm transition-all z-10 ${isCompleted ? 'bg-green-100 border-green-500 shadow-[0_0_15px_rgba(34,197,94,0.6)]' : 'bg-amber-50/90 border-amber-200'}`}>
                    <div className="text-xs font-black text-amber-900 mb-1">配方</div>
                    <div className="flex flex-col-reverse gap-0.5">
                      {skewer.targetRecipe.map((type, idx) => (
                        <div key={idx} className="w-6 h-5 flex items-center justify-center origin-center scale-75">
                          <IngredientVisual type={type} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Skewer Stick */}
                <div className={`absolute bottom-0 w-3 h-full rounded-full border-x transition-all duration-500 ${isCompleted ? 'bg-yellow-300 border-yellow-400 shadow-[0_0_15px_rgba(253,224,71,0.8)]' : 'bg-amber-200 border-amber-300 shadow-inner'}`}></div>
                
                {/* Target Recipe Ghost (Background) */}
                {skewer.targetRecipe && !isCompleted && (
                  <div className="absolute bottom-0 left-0 right-0 flex flex-col-reverse items-center gap-1 pb-4 z-0 pointer-events-none">
                    {skewer.targetRecipe.map((type, idx) => (
                      <div key={`ghost-${idx}`} className={`relative transition-opacity duration-300 ${idx < skewer.ingredients.length ? 'opacity-0' : 'opacity-30 grayscale-[0.5]'}`}>
                        <IngredientVisual type={type} />
                      </div>
                    ))}
                  </div>
                )}
                
                {/* Selection Highlight */}
                {isSelectedSkewer && (
                  <div className="absolute -top-4 w-6 h-6 border-4 border-yellow-400 rounded-full animate-bounce flex items-center justify-center bg-white shadow-sm">
                    <span className="text-xs font-bold text-yellow-600">{selectedCount}</span>
                  </div>
                )}

                {/* Ingredients */}
                <div className="relative z-10 flex flex-col-reverse gap-1 pb-4">
                  {skewer.ingredients.map((ingredient, index) => {
                    const isPartOfSelection = isSelectedSkewer && index >= skewer.ingredients.length - selectedCount;
                    const isSingleSelection = isSelectedSkewer && selectedCount === 1;
                    return (
                      <motion.div
                        key={ingredient.id}
                        layoutId={ingredient.id}
                        initial={false}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSkewerClick(skewer.id, index);
                        }}
                        animate={{
                          y: isPartOfSelection ? (isSingleSelection ? -20 : -10) : 0,
                          scale: isPartOfSelection ? 1.1 : 1,
                          rotate: isPartOfSelection && isSingleSelection ? [-3, 3, -3] : 0
                        }}
                        transition={{ 
                          type: "spring", stiffness: 300, damping: 20,
                          rotate: { repeat: isPartOfSelection && isSingleSelection ? Infinity : 0, duration: 0.3 }
                        }}
                        className="relative z-10"
                      >
                        <IngredientVisual type={ingredient.type} />
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {hasWon && (
        <div className="absolute inset-0 bg-black/20 flex items-center justify-center z-50 rounded-3xl backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.5, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="bg-white p-10 rounded-3xl shadow-2xl text-center border-4 border-yellow-400 max-w-sm w-full"
          >
            <div className="text-6xl mb-4">🎉</div>
            <h2 className="text-4xl font-bold text-yellow-500 mb-2">太美味了！</h2>
            <p className="text-xl text-game-brown mb-2 font-medium">第 {level.id} 关 完成！</p>
            <p className="text-md text-amber-700 mb-6">总步数: {moves}</p>
            
            {isFirstClear && (
              <div className="bg-orange-100 text-orange-600 p-3 rounded-xl mb-6 font-bold border-2 border-orange-200">
                🎁 首次通关奖励！
              </div>
            )}

            <button 
              onClick={() => onWin(level.id)}
              className="w-full py-4 bg-yellow-400 hover:bg-yellow-500 text-white rounded-2xl font-bold text-xl shadow-md transition-colors"
            >
              继续
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
}
