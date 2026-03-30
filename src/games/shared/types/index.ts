/**
 * 共享游戏类型定义
 */

/** 基础棋子类型 */
export enum Piece {
  EMPTY = 0,
  BLACK = 1,
  WHITE = 2,
}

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

/** 游戏统计数据 */
export interface GameStats {
  blackWins: number;
  whiteWins: number;
  draws: number;
  totalGames: number;
}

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

/** AI 搜索深度配置 */
export const AI_DEPTH: Record<Difficulty, number> = {
  easy: 1,
  medium: 2,
  hard: 3,
};

/** 游戏信息接口 */
export interface GameInfo {
  id: string;
  name: string;
  description: string;
  icon: string;
  component: string;
}
