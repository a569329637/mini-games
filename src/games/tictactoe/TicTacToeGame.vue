<template>
  <div class="container">
    <h1>井字棋</h1>

    <!-- 模式选择界面 -->
    <ModeSelection
      v-if="currentView === 'menu'"
      :stats="game.stats.value"
      @select-mode="handleSelectMode"
      @reset-stats="handleResetStats"
    />

    <!-- 游戏界面 -->
    <div v-if="currentView === 'game'" class="game-area">
      <!-- 游戏信息 -->
      <div class="game-info">
        <div class="current-player">
          当前玩家: {{ game.currentPlayerName.value }}
        </div>
        <div class="game-stats-inline">
          X{{ game.stats.value.xWins }} : O{{ game.stats.value.oWins }}
        </div>
      </div>

      <div class="game-controls">
        <button class="btn btn-warning" :disabled="!game.canUndo.value" @click="handleUndo">
          悔棋
        </button>
        <button class="btn" @click="handleRestart">重新开始</button>
        <button class="btn btn-secondary" @click="handleBackToMenu">返回菜单</button>
      </div>

      <!-- 棋盘 -->
      <GameBoard
        :board="game.board.value"
        :winning-line="game.winningLine.value"
        :disabled="game.gameOver.value || (gameMode === 'pve' && game.currentPlayer.value === ai.aiPlayer.value)"
        @move="handleMove"
      />

      <!-- AI 思考提示 -->
      <div v-if="ai.isThinking.value" class="ai-thinking">
        AI 思考中...
      </div>

      <!-- 消息 -->
      <div class="message">{{ game.message.value }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { GameBoard, ModeSelection } from './components';
import { useGame, useAI } from './composables';
import { useSound } from '../shared/composables';
import { Piece, type GameMode, type Difficulty } from './types';

// 状态管理
const game = useGame();
const ai = useAI();
const sound = useSound();

// 视图状态
type ViewType = 'menu' | 'game';
const currentView = ref<ViewType>('menu');
const gameMode = ref<GameMode>('pvp');

// 生命周期
onMounted(() => {
  game.loadStats();
  sound.initSound();

  if (game.hasValidSave()) {
    const shouldRestore = confirm('检测到未完成的游戏，是否继续？');
    if (shouldRestore) {
      handleRestore();
    } else {
      game.clearSave();
    }
  }
});

// 事件处理
const handleSelectMode = (mode: GameMode, difficulty?: Difficulty): void => {
  gameMode.value = mode;

  game.initGame({
    mode,
    difficulty,
  });

  if (mode === 'pve' && difficulty) {
    ai.setAIConfig({ player: Piece.O, difficulty });
  }

  currentView.value = 'game';
};

const handleMove = async (x: number, y: number): Promise<void> => {
  if (game.gameOver.value) return;
  if (gameMode.value === 'pve' && game.currentPlayer.value === ai.aiPlayer.value) return;

  const result = game.makeMove(x, y);

  if (result.win || result.draw) {
    sound.initSound();

    if (result.win) {
      const winner = game.currentPlayer.value;
      const winnerName = winner === Piece.X ? 'X' : gameMode.value === 'pve' ? 'AI' : 'O';
      game.setMessage(`${winnerName} 获胜！`);
      game.recordWin(winner);
      sound.playWinSound();
    } else {
      game.setMessage('平局！');
      game.recordDraw();
      sound.playDrawSound();
    }
    return;
  }

  sound.initSound();
  sound.playMoveSound();

  if (gameMode.value === 'pve' && game.currentPlayer.value === ai.aiPlayer.value && !game.gameOver.value) {
    await handleAIMove();
  }
};

const handleAIMove = async (): Promise<void> => {
  const move = await ai.makeAIMove(game.board.value);

  if (move) {
    const result = game.makeMove(move.x, move.y);

    if (result.win || result.draw) {
      sound.initSound();

      if (result.win) {
        game.setMessage('AI 获胜！');
        game.recordWin(Piece.O);
        sound.playWinSound();
      } else {
        game.setMessage('平局！');
        game.recordDraw();
        sound.playDrawSound();
      }
      return;
    }

    sound.initSound();
    sound.playMoveSound();
  }
};

const handleUndo = (): void => {
  game.undoMove();
};

const handleRestart = (): void => {
  game.restartGame();
};

const handleBackToMenu = (): void => {
  game.saveGame();
  currentView.value = 'menu';
  game.loadStats();
};

const handleResetStats = (): void => {
  if (confirm('确定要重置所有统计数据吗？')) {
    game.resetStats();
  }
};

const handleRestore = (): void => {
  const success = game.restoreGame();
  if (success) {
    currentView.value = 'game';

    if (game.gameMode.value === 'pve') {
      ai.setAIConfig({ player: Piece.O, difficulty: game.difficulty.value });
    }

    if (game.gameMode.value === 'pve' && game.currentPlayer.value === ai.aiPlayer.value && !game.gameOver.value) {
      handleAIMove();
    }
  }
};
</script>

<style scoped>
.container {
  text-align: center;
  padding: 20px;
}

.game-area {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.game-info {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  margin-bottom: 15px;
  flex-wrap: wrap;
}

.game-controls {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.current-player {
  background: var(--card-bg);
  padding: 10px 20px;
  border-radius: 8px;
  font-size: 1.1rem;
  color: var(--text-primary);
}

.game-stats-inline {
  background: var(--card-bg);
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 0.95rem;
  color: var(--text-primary);
}

.ai-thinking {
  background: rgba(255, 193, 7, 0.9);
  padding: 10px 20px;
  border-radius: 8px;
  font-size: 1.1rem;
  color: var(--text-primary);
  animation: blink 1s ease-in-out infinite;
  margin-top: 15px;
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.message {
  margin-top: 20px;
  font-size: 1.5rem;
  color: var(--message-text);
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
  min-height: 40px;
}

.btn {
  background: var(--btn-primary);
  color: white;
  border: none;
  padding: 10px 25px;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  transition: background 0.3s, transform 0.1s;
}

.btn:hover {
  background: var(--btn-primary-hover);
}

.btn:active {
  transform: scale(0.98);
}

.btn-secondary {
  background: var(--btn-secondary);
}

.btn-secondary:hover {
  background: var(--btn-secondary-hover);
}

.btn-warning {
  background: var(--btn-warning);
}

.btn-warning:hover {
  background: var(--btn-warning-hover);
}

.btn-warning:disabled {
  background: #ccc;
  cursor: not-allowed;
}

@media screen and (max-width: 400px) {
  .container {
    padding: 8px;
  }

  .game-info {
    gap: 10px;
    margin-bottom: 10px;
  }

  .current-player {
    padding: 6px 12px;
    font-size: 1rem;
  }

  .btn {
    padding: 8px 16px;
    font-size: 0.9rem;
  }

  .message {
    font-size: 1.2rem;
    margin-top: 15px;
  }
}
</style>
