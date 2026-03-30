/**
 * 响应式布局 Composable
 * 动态计算棋盘格子尺寸以适应不同屏幕
 */
import { ref, onMounted, onUnmounted } from 'vue';

interface ResponsiveOptions {
  boardSize: number;
  minCellSize?: number;
  maxCellSize?: number;
  defaultCellSize?: number;
}

// 边距预留
const CONTAINER_PADDING = 40;
const BOARD_PADDING = 20;
const SAFETY_MARGIN = 10;

export function useResponsive(options: ResponsiveOptions) {
  const {
    boardSize,
    minCellSize = 20,
    maxCellSize = 40,
    defaultCellSize = 40,
  } = options;

  const cellSize = ref(defaultCellSize);
  const pieceSize = ref(Math.floor(defaultCellSize * 0.85));
  const boardPadding = ref(10);

  /**
   * 计算最佳格子尺寸
   */
  const calculateCellSize = (): void => {
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    const availableWidth = viewportWidth - CONTAINER_PADDING - BOARD_PADDING - SAFETY_MARGIN;
    let size = Math.floor((availableWidth - BOARD_PADDING * 2) / boardSize);
    size = Math.max(minCellSize, Math.min(maxCellSize, size));

    if (viewportHeight < 600) {
      const availableHeight = viewportHeight - 200;
      const sizeByHeight = Math.floor((availableHeight - BOARD_PADDING * 2) / boardSize);
      size = Math.min(size, sizeByHeight);
      size = Math.max(minCellSize, size);
    }

    cellSize.value = size;
    pieceSize.value = Math.floor(size * 0.85);
    boardPadding.value = Math.max(6, Math.floor(size * 0.25));

    applyCSSVariables();
  };

  /**
   * 应用 CSS 变量到文档根元素
   */
  const applyCSSVariables = (): void => {
    const root = document.documentElement;
    root.style.setProperty('--cell-size', `${cellSize.value}px`);
    root.style.setProperty('--piece-size', `${pieceSize.value}px`);
    root.style.setProperty('--board-padding', `${boardPadding.value}px`);
  };

  /**
   * 处理窗口大小变化（防抖）
   */
  let resizeTimeout: number | null = null;
  const handleResize = (): void => {
    if (resizeTimeout) {
      clearTimeout(resizeTimeout);
    }
    resizeTimeout = window.setTimeout(() => {
      calculateCellSize();
    }, 100);
  };

  /**
   * 处理屏幕方向变化
   */
  const handleOrientationChange = (): void => {
    setTimeout(() => {
      calculateCellSize();
    }, 200);
  };

  /**
   * 初始化响应式布局
   */
  const initResponsive = (): void => {
    calculateCellSize();
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleOrientationChange);
  };

  /**
   * 清理事件监听
   */
  const cleanup = (): void => {
    window.removeEventListener('resize', handleResize);
    window.removeEventListener('orientationchange', handleOrientationChange);
    if (resizeTimeout) {
      clearTimeout(resizeTimeout);
    }
  };

  onMounted(() => {
    initResponsive();
  });

  onUnmounted(() => {
    cleanup();
  });

  return {
    cellSize,
    pieceSize,
    boardPadding,
    calculateCellSize,
    initResponsive,
    cleanup,
  };
}
