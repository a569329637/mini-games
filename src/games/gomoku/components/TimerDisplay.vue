<template>
  <div v-if="mode !== 'none'" class="timer-display">
    <template v-if="mode === 'total'">
      <div
        class="timer-player"
        :class="{ active: currentPlayer === Piece.BLACK && isRunning }"
      >
        <span class="timer-label">黑棋</span>
        <span
          class="timer-time"
          :class="{ warning: blackWarning }"
        >
          {{ formattedBlackTime }}
        </span>
      </div>
      <div class="timer-vs">VS</div>
      <div
        class="timer-player"
        :class="{ active: currentPlayer === Piece.WHITE && isRunning }"
      >
        <span class="timer-label">白棋</span>
        <span
          class="timer-time"
          :class="{ warning: whiteWarning }"
        >
          {{ formattedWhiteTime }}
        </span>
      </div>
    </template>

    <template v-if="mode === 'per-move'">
      <div class="timer-per-move">
        <span class="timer-label">剩余时间</span>
        <span
          class="timer-time"
          :class="{ warning: perMoveWarning }"
        >
          {{ formattedPerMoveTime }}
        </span>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { Piece, type TimerMode } from '../types';

interface Props {
  mode: TimerMode;
  formattedBlackTime: string;
  formattedWhiteTime: string;
  formattedPerMoveTime: string;
  blackWarning: boolean;
  whiteWarning: boolean;
  perMoveWarning: boolean;
  currentPlayer: Piece;
  isRunning: boolean;
}

defineProps<Props>();
</script>

<style scoped>
.timer-display {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  margin-bottom: 15px;
  padding: 12px 20px;
  background: var(--card-bg, rgba(255, 255, 255, 0.95));
  border-radius: 12px;
  box-shadow: 0 4px 12px var(--card-shadow, rgba(0, 0, 0, 0.3));
}

.timer-player {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 8px 16px;
  border-radius: 8px;
  opacity: 0.7;
  transition: all 0.3s ease;
}

.timer-player.active {
  opacity: 1;
  background: rgba(76, 175, 80, 0.1);
}

.timer-label {
  font-size: 0.85rem;
  color: var(--text-muted, #666);
  margin-bottom: 4px;
}

.timer-time {
  font-size: 1.5rem;
  font-weight: bold;
  color: var(--text-primary, #333);
  font-family: 'Courier New', monospace;
}

.timer-time.warning {
  color: #f44336;
  animation: timer-warning 0.5s ease-in-out infinite alternate;
}

@keyframes timer-warning {
  from {
    transform: scale(1);
  }
  to {
    transform: scale(1.05);
  }
}

.timer-vs {
  font-size: 1rem;
  color: var(--text-muted, #666);
  font-weight: bold;
}

.timer-per-move {
  display: flex;
  flex-direction: column;
  align-items: center;
}

@media screen and (max-width: 400px) {
  .timer-display {
    gap: 12px;
    padding: 10px 15px;
  }

  .timer-player {
    padding: 6px 12px;
  }

  .timer-time {
    font-size: 1.2rem;
  }

  .timer-label {
    font-size: 0.75rem;
  }
}
</style>
