/**
 * 五子棋 AI 逻辑 Composable
 * 实现极大极小值算法 + Alpha-Beta 剪枝
 */
import { ref } from 'vue';
import type { Board, Position, Difficulty } from '../types';
import { Piece, BOARD_SIZE, EMPTY, AI_DEPTH, SCORE_WEIGHTS, DIRECTIONS, SEARCH_RANGE, MAX_CANDIDATES } from '../types';

export function useAI() {
  const isThinking = ref<boolean>(false);
  const aiPlayer = ref<Piece>(Piece.WHITE);
  const difficulty = ref<Difficulty>('medium');

  /**
   * 设置 AI 配置
   */
  const setAIConfig = (config: { player?: Piece; difficulty?: Difficulty }): void => {
    if (config.player !== undefined) {
      aiPlayer.value = config.player;
    }
    if (config.difficulty !== undefined) {
      difficulty.value = config.difficulty;
    }
  };

  /**
   * 获取对手
   */
  const getOpponent = (player: Piece): Piece => {
    return player === Piece.BLACK ? Piece.WHITE : Piece.BLACK;
  };

  /**
   * 获取候选落子位置
   */
  const getCandidates = (board: Board): Position[] => {
    const candidates = new Set<string>();

    for (let y = 0; y < BOARD_SIZE; y++) {
      for (let x = 0; x < BOARD_SIZE; x++) {
        if (board[y][x] !== EMPTY) {
          for (let dy = -SEARCH_RANGE; dy <= SEARCH_RANGE; dy++) {
            for (let dx = -SEARCH_RANGE; dx <= SEARCH_RANGE; dx++) {
              const nx = x + dx;
              const ny = y + dy;
              if (
                nx >= 0 &&
                nx < BOARD_SIZE &&
                ny >= 0 &&
                ny < BOARD_SIZE &&
                board[ny][nx] === EMPTY
              ) {
                candidates.add(`${nx},${ny}`);
              }
            }
          }
        }
      }
    }

    const candidatesArray: Position[] = Array.from(candidates).map((s) => {
      const [x, y] = s.split(',').map(Number);
      return { x, y };
    });

    candidatesArray.sort((a, b) => {
      const scoreA = evaluatePosition(board, a.x, a.y, aiPlayer.value);
      const scoreB = evaluatePosition(board, b.x, b.y, aiPlayer.value);
      return scoreB - scoreA;
    });

    return candidatesArray.slice(0, MAX_CANDIDATES);
  };

  /**
   * 寻找最佳落子位置
   */
  const findBestMove = (board: Board): Position | null => {
    const depth = AI_DEPTH[difficulty.value];
    let bestScore = -Infinity;
    let bestMove: Position | null = null;

    const candidates = getCandidates(board);

    if (candidates.length === 0) {
      return { x: 7, y: 7 };
    }

    for (const { x, y } of candidates) {
      board[y][x] = aiPlayer.value;
      const score = minimax(board, depth - 1, -Infinity, Infinity, false);
      board[y][x] = EMPTY;

      if (score > bestScore) {
        bestScore = score;
        bestMove = { x, y };
      }
    }

    return bestMove;
  };

  /**
   * 极大极小值算法 + Alpha-Beta 剪枝
   */
  const minimax = (
    board: Board,
    depth: number,
    alpha: number,
    beta: number,
    isMaximizing: boolean
  ): number => {
    const winner = checkGameWinner(board);
    if (winner === aiPlayer.value) return SCORE_WEIGHTS.FIVE;
    if (winner === getOpponent(aiPlayer.value)) return -SCORE_WEIGHTS.FIVE;

    if (depth === 0) {
      return evaluateBoard(board);
    }

    const candidates = getCandidates(board);
    if (candidates.length === 0) {
      return evaluateBoard(board);
    }

    if (isMaximizing) {
      let maxScore = -Infinity;
      for (const { x, y } of candidates) {
        board[y][x] = aiPlayer.value;
        const score = minimax(board, depth - 1, alpha, beta, false);
        board[y][x] = EMPTY;
        maxScore = Math.max(maxScore, score);
        alpha = Math.max(alpha, score);
        if (beta <= alpha) break;
      }
      return maxScore;
    } else {
      let minScore = Infinity;
      const opponent = getOpponent(aiPlayer.value);
      for (const { x, y } of candidates) {
        board[y][x] = opponent;
        const score = minimax(board, depth - 1, alpha, beta, true);
        board[y][x] = EMPTY;
        minScore = Math.min(minScore, score);
        beta = Math.min(beta, score);
        if (beta <= alpha) break;
      }
      return minScore;
    }
  };

  /**
   * 评估整个棋盘
   */
  const evaluateBoard = (board: Board): number => {
    let score = 0;

    for (let y = 0; y < BOARD_SIZE; y++) {
      for (let x = 0; x < BOARD_SIZE; x++) {
        if (board[y][x] === aiPlayer.value) {
          score += evaluatePoint(board, x, y, aiPlayer.value);
        } else if (board[y][x] === getOpponent(aiPlayer.value)) {
          score -= evaluatePoint(board, x, y, getOpponent(aiPlayer.value));
        }
      }
    }

    return score;
  };

  /**
   * 评估单个位置的棋型分数
   */
  const evaluatePoint = (board: Board, x: number, y: number, player: Piece): number => {
    let totalScore = 0;

    for (const { dx, dy } of DIRECTIONS) {
      const lineScore = evaluateLine(board, x, y, dx, dy, player);
      totalScore += lineScore;
    }

    return totalScore;
  };

  /**
   * 评估单个位置（用于候选排序）
   */
  const evaluatePosition = (board: Board, x: number, y: number, player: Piece): number => {
    let score = 0;

    board[y][x] = player;
    score += evaluatePoint(board, x, y, player);
    board[y][x] = EMPTY;

    const opponent = getOpponent(player);
    board[y][x] = opponent;
    score += evaluatePoint(board, x, y, opponent) * 0.9;
    board[y][x] = EMPTY;

    return score;
  };

  /**
   * 评估一条线上的棋型
   */
  const evaluateLine = (
    board: Board,
    x: number,
    y: number,
    dx: number,
    dy: number,
    player: Piece
  ): number => {
    let count = 1;
    let block = 0;

    let nx = x + dx;
    let ny = y + dy;
    while (nx >= 0 && nx < BOARD_SIZE && ny >= 0 && ny < BOARD_SIZE) {
      if (board[ny][nx] === player) {
        count++;
      } else if (board[ny][nx] === EMPTY) {
        break;
      } else {
        block++;
        break;
      }
      nx += dx;
      ny += dy;
    }

    nx = x - dx;
    ny = y - dy;
    while (nx >= 0 && nx < BOARD_SIZE && ny >= 0 && ny < BOARD_SIZE) {
      if (board[ny][nx] === player) {
        count++;
      } else if (board[ny][nx] === EMPTY) {
        break;
      } else {
        block++;
        break;
      }
      nx -= dx;
      ny -= dy;
    }

    if (count >= 5) return SCORE_WEIGHTS.FIVE;

    if (block === 0) {
      switch (count) {
        case 4:
          return SCORE_WEIGHTS.LIVE_FOUR;
        case 3:
          return SCORE_WEIGHTS.LIVE_THREE;
        case 2:
          return SCORE_WEIGHTS.LIVE_TWO;
        case 1:
          return SCORE_WEIGHTS.LIVE_ONE;
      }
    } else if (block === 1) {
      switch (count) {
        case 4:
          return SCORE_WEIGHTS.RUSH_FOUR;
        case 3:
          return SCORE_WEIGHTS.SLEEP_THREE;
        case 2:
          return SCORE_WEIGHTS.SLEEP_TWO;
      }
    }

    return 0;
  };

  /**
   * 检查游戏获胜者
   */
  const checkGameWinner = (board: Board): Piece | null => {
    for (let y = 0; y < BOARD_SIZE; y++) {
      for (let x = 0; x < BOARD_SIZE; x++) {
        if (board[y][x] !== EMPTY) {
          const winner = checkWin(board, x, y);
          if (winner) {
            return board[y][x];
          }
        }
      }
    }
    return null;
  };

  /**
   * 检查某位置是否获胜
   */
  const checkWin = (board: Board, x: number, y: number): boolean => {
    const player = board[y][x];

    for (const { dx, dy } of DIRECTIONS) {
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

      if (count >= 5) {
        return true;
      }
    }

    return false;
  };

  /**
   * 执行 AI 落子
   */
  const makeAIMove = async (board: Board): Promise<Position | null> => {
    isThinking.value = true;
    await new Promise((resolve) => setTimeout(resolve, 100));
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
    checkWin,
    checkGameWinner,
    getOpponent,
  };
}
