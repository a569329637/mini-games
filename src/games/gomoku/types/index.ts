/**
 * 五子棋游戏类型定义
 */

/** 棋子类型 */
export enum Piece {
  EMPTY = 0,
  BLACK = 1,
  WHITE = 2,
}

/** 棋子类型常量 */
export const EMPTY = Piece.EMPTY;
export const BLACK = Piece.BLACK;
export const WHITE = Piece.WHITE;

/** 游戏模式 */
export type GameMode = 'pvp' | 'pve';

/** AI 难度等级 */
export type Difficulty = 'easy' | 'medium' | 'hard';

/** 计时模式 */
export type TimerMode = 'none' | 'total' | 'per-move';

/** 时间配置 */
export type TimeConfig = '5min' | '10min' | '15min' | '30s' | '60s' | '90s';

/** 棋盘位置 */
export interface Position {
  x: number;
  y: number;
}

/** 落子记录 */
export interface MoveRecord extends Position {
  player: Piece;
}

/** 方向向量 */
export interface Direction {
  dx: number;
  dy: number;
}

/** 获胜棋子位置 */
export type WinningPieces = Position[] | null;

/** 棋盘状态 */
export type Board = Piece[][];

/** 游戏状态 */
export interface GameState {
  board: Board;
  currentPlayer: Piece;
  gameOver: boolean;
  gameMode: GameMode;
  difficulty: Difficulty;
  moveHistory: MoveRecord[];
}

/** 存档数据 */
export interface SaveData extends GameState {
  timestamp: number;
}

/** 游戏统计数据 */
export interface GameStats {
  blackWins: number;
  whiteWins: number;
  draws: number;
  totalGames: number;
}

/** AI 配置 */
export interface AIConfig {
  depth: number;
  player: Piece;
}

/** AI 搜索深度配置 */
export const AI_DEPTH: Record<Difficulty, number> = {
  easy: 1,
  medium: 2,
  hard: 3,
};

/** 评分权重 */
export const SCORE_WEIGHTS = {
  FIVE: 100000,
  LIVE_FOUR: 10000,
  RUSH_FOUR: 1000,
  LIVE_THREE: 1000,
  SLEEP_THREE: 100,
  LIVE_TWO: 100,
  SLEEP_TWO: 10,
  LIVE_ONE: 10,
} as const;

/** AI 最佳落子 */
export interface BestMove {
  x: number;
  y: number;
  score: number;
}

/** 落子事件 */
export interface MoveEvent {
  x: number;
  y: number;
}

/** 游戏结束事件 */
export interface GameEndEvent {
  winner: Piece | null;
  reason: 'win' | 'draw' | 'timeout';
}

/** 超时事件 */
export interface TimeoutEvent {
  player: Piece;
}

/** 棋盘大小 */
export const BOARD_SIZE = 15;

/** 存档键名 */
export const SAVE_KEY = 'gomoku_save';

/** 统计存储键名 */
export const STATS_KEY = 'gomoku_stats';

/** 星位点坐标 */
export const STAR_POINTS: Position[] = [
  { x: 3, y: 3 }, { x: 3, y: 7 }, { x: 3, y: 11 },
  { x: 7, y: 3 }, { x: 7, y: 7 }, { x: 7, y: 11 },
  { x: 11, y: 3 }, { x: 11, y: 7 }, { x: 11, y: 11 },
];

/** 方向数组（用于获胜检测） */
export const DIRECTIONS: Direction[] = [
  { dx: 1, dy: 0 },   // 水平
  { dx: 0, dy: 1 },   // 垂直
  { dx: 1, dy: 1 },   // 对角线 \
  { dx: 1, dy: -1 },  // 对角线 /
];

/** 搜索范围 */
export const SEARCH_RANGE = 2;

/** 最大候选数 */
export const MAX_CANDIDATES = 15;

/** 时间配置（毫秒） */
export const TIME_CONFIG_MS: Record<Exclude<TimeConfig, '30s' | '60s' | '90s'>, number> = {
  '5min': 5 * 60 * 1000,
  '10min': 10 * 60 * 1000,
  '15min': 15 * 60 * 1000,
};

/** 每步时间配置（毫秒） */
export const PER_MOVE_CONFIG_MS: Record<Exclude<TimeConfig, '5min' | '10min' | '15min'>, number> = {
  '30s': 30 * 1000,
  '60s': 60 * 1000,
  '90s': 90 * 1000,
};
