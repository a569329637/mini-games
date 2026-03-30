<template>
  <div class="board">
    <div
      v-for="y in BOARD_SIZE"
      :key="`row-${y}`"
      class="board-row"
    >
      <div
        v-for="x in BOARD_SIZE"
        :key="`cell-${x}-${y}`"
        class="cell"
        :class="{
          'is-winning': isWinningCell(x - 1, y - 1),
        }"
        @click="handleCellClick(x - 1, y - 1)"
      >
        <span
          v-if="getPiece(x - 1, y - 1) !== Piece.EMPTY"
          class="piece"
          :class="{
            'is-x': getPiece(x - 1, y - 1) === Piece.X,
            'is-o': getPiece(x - 1, y - 1) === Piece.O,
          }"
        >
          {{ getPiece(x - 1, y - 1) === Piece.X ? 'X' : 'O' }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { BOARD_SIZE, Piece } from '../types';
import type { Board, Position } from '../types';

interface Props {
  board: Board;
  winningLine: Position[] | null;
  disabled?: boolean;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  (e: 'move', x: number, y: number): void;
}>();

const getPiece = (x: number, y: number): Piece => {
  return props.board[y]?.[x] ?? Piece.EMPTY;
};

const isWinningCell = (x: number, y: number): boolean => {
  if (!props.winningLine) return false;
  return props.winningLine.some((p) => p.x === x && p.y === y);
};

const handleCellClick = (x: number, y: number): void => {
  if (props.disabled) return;
  if (getPiece(x, y) !== Piece.EMPTY) return;
  emit('move', x, y);
};
</script>

<style scoped>
.board {
  display: inline-grid;
  grid-template-rows: repeat(3, 1fr);
  gap: 8px;
  background: var(--board-bg, #333);
  padding: 8px;
  border-radius: 12px;
  box-shadow: 0 10px 30px var(--card-shadow, rgba(0, 0, 0, 0.3));
}

.board-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.cell {
  width: 80px;
  height: 80px;
  background: var(--card-bg, white);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.2s ease, transform 0.1s ease;
  user-select: none;
}

.cell:hover {
  background: rgba(255, 255, 255, 0.9);
}

.cell:active {
  transform: scale(0.95);
}

.cell.is-winning {
  background: #4caf50;
  animation: pulse 0.5s ease-in-out infinite alternate;
}

.piece {
  font-size: 2.5rem;
  font-weight: bold;
  font-family: 'Arial', sans-serif;
}

.piece.is-x {
  color: #f44336;
}

.piece.is-o {
  color: #2196f3;
}

@keyframes pulse {
  from {
    box-shadow: 0 0 5px #4caf50;
  }
  to {
    box-shadow: 0 0 20px #4caf50;
  }
}

@media screen and (max-width: 400px) {
  .cell {
    width: 70px;
    height: 70px;
  }

  .piece {
    font-size: 2rem;
  }
}
</style>
