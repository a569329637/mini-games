<template>
  <div class="container">
    <h1>贪吃蛇</h1>

    <!-- 模式选择界面 -->
    <ModeSelection
      v-if="currentView === 'menu'"
      :high-score="game.highScore.value"
      @start="handleStart"
    />

    <!-- 游戏界面 -->
    <div v-if="currentView === 'game'" class="game-area">
      <!-- 游戏信息 -->
      <div class="game-info">
        <div class="score-display">
          <span class="score-label">分数</span>
          <span class="score-value">{{ game.score.value }}</span>
        </div>
        <div class="high-score-display">
          <span class="high-score-label">最高分</span>
          <span class="high-score-value">{{ game.highScore.value }}</span>
        </div>
      </div>

      <!-- 游戏画布 -->
      <div class="board-wrapper">
        <GameBoard
          :snake="game.snake.value"
          :food="game.food.value"
        />

        <!-- 暂停遮罩 -->
        <div v-if="game.isPaused.value" class="pause-overlay" @click="handleResume">
          <div class="pause-content">
            <span>暂停中</span>
            <span class="pause-hint">点击继续</span>
          </div>
        </div>

        <!-- 游戏结束遮罩 -->
        <div v-if="game.isGameOver.value" class="gameover-overlay">
          <div class="gameover-content">
            <span class="gameover-title">游戏结束</span>
            <span class="gameover-score">得分: {{ game.score.value }}</span>
            <div class="gameover-buttons">
              <button class="btn btn-primary" @click="handleRestart">再来一局</button>
              <button class="btn btn-secondary" @click="handleBackToMenu">返回菜单</button>
            </div>
          </div>
        </div>
      </div>

      <!-- 操作按钮 -->
      <div class="game-controls">
        <button
          v-if="game.isPlaying.value"
          class="btn btn-warning"
          @click="handlePause"
        >
          暂停
        </button>
        <button
          v-if="game.isPaused.value"
          class="btn btn-primary"
          @click="handleResume"
        >
          继续
        </button>
        <button class="btn btn-secondary" @click="handleBackToMenu">返回菜单</button>
      </div>

      <!-- 移动端控制 -->
      <div class="mobile-controls">
        <button class="control-btn" @click="handleDirection('UP')">↑</button>
        <div class="control-row">
          <button class="control-btn" @click="handleDirection('LEFT')">←</button>
          <button class="control-btn" @click="handleDirection('DOWN')">↓</button>
          <button class="control-btn" @click="handleDirection('RIGHT')">→</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { GameBoard, ModeSelection } from './components';
import { useGame } from './composables';
import { Direction, type Difficulty } from './types';

// 游戏逻辑
const game = useGame();

// 视图状态
type ViewType = 'menu' | 'game';
const currentView = ref<ViewType>('menu');

// 开始游戏
const handleStart = (difficulty: Difficulty): void => {
  game.initGame(difficulty);
  currentView.value = 'game';
  game.startGame();
};

// 暂停游戏
const handlePause = (): void => {
  game.pauseGame();
};

// 继续游戏
const handleResume = (): void => {
  game.resumeGame();
};

// 重新开始
const handleRestart = (): void => {
  game.initGame(game.difficulty.value);
  game.startGame();
};

// 返回菜单
const handleBackToMenu = (): void => {
  if (game.isPlaying.value) {
    game.pauseGame();
    game.saveGame();
  }
  currentView.value = 'menu';
};

// 方向控制（移动端）
const handleDirection = (dir: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT'): void => {
  const directionMap = {
    UP: Direction.UP,
    DOWN: Direction.DOWN,
    LEFT: Direction.LEFT,
    RIGHT: Direction.RIGHT,
  };
  game.setDirection(directionMap[dir]);
};

// 生命周期
onMounted(() => {
  // 检查是否有存档
  if (game.hasSave()) {
    // 可以选择恢复存档，这里简单起见直接清除
    game.clearSave();
  }
});
</script>

<style scoped>
@import './styles/main.css';

.container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
  min-height: 100vh;
}

h1 {
  color: var(--message-text);
  margin-bottom: 20px;
  font-size: 2.5rem;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}

.game-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.game-info {
  display: flex;
  justify-content: center;
  gap: 40px;
  margin-bottom: 10px;
}

.score-display,
.high-score-display {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.score-label,
.high-score-label {
  color: var(--message-text);
  opacity: 0.7;
  font-size: 0.9rem;
}

.score-value {
  color: #00d9ff;
  font-size: 2rem;
  font-weight: bold;
}

.high-score-value {
  color: #ffd700;
  font-size: 1.5rem;
  font-weight: bold;
}

.board-wrapper {
  position: relative;
}

.pause-overlay,
.gameover-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 8px;
}

.pause-content,
.gameover-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  color: #fff;
  gap: 10px;
}

.pause-content {
  cursor: pointer;
}

.pause-content span:first-child {
  font-size: 1.8rem;
  font-weight: bold;
}

.pause-hint {
  opacity: 0.6;
  font-size: 0.9rem;
}

.gameover-title {
  font-size: 2rem;
  font-weight: bold;
  color: #ff6b6b;
}

.gameover-score {
  font-size: 1.2rem;
  margin-bottom: 20px;
}

.gameover-buttons {
  display: flex;
  gap: 12px;
}

.game-controls {
  display: flex;
  gap: 12px;
}

.mobile-controls {
  display: none;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  margin-top: 20px;
}

.control-row {
  display: flex;
  gap: 8px;
}

.control-btn {
  width: 50px;
  height: 50px;
  border: 2px solid #0f3460;
  border-radius: 8px;
  background: rgba(15, 52, 96, 0.5);
  color: #fff;
  font-size: 1.2rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.control-btn:active {
  background: rgba(0, 217, 255, 0.3);
  transform: scale(0.95);
}

@media screen and (max-width: 500px) {
  h1 {
    font-size: 1.8rem;
  }

  .mobile-controls {
    display: flex;
  }

  .game-info {
    gap: 20px;
  }

  .score-value {
    font-size: 1.5rem;
  }
}
</style>
