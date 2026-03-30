<template>
  <div class="mode-selection">
    <h2>选择游戏模式</h2>

    <!-- 所有选择项在一排显示 -->
    <div class="selection-row">
      <!-- 游戏模式选择 -->
      <div class="selection-section mode-section">
        <h3>游戏模式</h3>
        <div class="mode-buttons">
          <button class="btn mode-btn" @click="selectMode('pvp')">
            双人对弈
          </button>
          <button class="btn mode-btn" @click="showDifficulty = !showDifficulty">
            人机对战
          </button>
        </div>
        <!-- 难度选择（人机对战时显示） -->
        <div v-if="showDifficulty" class="difficulty-buttons">
          <button
            v-for="diff in difficulties"
            :key="diff.value"
            class="btn difficulty-btn"
            :class="`difficulty-${diff.value}`"
            @click="selectMode('pve', diff.value)"
          >
            {{ diff.label }}
          </button>
        </div>
      </div>

      <!-- 游戏统计 -->
      <div class="selection-section stats-section">
        <h3>游戏统计</h3>
        <div class="stats-display">
          <div class="stats-item">
            <span class="stats-label">X胜</span>
            <span class="stats-value">{{ stats.xWins }}</span>
          </div>
          <div class="stats-item">
            <span class="stats-label">O胜</span>
            <span class="stats-value">{{ stats.oWins }}</span>
          </div>
          <div class="stats-item">
            <span class="stats-label">平</span>
            <span class="stats-value">{{ stats.draws }}</span>
          </div>
        </div>
        <button class="btn btn-small" @click="emit('resetStats')">
          重置
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import type { GameMode, Difficulty, GameStats } from '../types';

defineProps<{
  stats: GameStats;
}>();

const emit = defineEmits<{
  (e: 'selectMode', mode: GameMode, difficulty?: Difficulty): void;
  (e: 'resetStats'): void;
}>();

const showDifficulty = ref(false);

const difficulties = [
  { value: 'easy' as Difficulty, label: '简单' },
  { value: 'medium' as Difficulty, label: '中等' },
  { value: 'hard' as Difficulty, label: '困难' },
];

const selectMode = (mode: GameMode, difficulty?: Difficulty): void => {
  emit('selectMode', mode, difficulty);
};
</script>

<style scoped>
.mode-selection {
  background: var(--card-bg, rgba(255, 255, 255, 0.95));
  padding: 30px 40px;
  border-radius: 16px;
  box-shadow: 0 10px 30px var(--card-shadow, rgba(0, 0, 0, 0.3));
  transition: background 0.3s ease, box-shadow 0.3s ease;
}

.mode-selection h2 {
  color: var(--text-primary, #333);
  margin-bottom: 25px;
  font-size: 1.6rem;
}

.mode-selection h3 {
  color: var(--text-secondary, #555);
  margin-bottom: 15px;
  font-size: 1rem;
  white-space: nowrap;
}

/* 横向排列的选择区域 */
.selection-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: flex-start;
  gap: 30px;
}

.selection-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 140px;
}

/* 游戏模式部分 */
.mode-section {
  flex: 1;
  min-width: 160px;
}

.mode-buttons {
  display: flex;
  gap: 10px;
  justify-content: center;
  flex-wrap: wrap;
}

.mode-btn {
  padding: 10px 20px;
  font-size: 0.95rem;
}

.difficulty-buttons {
  display: flex;
  gap: 8px;
  justify-content: center;
  flex-wrap: wrap;
  margin-top: 10px;
}

.difficulty-btn {
  padding: 8px 16px;
  font-size: 0.85rem;
}

.difficulty-easy {
  background: var(--btn-primary, #4caf50);
}

.difficulty-easy:hover {
  background: var(--btn-primary-hover, #45a049);
}

.difficulty-medium {
  background: var(--btn-warning, #ff9800);
}

.difficulty-medium:hover {
  background: var(--btn-warning-hover, #e68a00);
}

.difficulty-hard {
  background: #f44336;
}

.difficulty-hard:hover {
  background: #da190b;
}

/* 统计部分 */
.stats-section {
  min-width: 120px;
}

.stats-display {
  display: flex;
  justify-content: center;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 10px;
}

.stats-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 8px 12px;
  background: rgba(0, 0, 0, 0.05);
  border-radius: 8px;
  min-width: 45px;
}

.stats-label {
  font-size: 0.75rem;
  color: var(--text-muted, #666);
  margin-bottom: 3px;
}

.stats-value {
  font-size: 1.2rem;
  font-weight: bold;
  color: var(--text-primary, #333);
}

.btn-small {
  padding: 5px 12px;
  font-size: 0.8rem;
}

/* 响应式适配 */
@media screen and (max-width: 768px) {
  .mode-selection {
    padding: 20px;
  }

  .selection-row {
    gap: 20px;
  }

  .selection-section {
    min-width: 120px;
  }
}

@media screen and (max-width: 600px) {
  .mode-selection {
    padding: 20px 15px;
  }

  .mode-selection h2 {
    font-size: 1.4rem;
    margin-bottom: 20px;
  }

  .selection-row {
    flex-direction: column;
    gap: 20px;
    align-items: stretch;
  }

  .selection-section {
    width: 100%;
    border-top: 1px solid var(--border-color, #eee);
    padding-top: 15px;
  }

  .selection-section:first-child {
    border-top: none;
    padding-top: 0;
  }

  .mode-buttons,
  .difficulty-buttons,
  .stats-display {
    gap: 8px;
  }

  .mode-btn,
  .difficulty-btn {
    flex: 1;
    min-width: 80px;
  }
}

@media screen and (max-width: 400px) {
  .mode-selection {
    padding: 15px 10px;
    margin: 5px;
  }

  .mode-selection h2 {
    font-size: 1.2rem;
  }

  .mode-selection h3 {
    font-size: 0.9rem;
  }

  .mode-btn {
    padding: 8px 16px;
    font-size: 0.9rem;
  }

  .difficulty-btn {
    padding: 6px 12px;
    font-size: 0.8rem;
  }

  .stats-item {
    padding: 6px 10px;
    min-width: 40px;
  }

  .stats-value {
    font-size: 1rem;
  }
}
</style>
