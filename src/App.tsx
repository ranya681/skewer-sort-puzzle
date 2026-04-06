/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { LevelConfig } from './types';
import { LEVELS } from './constants';
import GameScene from './GameScene';

const LEVEL_NAMES = [
  "初出茅庐",
  "配方初探",
  "缤纷烤串",
  "进阶配方",
  "终极挑战"
];

export default function App() {
  const [currentLevel, setCurrentLevel] = useState<LevelConfig | null>(null);
  const [clearedLevels, setClearedLevels] = useState<Set<number>>(new Set());

  const handleWin = (levelId: number) => {
    if (!clearedLevels.has(levelId)) {
      setClearedLevels(prev => new Set(prev).add(levelId));
    }
    setCurrentLevel(null);
  };

  return (
    <div className="min-h-screen bg-game-green p-4 md:p-6 font-sans text-game-brown flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center w-full">
        <h1 className="text-5xl md:text-6xl font-black text-center mb-12 text-black drop-shadow-sm tracking-tight">烤串游戏示例</h1>
        {!currentLevel ? (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-10 max-w-4xl mx-auto w-full">
            {LEVELS.map((level, idx) => (
              <button
                key={level.id}
                onClick={() => setCurrentLevel(level)}
                className="relative p-4 bg-game-cream rounded-2xl shadow-xl hover:scale-105 transition-transform border-4 border-white flex flex-col items-center justify-center gap-1 h-32"
              >
                <div className="text-2xl font-bold whitespace-nowrap">第 {level.id} 关</div>
                <div className="text-sm text-amber-700 font-medium whitespace-nowrap">{LEVEL_NAMES[idx] || `Level ${level.id}`}</div>
                {clearedLevels.has(level.id) && (
                  <div className="absolute -top-3 -right-3 w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center text-white font-bold shadow-md border-2 border-white">
                    ★
                  </div>
                )}
              </button>
            ))}
          </div>
        ) : (
          <div className="w-full max-w-4xl mx-auto bg-game-cream p-4 md:p-6 rounded-3xl shadow-xl border-4 border-white flex flex-col">
            <GameScene 
              level={currentLevel} 
              onWin={handleWin} 
              onExit={() => setCurrentLevel(null)} 
              isFirstClear={!clearedLevels.has(currentLevel.id)}
            />
          </div>
        )}
      </div>
    </div>
  );
}
