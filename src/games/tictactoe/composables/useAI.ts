/**
 * 井字棋 AI 逻辑 Composable
 */
import { ref } from 'vue';
import type { Board, Position, Difficulty } from '../types';
import { Piece, BOARD_SIZE, EMPTY, X, O } from '../types';

export function useAI() {
  const isThinking = ref<boolean>(false);
  const aiPlayer = ref<Piece>(O);
  const difficulty = ref<Difficulty>('medium');

  const setAIConfig = (config: { player?: Piece; difficulty?: Difficulty }): void => {
    if (config.player !== undefined) {
      aiPlayer.value = config.player;
    }
    if (config.difficulty !== undefined) {
      difficulty.value = config.difficulty;
    }
  };

  const getOpponent = (player: Piece): Piece => {
    return player === X ? O : X;
  };

  const findBestMove = (board: Board): Position | null => {
    const availableMoves: Position[] = [];

    for (let y = 0; y < BOARD_SIZE; y++) {
      for (let x = 0; x < BOARD_SIZE; x++) {
        if (board[y][x] === EMPTY) {
          availableMoves.push({ x, y });
        }
      }
    }

    if (availableMoves.length === 0) return null;

    // 简单难度：随机走
    if (difficulty.value === 'easy') {
      return availableMoves[Math.floor(Math.random() * availableMoves.length)];
    }

    // 中等/困难：使用 Minimax 算法
    const isMaximizing = aiPlayer.value === X;
    let bestScore = isMaximizing ? -Infinity : Infinity;
    let bestMove: Position | null = null;

    for (const move of availableMoves) {
      board[move.y][move.x] = aiPlayer.value;
      const score = minimax(board, 0, !isMaximizing);
      board[move.y][move.x] = EMPTY;

      if (isMaximizing) {
        if (score > bestScore) {
          bestScore = score;
          bestMove = move;
        }
      } else {
        if (score < bestScore) {
          bestScore = score;
          bestMove = move;
        }
      }
    }

    // 中等难度：偶尔犯错
    if (difficulty.value === 'medium' && Math.random() < 0.3) {
      return availableMoves[Math.floor(Math.random() * availableMoves.length)];
    }

    return bestMove;
  };

  const minimax = (board: Board, depth: number, isMaximizing: boolean): number => {
    const winner = checkGameWinner(board);
    if (winner === aiPlayer.value) return 10 - depth;
    if (winner === getOpponent(aiPlayer.value)) return depth - 10;
    if (isBoardFull(board)) return 0;

    if (isMaximizing) {
      let bestScore = -Infinity;
      for (let y = 0; y < BOARD_SIZE; y++) {
        for (let x = 0; x < BOARD_SIZE; x++) {
          if (board[y][x] === EMPTY) {
            board[y][x] = X;
            const score = minimax(board, depth + 1, false);
            board[y][x] = EMPTY;
            bestScore = Math.max(score, bestScore);
          }
        }
      }
      return bestScore;
    } else {
      let bestScore = Infinity;
      for (let y = 0; y < BOARD_SIZE; y++) {
        for (let x = 0; x < BOARD_SIZE; x++) {
          if (board[y][x] === EMPTY) {
            board[y][x] = O;
            const score = minimax(board, depth + 1, true);
            board[y][x] = EMPTY;
            bestScore = Math.min(score, bestScore);
          }
        }
      }
      return bestScore;
    }
  };

  const checkGameWinner = (board: Board): Piece | null => {
    const directions = [
      [0, 1],
      [1, 0],
      [1, 1],
      [1, -1],
    ];

    for (let y = 0; y < BOARD_SIZE; y++) {
      for (let x = 0; x < BOARD_SIZE; x++) {
        if (board[y][x] === EMPTY) continue;

        const player = board[y][x];
        for (const [dx, dy] of directions) {
          let count = 1;

          let nx = x + dx;
          let ny = y + dy;
          while (nx >= 0 && nx < BOARD_SIZE && ny >= 0 && ny < BOARD_SIZE && board[ny][nx] === player) {
            count++;
            nx += dx;
            ny += dy;
          }

          nx = x - dx;
          ny = y - dy;
          while (nx >= 0 && nx < BOARD_SIZE && ny >= 0 && ny < BOARD_SIZE && board[ny][nx] === player) {
            count++;
            nx -= dx;
            ny -= dy;
          }

          if (count >= 3) {
            return player;
          }
        }
      }
    }
    return null;
  };

  const isBoardFull = (board: Board): boolean => {
    for (let y = 0; y < BOARD_SIZE; y++) {
      for (let x = 0; x < BOARD_SIZE; x++) {
        if (board[y][x] === EMPTY) return false;
      }
    }
    return true;
  };

  const makeAIMove = async (board: Board): Promise<Position | null> => {
    isThinking.value = true;
    await new Promise((resolve) => setTimeout(resolve, 500));
    const move = findBestMove(board);
    isThinking.value = false;
    return move;
  };

  return {
    isThinking,
    aiPlayer,
    difficulty,
    setAIConfig,
    findBestMove,
    makeAIMove,
    checkGameWinner,
    getOpponent,
  };
}
