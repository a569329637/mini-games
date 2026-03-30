<template>
  <div class="game-selector">
    <h1>小游戏合集</h1>
    <p class="subtitle">选择你想玩的游戏</p>

    <div class="games-grid">
      <div
        v-for="game in games"
        :key="game.id"
        class="game-card"
        @click="selectGame(game.id)"
      >
        <div class="game-icon">{{ game.icon }}</div>
        <h3 class="game-name">{{ game.name }}</h3>
        <p class="game-description">{{ game.description }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { GameInfo } from '@/games/shared/types';

const games: GameInfo[] = [
  {
    id: 'gomoku',
    name: '五子棋',
    description: '经典的双人对弈游戏，五子连珠即为胜利',
    icon: '⚫⚪',
    component: 'GomokuGame',
  },
  {
    id: 'tictactoe',
    name: '井字棋',
    description: '简单易上手的三子连珠游戏',
    icon: '⭕❌',
    component: 'TicTacToeGame',
  },
  {
    id: 'snake',
    name: '贪吃蛇',
    description: '经典贪吃蛇游戏，三种难度等你挑战',
    icon: '🐍',
    component: 'SnakeGame',
  },
];

const emit = defineEmits<{
  (e: 'selectGame', gameId: string): void;
}>();

const selectGame = (gameId: string): void => {
  emit('selectGame', gameId);
};
</script>

<style scoped>
.game-selector {
  text-align: center;
  padding: 20px;
  max-width: 800px;
  margin: 0 auto;
}

h1 {
  color: var(--message-text);
  margin-bottom: 10px;
  font-size: 2.5rem;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}

.subtitle {
  color: var(--message-text);
  opacity: 0.8;
  margin-bottom: 40px;
  font-size: 1.1rem;
}

.games-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 24px;
  padding: 0 20px;
}

.game-card {
  background: var(--card-bg, rgba(255, 255, 255, 0.95));
  border-radius: 16px;
  padding: 30px 20px;
  cursor: pointer;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  box-shadow: 0 4px 12px var(--card-shadow, rgba(0, 0, 0, 0.3));
}

.game-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 12px 30px var(--card-shadow, rgba(0, 0, 0, 0.4));
}

.game-icon {
  font-size: 3rem;
  margin-bottom: 16px;
}

.game-name {
  color: var(--text-primary, #333);
  font-size: 1.4rem;
  margin-bottom: 10px;
}

.game-description {
  color: var(--text-muted, #666);
  font-size: 0.9rem;
  line-height: 1.5;
}

@media screen and (max-width: 500px) {
  h1 {
    font-size: 1.8rem;
  }

  .subtitle {
    font-size: 1rem;
    margin-bottom: 30px;
  }

  .games-grid {
    grid-template-columns: 1fr;
    gap: 16px;
    padding: 0 10px;
  }

  .game-card {
    padding: 20px 16px;
  }
}
</style>
