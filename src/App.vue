<template>
  <div id="app">
    <GameSelector
      v-if="currentGame === null"
      @select-game="selectGame"
    />
    <GomokuGame
      v-else-if="currentGame === 'gomoku'"
    />
    <TicTacToeGame
      v-else-if="currentGame === 'tictactoe'"
    />
    <SnakeGame
      v-else-if="currentGame === 'snake'"
    />

    <!-- 返回游戏选择按钮 -->
    <button
      v-if="currentGame !== null"
      class="btn-back-to-selector"
      @click="backToSelector"
    >
      ← 返回游戏列表
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import GameSelector from '@/components/GameSelector.vue';
import GomokuGame from '@/games/gomoku/GomokuGame.vue';
import TicTacToeGame from '@/games/tictactoe/TicTacToeGame.vue';
import SnakeGame from '@/games/snake/SnakeGame.vue';

const currentGame = ref<string | null>(null);

const selectGame = (gameId: string): void => {
  currentGame.value = gameId;
  localStorage.setItem('last_selected_game', gameId);
};

const backToSelector = (): void => {
  currentGame.value = null;
  localStorage.removeItem('last_selected_game');
};

onMounted(() => {
  const lastGame = localStorage.getItem('last_selected_game');
  if (lastGame) {
    currentGame.value = lastGame;
  }
});
</script>

<style>
/* 全局样式 */
@import './styles/main.css';

.btn-back-to-selector {
  position: fixed;
  top: 20px;
  left: 20px;
  background: rgba(255, 255, 255, 0.9);
  color: #333;
  border: none;
  padding: 10px 20px;
  border-radius: 8px;
  font-size: 0.9rem;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  z-index: 100;
}

.btn-back-to-selector:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.btn-back-to-selector:active {
  transform: translateY(0);
}
</style>
