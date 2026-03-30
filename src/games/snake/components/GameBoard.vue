<template>
  <div class="game-board" :style="boardStyle">
    <!-- 绘制蛇 -->
    <div
      v-for="(segment, index) in snake"
      :key="`snake-${index}`"
      class="snake-segment"
      :class="{ 'snake-head': index === 0 }"
      :style="getSegmentStyle(segment)"
    />

    <!-- 绘制食物 -->
    <div
      v-if="food"
      class="food"
      :style="getSegmentStyle(food)"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { SnakeSegment, Food } from '../types';
import { BOARD_CONFIG } from '../types';

defineProps<{
  snake: SnakeSegment[];
  food: Food;
}>();

const boardStyle = computed(() => ({
  width: `${BOARD_CONFIG.cols * BOARD_CONFIG.cellSize}px`,
  height: `${BOARD_CONFIG.rows * BOARD_CONFIG.cellSize}px`,
}));

const getSegmentStyle = (position: { x: number; y: number }) => ({
  left: `${position.x * BOARD_CONFIG.cellSize}px`,
  top: `${position.y * BOARD_CONFIG.cellSize}px`,
  width: `${BOARD_CONFIG.cellSize - 2}px`,
  height: `${BOARD_CONFIG.cellSize - 2}px`,
});
</script>

<style scoped>
.game-board {
  position: relative;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
  border: 3px solid #0f3460;
  border-radius: 8px;
  box-shadow:
    0 0 20px rgba(15, 52, 96, 0.5),
    inset 0 0 30px rgba(0, 0, 0, 0.3);
}

.snake-segment {
  position: absolute;
  background: linear-gradient(135deg, #00d9ff 0%, #00a8cc 100%);
  border-radius: 4px;
  box-shadow: 0 0 8px rgba(0, 217, 255, 0.6);
  transition: all 0.05s ease;
}

.snake-head {
  background: linear-gradient(135deg, #00ff88 0%, #00cc6a 100%);
  border-radius: 6px;
  box-shadow: 0 0 12px rgba(0, 255, 136, 0.8);
}

.food {
  position: absolute;
  background: linear-gradient(135deg, #ff6b6b 0%, #ee5a5a 100%);
  border-radius: 50%;
  box-shadow: 0 0 10px rgba(255, 107, 107, 0.8);
  animation: pulse 1s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% {
    transform: scale(0.9);
    opacity: 0.9;
  }
  50% {
    transform: scale(1);
    opacity: 1;
  }
}
</style>
