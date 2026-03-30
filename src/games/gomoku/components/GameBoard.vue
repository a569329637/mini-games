<template>
  <div class="board-wrapper">
    <div class="board" :style="boardStyle">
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
            'is-star': isStarPoint(x - 1, y - 1),
            'is-last': isLastMovePosition(x - 1, y - 1),
          }"
          @click="handleCellClick(x - 1, y - 1)"
        >
          <div
            v-if="getPiece(x - 1, y - 1) !== Piece.EMPTY"
            class="piece"
            :class="{
              'is-black': getPiece(x - 1, y - 1) === Piece.BLACK,
              'is-white': getPiece(x - 1, y - 1) === Piece.WHITE,
              'is-winning': isWinningPiece(x - 1, y - 1),
              'is-ai-last': isAILastMove(x - 1, y - 1),
            }"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { BOARD_SIZE, Piece, STAR_POINTS } from '../types';
import type { Board, Position } from '../types';

interface Props {
  board: Board;
  winningPieces: Position[] | null;
  lastMove: Position | null;
  aiLastMove: Position | null;
  disabled?: boolean;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  (e: 'move', x: number, y: number): void;
}>();

// 计算棋盘单元格大小，确保移动端自适应
const cellSize = computed(() => {
  // 获取视口宽度，预留边距
  const viewportWidth = typeof window !== 'undefined' ? window.innerWidth : 800;
  const padding = 40; // 页面边距
  const boardPadding = 20; // 棋盘内边距
  const maxBoardSize = viewportWidth - padding - boardPadding * 2;
  const calculatedSize = Math.floor(maxBoardSize / BOARD_SIZE);
  // 限制最小和最大尺寸
  return Math.max(20, Math.min(40, calculatedSize));
});

const boardStyle = computed(() => ({
  gridTemplateColumns: `repeat(${BOARD_SIZE}, ${cellSize.value}px)`,
  gridTemplateRows: `repeat(${BOARD_SIZE}, ${cellSize.value}px)`,
}));

const getPiece = (x: number, y: number): Piece => {
  return props.board[y]?.[x] ?? Piece.EMPTY;
};

const isStarPoint = (x: number, y: number): boolean => {
  return STAR_POINTS.some((p) => p.x === x && p.y === y);
};

const isWinningPiece = (x: number, y: number): boolean => {
  if (!props.winningPieces) return false;
  return props.winningPieces.some((p) => p.x === x && p.y === y);
};

const isLastMovePosition = (x: number, y: number): boolean => {
  if (!props.lastMove) return false;
  return props.lastMove.x === x && props.lastMove.y === y;
};

const isAILastMove = (x: number, y: number): boolean => {
  if (!props.aiLastMove) return false;
  return props.aiLastMove.x === x && props.aiLastMove.y === y;
};

const handleCellClick = (x: number, y: number): void => {
  if (props.disabled) return;
  if (getPiece(x, y) !== Piece.EMPTY) return;
  emit('move', x, y);
};
</script>

<style scoped>
.board-wrapper {
  width: 100%;
  display: flex;
  justify-content: center;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

.board {
  display: inline-grid;
  background: var(--board-bg, #dcb35c);
  padding: 10px;
  border-radius: 8px;
  box-shadow: 0 10px 30px var(--card-shadow, rgba(0, 0, 0, 0.3));
  user-select: none;
  transition: background 0.3s ease;
}

.board-row {
  display: contents;
}

.cell {
  position: relative;
  cursor: pointer;
  touch-action: manipulation;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 棋盘线条 - 使用伪元素绘制 */
.cell::before,
.cell::after {
  content: '';
  position: absolute;
  background: var(--board-line, #8b7355);
}

/* 水平线 */
.cell::before {
  top: 50%;
  left: 0;
  right: 0;
  height: 1px;
  transform: translateY(-50%);
}

/* 垂直线 */
.cell::after {
  left: 50%;
  top: 0;
  bottom: 0;
  width: 1px;
  transform: translateX(-50%);
}

/* 边缘格子的线条调整 - 使用行/列选择器 */
.board-row:first-child .cell::before {
  top: 50%;
  bottom: 0;
  height: auto;
}

.board-row:last-child .cell::before {
  top: 0;
  height: 50%;
}

/* 第一列的垂直线 */
.cell:first-child::after {
  left: 50%;
  right: 0;
  width: auto;
}

/* 最后一列的垂直线 */
.cell:last-child::after {
  left: 0;
  width: 50%;
}

/* 星位点标记 */
.cell.is-star::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 4px;
  height: 4px;
  background: var(--board-line, #8b7355);
  border-radius: 50%;
  z-index: 1;
}

/* 最后落子标记 */
.cell.is-last::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 6px;
  height: 6px;
  background: #ff6b6b;
  border-radius: 50%;
  z-index: 2;
}

.piece {
  width: 85%;
  height: 85%;
  border-radius: 50%;
  z-index: 3;
  position: relative;
}

.piece.is-black {
  background: radial-gradient(circle at 30% 30%, #555, #000);
  box-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
}

.piece.is-white {
  background: radial-gradient(circle at 30% 30%, #fff, #ccc);
  box-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}

.piece.is-winning {
  animation: pulse 0.5s ease-in-out infinite alternate;
}

.piece.is-ai-last {
  box-shadow: 0 0 10px #ff0, 0 0 20px #ff0, 2px 2px 4px rgba(0, 0, 0, 0.5);
}

@keyframes pulse {
  from {
    box-shadow: 0 0 5px #ff0, 0 0 10px #ff0;
  }
  to {
    box-shadow: 0 0 15px #ff0, 0 0 25px #ff0;
  }
}

.cell:hover::before {
  background: #ff6b6b;
}

/* 触摸设备优化 */
@media (hover: none) and (pointer: coarse) {
  .cell:hover::before {
    background: var(--board-line, #8b7355);
  }
}

/* 移动端适配 */
@media screen and (max-width: 600px) {
  .board {
    padding: 8px;
  }
}

@media screen and (max-width: 400px) {
  .board {
    padding: 6px;
  }
}
</style>
