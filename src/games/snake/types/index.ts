/**
 * 贪吃蛇游戏类型定义
 */

/** 移动方向 */
export enum Direction {
  UP = 'UP',
  DOWN = 'DOWN',
  LEFT = 'LEFT',
  RIGHT = 'RIGHT',
}

/** 坐标位置 */
export interface Position {
  x: number;
  y: number;
}

/** 蛇身段 */
export interface SnakeSegment extends Position {}

/** 食物 */
export interface Food extends Position {}

/** 难度等级 */
export type Difficulty = 'easy' | 'medium' | 'hard';

/** 难度配置 */
export interface DifficultyConfig {
  initialSpeed: number; // 毫秒/帧
  speedIncrement: number; // 每吃一个食物速度增加
  minSpeed: number; // 最小速度
}

/** 难度配置映射 */
export const DIFFICULTY_CONFIG: Record<Difficulty, DifficultyConfig> = {
  easy: {
    initialSpeed: 200,
    speedIncrement: 2,
    minSpeed: 100,
  },
  medium: {
    initialSpeed: 150,
    speedIncrement: 3,
    minSpeed: 80,
  },
  hard: {
    initialSpeed: 100,
    speedIncrement: 4,
    minSpeed: 50,
  },
};

/** 游戏状态 */
export type GameStatus = 'idle' | 'playing' | 'paused' | 'gameover';

/** 游戏存档数据 */
export interface GameSaveData {
  snake: SnakeSegment[];
  food: Food;
  direction: Direction;
  score: number;
  difficulty: Difficulty;
  speed: number;
}

/** 棋盘尺寸配置 */
export const BOARD_CONFIG = {
  cols: 20,
  rows: 20,
  cellSize: 20,
} as const;
