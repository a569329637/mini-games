/**
 * 井字棋游戏类型定义
 */

/** 棋子类型 */
export enum Piece {
  EMPTY = 0,
  X = 1,
  O = 2,
}

/** 棋子类型常量 */
export const EMPTY = Piece.EMPTY;
export const X = Piece.X;
export const O = Piece.O;

/** 游戏模式 */
export type GameMode = 'pvp' | 'pve';

/** AI 难度等级 */
export type Difficulty = 'easy' | 'medium' | 'hard';

/** 棋盘大小 */
export const BOARD_SIZE = 3;

/** 存档键名 */
export const SAVE_KEY = 'tictactoe_save';

/** 统计存储键名 */
export const STATS_KEY = 'tictactoe_stats';

/** 棋盘位置 */
export interface Position {
  x: number;
  y: number;
}

/** 棋盘状态 */
export type Board = Piece[][];

/** 落子记录 */
export interface MoveRecord extends Position {
  player: Piece;
}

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
  xWins: number;
  oWins: number;
  draws: number;
  totalGames: number;
}
