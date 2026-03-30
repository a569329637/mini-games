/**
 * 五子棋游戏核心逻辑 Composable
 */
import { ref, computed } from 'vue';
import type { Board, GameMode, Difficulty, TimerMode, TimeConfig, MoveRecord, Position, SaveData } from '../types';
import { Piece, BOARD_SIZE, EMPTY, BLACK, WHITE, SAVE_KEY, STAR_POINTS } from '../types';

export function useGame() {
  // 游戏状态
  const board = ref<Board>([]);
  const currentPlayer = ref<Piece>(BLACK);
  const gameOver = ref<boolean>(false);
  const gameMode = ref<GameMode>('pvp');
  const difficulty = ref<Difficulty>('medium');
  const moveHistory = ref<MoveRecord[]>([]);
  const timerMode = ref<TimerMode>('none');
  const timerConfig = ref<TimeConfig>('10min');
  const winningPieces = ref<Position[] | null>(null);
  const message = ref<string>('');
  const lastMove = ref<Position | null>(null);

  // 计算属性
  const isPlayerTurn = computed(() => {
    if (gameMode.value === 'pvp') return true;
    return currentPlayer.value === BLACK;
  });

  const canUndo = computed(() => {
    return moveHistory.value.length > 0 && !gameOver.value;
  });

  const currentPlayerName = computed(() => {
    if (gameMode.value === 'pve') {
      return currentPlayer.value === WHITE ? 'AI (白棋)' : '玩家 (黑棋)';
    }
    return currentPlayer.value === BLACK ? '黑棋' : '白棋';
  });

  /**
   * 初始化棋盘
   */
  const initBoard = (): void => {
    board.value = Array(BOARD_SIZE)
      .fill(null)
      .map(() => Array(BOARD_SIZE).fill(EMPTY));
  };

  /**
   * 初始化游戏
   */
  const initGame = (config: {
    mode: GameMode;
    difficulty?: Difficulty;
    timerMode?: TimerMode;
    timerConfig?: TimeConfig;
  }): void => {
    gameMode.value = config.mode;
    if (config.difficulty) {
      difficulty.value = config.difficulty;
    }
    if (config.timerMode) {
      timerMode.value = config.timerMode;
    }
    if (config.timerConfig) {
      timerConfig.value = config.timerConfig;
    }

    initBoard();
    currentPlayer.value = BLACK;
    gameOver.value = false;
    moveHistory.value = [];
    winningPieces.value = null;
    message.value = '';
    lastMove.value = null;

    clearSave();
  };

  /**
   * 重新开始游戏
   */
  const restartGame = (): void => {
    initGame({
      mode: gameMode.value,
      difficulty: difficulty.value,
      timerMode: timerMode.value,
      timerConfig: timerConfig.value,
    });
  };

  /**
   * 检查位置是否有效
   */
  const isValidMove = (x: number, y: number): boolean => {
    return (
      x >= 0 &&
      x < BOARD_SIZE &&
      y >= 0 &&
      y < BOARD_SIZE &&
      board.value[y][x] === EMPTY &&
      !gameOver.value
    );
  };

  /**
   * 执行落子
   */
  const makeMove = (x: number, y: number): { win: boolean; draw: boolean; winningPieces: Position[] | null } => {
    if (!isValidMove(x, y)) {
      return { win: false, draw: false, winningPieces: null };
    }

    board.value[y][x] = currentPlayer.value;
    moveHistory.value.push({ x, y, player: currentPlayer.value });
    lastMove.value = { x, y };

    const pieces = checkWin(x, y);
    if (pieces) {
      gameOver.value = true;
      winningPieces.value = pieces;
      clearSave();
      return { win: true, draw: false, winningPieces: pieces };
    }

    if (checkDraw()) {
      gameOver.value = true;
      clearSave();
      return { win: false, draw: true, winningPieces: null };
    }

    saveGame();
    currentPlayer.value = currentPlayer.value === BLACK ? WHITE : BLACK;

    return { win: false, draw: false, winningPieces: null };
  };

  /**
   * 检查获胜
   */
  const checkWin = (x: number, y: number): Position[] | null => {
    const player = board.value[y][x];

    const directions = [
      [{ dx: 0, dy: 1 }, { dx: 0, dy: -1 }],
      [{ dx: 1, dy: 0 }, { dx: -1, dy: 0 }],
      [{ dx: 1, dy: 1 }, { dx: -1, dy: -1 }],
      [{ dx: 1, dy: -1 }, { dx: -1, dy: 1 }],
    ];

    for (const [dir1, dir2] of directions) {
      const pieces: Position[] = [{ x, y }];

      for (const { dx, dy } of [dir1, dir2]) {
        let nx = x + dx;
        let ny = y + dy;

        while (
          nx >= 0 &&
          nx < BOARD_SIZE &&
          ny >= 0 &&
          ny < BOARD_SIZE &&
          board.value[ny][nx] === player
        ) {
          pieces.push({ x: nx, y: ny });
          nx += dx;
          ny += dy;
        }
      }

      if (pieces.length >= 5) {
        return pieces;
      }
    }

    return null;
  };

  /**
   * 检查平局
   */
  const checkDraw = (): boolean => {
    for (let y = 0; y < BOARD_SIZE; y++) {
      for (let x = 0; x < BOARD_SIZE; x++) {
        if (board.value[y][x] === EMPTY) {
          return false;
        }
      }
    }
    return true;
  };

  /**
   * 悔棋
   */
  const undoMove = (): boolean => {
    if (moveHistory.value.length === 0 || gameOver.value) {
      return false;
    }

    if (gameMode.value === 'pve') {
      if (moveHistory.value.length >= 2) {
        undoLastMove();
        undoLastMove();
      } else if (moveHistory.value.length === 1) {
        undoLastMove();
      }
    } else {
      undoLastMove();
    }

    message.value = '';
    winningPieces.value = null;

    return true;
  };

  /**
   * 撤销最后一步
   */
  const undoLastMove = (): void => {
    if (moveHistory.value.length === 0) return;

    const lastMoveRecord = moveHistory.value.pop();
    if (lastMoveRecord) {
      board.value[lastMoveRecord.y][lastMoveRecord.x] = EMPTY;
      currentPlayer.value = lastMoveRecord.player;
    }

    if (moveHistory.value.length > 0) {
      lastMove.value = {
        x: moveHistory.value[moveHistory.value.length - 1].x,
        y: moveHistory.value[moveHistory.value.length - 1].y,
      };
    } else {
      lastMove.value = null;
    }
  };

  /**
   * 保存游戏进度
   */
  const saveGame = (): void => {
    try {
      const saveData: SaveData = {
        board: JSON.parse(JSON.stringify(board.value)),
        currentPlayer: currentPlayer.value,
        gameOver: gameOver.value,
        gameMode: gameMode.value,
        difficulty: difficulty.value,
        moveHistory: JSON.parse(JSON.stringify(moveHistory.value)),
        timestamp: Date.now(),
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
    } catch (e) {
      console.error('保存游戏失败:', e);
    }
  };

  /**
   * 加载游戏进度
   */
  const loadGame = (): SaveData | null => {
    try {
      const data = localStorage.getItem(SAVE_KEY);
      if (!data) return null;
      return JSON.parse(data) as SaveData;
    } catch (e) {
      console.error('加载游戏失败:', e);
      return null;
    }
  };

  /**
   * 清除存档
   */
  const clearSave = (): void => {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch (e) {
      console.error('清除存档失败:', e);
    }
  };

  /**
   * 检查是否有有效存档
   */
  const hasValidSave = (): boolean => {
    const saveData = loadGame();
    if (!saveData) return false;
    return !saveData.gameOver && saveData.moveHistory.length > 0;
  };

  /**
   * 恢复游戏
   */
  const restoreGame = (): boolean => {
    const saveData = loadGame();
    if (!saveData) return false;

    board.value = saveData.board;
    currentPlayer.value = saveData.currentPlayer;
    gameOver.value = saveData.gameOver;
    gameMode.value = saveData.gameMode;
    difficulty.value = saveData.difficulty;
    moveHistory.value = saveData.moveHistory;

    if (moveHistory.value.length > 0) {
      lastMove.value = {
        x: moveHistory.value[moveHistory.value.length - 1].x,
        y: moveHistory.value[moveHistory.value.length - 1].y,
      };
    }

    return true;
  };

  /**
   * 判断是否为星位点
   */
  const isStarPoint = (x: number, y: number): boolean => {
    return STAR_POINTS.some((p) => p.x === x && p.y === y);
  };

  /**
   * 设置游戏消息
   */
  const setMessage = (msg: string): void => {
    message.value = msg;
  };

  return {
    board,
    currentPlayer,
    gameOver,
    gameMode,
    difficulty,
    moveHistory,
    timerMode,
    timerConfig,
    winningPieces,
    message,
    lastMove,
    isPlayerTurn,
    canUndo,
    currentPlayerName,
    initBoard,
    initGame,
    restartGame,
    isValidMove,
    makeMove,
    checkWin,
    checkDraw,
    undoMove,
    undoLastMove,
    saveGame,
    loadGame,
    clearSave,
    hasValidSave,
    restoreGame,
    isStarPoint,
    setMessage,
  };
}
