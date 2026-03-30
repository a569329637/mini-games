/**
 * 井字棋游戏核心逻辑 Composable
 */
import { ref, computed } from 'vue';
import type { Board, GameMode, Difficulty, MoveRecord, Position, SaveData, GameStats } from '../types';
import { Piece, BOARD_SIZE, EMPTY, X, O, SAVE_KEY, STATS_KEY } from '../types';

export function useGame() {
  const board = ref<Board>([]);
  const currentPlayer = ref<Piece>(X);
  const gameOver = ref<boolean>(false);
  const gameMode = ref<GameMode>('pvp');
  const difficulty = ref<Difficulty>('medium');
  const moveHistory = ref<MoveRecord[]>([]);
  const winningLine = ref<Position[] | null>(null);
  const message = ref<string>('');

  const canUndo = computed(() => {
    return moveHistory.value.length > 0 && !gameOver.value;
  });

  const currentPlayerName = computed(() => {
    if (gameMode.value === 'pve') {
      return currentPlayer.value === O ? 'AI (O)' : '玩家 (X)';
    }
    return currentPlayer.value === X ? 'X' : 'O';
  });

  const stats = ref<GameStats>({
    xWins: 0,
    oWins: 0,
    draws: 0,
    totalGames: 0,
  });

  const initBoard = (): void => {
    board.value = Array(BOARD_SIZE)
      .fill(null)
      .map(() => Array(BOARD_SIZE).fill(EMPTY));
  };

  const initGame = (config: {
    mode: GameMode;
    difficulty?: Difficulty;
  }): void => {
    gameMode.value = config.mode;
    if (config.difficulty) {
      difficulty.value = config.difficulty;
    }

    initBoard();
    currentPlayer.value = X;
    gameOver.value = false;
    moveHistory.value = [];
    winningLine.value = null;
    message.value = '';

    clearSave();
  };

  const restartGame = (): void => {
    initGame({
      mode: gameMode.value,
      difficulty: difficulty.value,
    });
  };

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

  const makeMove = (x: number, y: number): { win: boolean; draw: boolean; winningLine: Position[] | null } => {
    if (!isValidMove(x, y)) {
      return { win: false, draw: false, winningLine: null };
    }

    board.value[y][x] = currentPlayer.value;
    moveHistory.value.push({ x, y, player: currentPlayer.value });

    const line = checkWin(x, y);
    if (line) {
      gameOver.value = true;
      winningLine.value = line;
      clearSave();
      return { win: true, draw: false, winningLine: line };
    }

    if (checkDraw()) {
      gameOver.value = true;
      clearSave();
      return { win: false, draw: true, winningLine: null };
    }

    saveGame();
    currentPlayer.value = currentPlayer.value === X ? O : X;

    return { win: false, draw: false, winningLine: null };
  };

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

      if (pieces.length >= 3) {
        return pieces;
      }
    }

    return null;
  };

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
    winningLine.value = null;

    return true;
  };

  const undoLastMove = (): void => {
    if (moveHistory.value.length === 0) return;

    const lastMoveRecord = moveHistory.value.pop();
    if (lastMoveRecord) {
      board.value[lastMoveRecord.y][lastMoveRecord.x] = EMPTY;
      currentPlayer.value = lastMoveRecord.player;
    }
  };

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

  const clearSave = (): void => {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch (e) {
      console.error('清除存档失败:', e);
    }
  };

  const hasValidSave = (): boolean => {
    const saveData = loadGame();
    if (!saveData) return false;
    return !saveData.gameOver && saveData.moveHistory.length > 0;
  };

  const restoreGame = (): boolean => {
    const saveData = loadGame();
    if (!saveData) return false;

    board.value = saveData.board;
    currentPlayer.value = saveData.currentPlayer;
    gameOver.value = saveData.gameOver;
    gameMode.value = saveData.gameMode;
    difficulty.value = saveData.difficulty;
    moveHistory.value = saveData.moveHistory;

    return true;
  };

  const loadStats = (): void => {
    try {
      const data = localStorage.getItem(STATS_KEY);
      if (data) {
        stats.value = { ...stats.value, ...JSON.parse(data) };
      }
    } catch (e) {
      console.error('加载统计数据失败:', e);
    }
  };

  const saveStats = (): void => {
    try {
      localStorage.setItem(STATS_KEY, JSON.stringify(stats.value));
    } catch (e) {
      console.error('保存统计数据失败:', e);
    }
  };

  const recordWin = (winner: Piece): void => {
    if (winner === X) {
      stats.value.xWins++;
    } else {
      stats.value.oWins++;
    }
    stats.value.totalGames++;
    saveStats();
  };

  const recordDraw = (): void => {
    stats.value.draws++;
    stats.value.totalGames++;
    saveStats();
  };

  const resetStats = (): void => {
    stats.value = {
      xWins: 0,
      oWins: 0,
      draws: 0,
      totalGames: 0,
    };
    saveStats();
  };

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
    winningLine,
    message,
    stats,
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
    loadStats,
    saveStats,
    recordWin,
    recordDraw,
    resetStats,
    setMessage,
  };
}
