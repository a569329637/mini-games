<template>
  <div class="container">
    <h1>五子棋</h1>

    <!-- 恢复游戏提示 -->
    <RestorePrompt
      :visible="showRestorePrompt"
      @restore="handleRestore"
      @new-game="handleNewGame"
    />

    <!-- 模式选择界面 -->
    <ModeSelection
      v-if="currentView === 'menu'"
      :stats="stats.getStats()"
      @select-mode="handleSelectMode"
      @reset-stats="handleResetStats"
    />

    <!-- 游戏界面 -->
    <div v-if="currentView === 'game'" class="game-area">
      <!-- 计时器 -->
      <TimerDisplay
        :mode="timer.mode.value"
        :formatted-black-time="timer.formattedBlackTime.value"
        :formatted-white-time="timer.formattedWhiteTime.value"
        :formatted-per-move-time="timer.formattedPerMoveTime.value"
        :black-warning="timer.blackWarning.value"
        :white-warning="timer.whiteWarning.value"
        :per-move-warning="timer.perMoveWarning.value"
        :current-player="game.currentPlayer.value"
        :is-running="timer.isRunning.value"
      />

      <!-- 游戏信息 -->
      <div class="game-info">
        <div class="current-player">
          当前玩家: {{ game.currentPlayerName.value }}
        </div>
        <div class="game-stats-inline">
          黑{{ stats.stats.value.blackWins }} : 白{{ stats.stats.value.whiteWins }}
        </div>
        <button class="btn btn-warning" :disabled="!game.canUndo.value" @click="handleUndo">
          悔棋
        </button>
        <button class="btn" @click="handleRestart">重新开始</button>
        <button class="btn btn-secondary" @click="handleBackToMenu">返回菜单</button>
      </div>

      <!-- 棋盘 -->
      <GameBoard
        :board="game.board.value"
        :winning-pieces="game.winningPieces.value"
        :last-move="game.lastMove.value"
        :ai-last-move="aiLastMove"
        :disabled="game.gameOver.value || (gameMode === 'pve' && game.currentPlayer.value === ai.aiPlayer.value)"
        @move="handleMove"
      />

      <!-- 消息 -->
      <div class="message">{{ game.message.value }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { GameBoard, ModeSelection, TimerDisplay, RestorePrompt } from './components';
import { useGame, useAI, useStats } from './composables';
import { useTimer, useSound } from '../shared/composables';
import { Piece, type GameMode, type Difficulty, type TimerMode, type TimeConfig, type Position } from './types';

// 状态管理
const game = useGame();
const ai = useAI();
const timer = useTimer();
const stats = useStats();
const sound = useSound();

// 视图状态
type ViewType = 'menu' | 'game';
const currentView = ref<ViewType>('menu');
const showRestorePrompt = ref(false);
const gameMode = ref<GameMode>('pvp');
const aiLastMove = ref<Position | null>(null);

// 生命周期
onMounted(() => {
  stats.loadStats();
  sound.initSound();

  if (game.hasValidSave()) {
    showRestorePrompt.value = true;
  }
});

// 事件处理
const handleSelectMode = (
  mode: GameMode,
  difficulty?: Difficulty,
  timerMode?: TimerMode,
  timerConfig?: TimeConfig
): void => {
  gameMode.value = mode;

  game.initGame({
    mode,
    difficulty,
    timerMode,
    timerConfig,
  });

  if (mode === 'pve' && difficulty) {
    ai.setAIConfig({ player: Piece.WHITE, difficulty });
  }

  if (timerMode && timerConfig) {
    timer.initTimer(timerMode, timerConfig);
    timer.onTimeout(handleTimeout);
  }

  aiLastMove.value = null;
  currentView.value = 'game';

  if (timerMode && timerMode !== 'none') {
    timer.startTimer(Piece.BLACK);
  }
};

const handleMove = async (x: number, y: number): Promise<void> => {
  if (game.gameOver.value) return;
  if (gameMode.value === 'pve' && game.currentPlayer.value === ai.aiPlayer.value) return;

  const result = game.makeMove(x, y);

  if (result.win || result.draw) {
    timer.stopTimer();
    sound.initSound();

    if (result.win) {
      const winner = game.currentPlayer.value;
      const winnerName = winner === Piece.BLACK ? '黑棋' : gameMode.value === 'pve' ? 'AI' : '白棋';
      game.setMessage(`${winnerName} 获胜！`);
      stats.recordWin(winner);
      sound.playWinSound();
    } else {
      game.setMessage('平局！');
      stats.recordDraw();
      sound.playDrawSound();
    }
    return;
  }

  sound.initSound();
  sound.playMoveSound();
  timer.switchPlayer(game.currentPlayer.value);

  if (gameMode.value === 'pve' && game.currentPlayer.value === ai.aiPlayer.value && !game.gameOver.value) {
    await handleAIMove();
  }
};

const handleAIMove = async (): Promise<void> => {
  const move = await ai.makeAIMove(game.board.value);

  if (move) {
    aiLastMove.value = { ...move };
    const result = game.makeMove(move.x, move.y);

    if (result.win || result.draw) {
      timer.stopTimer();
      sound.initSound();

      if (result.win) {
        game.setMessage('AI 获胜！');
        stats.recordWin(Piece.WHITE);
        sound.playWinSound();
      } else {
        game.setMessage('平局！');
        stats.recordDraw();
        sound.playDrawSound();
      }
      return;
    }

    sound.initSound();
    sound.playMoveSound();
    timer.switchPlayer(game.currentPlayer.value);
  }
};

const handleTimeout = (timeoutPlayer: Piece): void => {
  game.gameOver.value = true;
  game.clearSave();

  const winner = timeoutPlayer === Piece.BLACK ? Piece.WHITE : Piece.BLACK;
  const winnerName = winner === Piece.BLACK ? '黑棋' : '白棋';
  const loserName = timeoutPlayer === Piece.BLACK ? '黑棋' : '白棋';

  game.setMessage(`${loserName} 超时，${winnerName} 获胜！`);
  stats.recordWin(winner);
  sound.initSound();
  sound.playWinSound();
};

const handleUndo = (): void => {
  game.undoMove();
  aiLastMove.value = null;

  if (gameMode.value === 'pve' && game.currentPlayer.value === Piece.BLACK) {
    timer.stopTimer();
    if (timer.mode.value !== 'none') {
      timer.startTimer(Piece.BLACK);
    }
  }
};

const handleRestart = (): void => {
  game.restartGame();
  aiLastMove.value = null;

  timer.stopTimer();
  if (timer.mode.value !== 'none') {
    timer.resetTimer();
    timer.startTimer(Piece.BLACK);
  }
};

const handleBackToMenu = (): void => {
  timer.stopTimer();
  game.saveGame();
  currentView.value = 'menu';
  stats.loadStats();
};

const handleResetStats = (): void => {
  if (confirm('确定要重置所有统计数据吗？')) {
    stats.resetStats();
  }
};

const handleRestore = (): void => {
  const success = game.restoreGame();
  if (success) {
    currentView.value = 'game';
    showRestorePrompt.value = false;

    if (game.gameMode.value === 'pve') {
      ai.setAIConfig({ player: Piece.WHITE, difficulty: game.difficulty.value });
    }

    if (game.timerMode.value !== 'none') {
      timer.initTimer(game.timerMode.value, game.timerConfig.value);
      timer.onTimeout(handleTimeout);
      if (!game.gameOver.value) {
        timer.startTimer(game.currentPlayer.value);
      }
    }

    if (game.gameMode.value === 'pve' && game.currentPlayer.value === ai.aiPlayer.value && !game.gameOver.value) {
      handleAIMove();
    }
  }
};

const handleNewGame = (): void => {
  game.clearSave();
  showRestorePrompt.value = false;
};
</script>

<style scoped>
@import './styles/main.css';
</style>
