<template>
  <div class="mode-selection">
    <h2>选择难度</h2>

    <div class="difficulty-options">
      <button
        v-for="(config, key) in difficultyConfig"
        :key="key"
        class="difficulty-btn"
        :class="{ active: selectedDifficulty === key }"
        @click="selectDifficulty(key as Difficulty)"
      >
        <span class="difficulty-name">{{ difficultyNames[key as Difficulty] }}</span>
        <span class="difficulty-speed">速度: {{ config.initialSpeed }}ms</span>
      </button>
    </div>

    <div class="stats">
      <div class="stat-item">
        <span class="stat-label">最高分</span>
        <span class="stat-value">{{ highScore }}</span>
      </div>
    </div>

    <button
      class="start-btn"
      :disabled="!selectedDifficulty"
      @click="handleStart"
    >
      开始游戏
    </button>

    <p class="tips">
      使用 <kbd>↑</kbd> <kbd>↓</kbd> <kbd>←</kbd> <kbd>→</kbd> 或 <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> 控制方向<br>
      按 <kbd>空格</kbd> 暂停游戏
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import type { Difficulty } from '../types';
import { DIFFICULTY_CONFIG } from '../types';

defineProps<{
  highScore: number;
}>();

const emit = defineEmits<{
  (e: 'start', difficulty: Difficulty): void;
}>();

const selectedDifficulty = ref<Difficulty>('medium');
const difficultyConfig = DIFFICULTY_CONFIG;

const difficultyNames: Record<Difficulty, string> = {
  easy: '简单',
  medium: '中等',
  hard: '困难',
};

const selectDifficulty = (diff: Difficulty): void => {
  selectedDifficulty.value = diff;
};

const handleStart = (): void => {
  emit('start', selectedDifficulty.value);
};
</script>

<style scoped>
.mode-selection {
  text-align: center;
  padding: 30px;
}

h2 {
  color: var(--message-text);
  margin-bottom: 30px;
  font-size: 1.8rem;
}

.difficulty-options {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-bottom: 30px;
  flex-wrap: wrap;
}

.difficulty-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px 24px;
  border: 2px solid #0f3460;
  border-radius: 12px;
  background: rgba(15, 52, 96, 0.3);
  color: #fff;
  cursor: pointer;
  transition: all 0.3s ease;
  min-width: 120px;
}

.difficulty-btn:hover {
  background: rgba(15, 52, 96, 0.5);
  transform: translateY(-2px);
}

.difficulty-btn.active {
  border-color: #00d9ff;
  background: rgba(0, 217, 255, 0.2);
  box-shadow: 0 0 15px rgba(0, 217, 255, 0.3);
}

.difficulty-name {
  font-size: 1.2rem;
  font-weight: bold;
  margin-bottom: 6px;
}

.difficulty-speed {
  font-size: 0.85rem;
  opacity: 0.7;
}

.stats {
  display: flex;
  justify-content: center;
  gap: 30px;
  margin-bottom: 30px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-label {
  color: var(--message-text);
  opacity: 0.7;
  font-size: 0.9rem;
  margin-bottom: 4px;
}

.stat-value {
  color: #00d9ff;
  font-size: 1.5rem;
  font-weight: bold;
}

.start-btn {
  padding: 14px 40px;
  font-size: 1.1rem;
  font-weight: bold;
  color: #fff;
  background: linear-gradient(135deg, #00d9ff 0%, #00a8cc 100%);
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.start-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 217, 255, 0.4);
}

.start-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.tips {
  margin-top: 30px;
  color: var(--message-text);
  opacity: 0.6;
  font-size: 0.9rem;
  line-height: 1.8;
}

kbd {
  background: rgba(255, 255, 255, 0.1);
  padding: 2px 8px;
  border-radius: 4px;
  font-family: monospace;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

@media screen and (max-width: 500px) {
  .difficulty-options {
    flex-direction: column;
    align-items: center;
  }

  .difficulty-btn {
    width: 100%;
    max-width: 200px;
  }
}
</style>
