/**
 * 贪吃蛇游戏核心逻辑
 */

import { ref, computed, onMounted, onUnmounted } from 'vue';
import {
  Direction,
  type Position,
  type SnakeSegment,
  type Food,
  type Difficulty,
  type GameStatus,
  type GameSaveData,
  DIFFICULTY_CONFIG,
  BOARD_CONFIG,
} from '../types';

const SAVE_KEY = 'snake_game_save';

export function useGame() {
  // 游戏状态
  const snake = ref<SnakeSegment[]>([]);
  const food = ref<Food>({ x: 0, y: 0 });
  const direction = ref<Direction>(Direction.RIGHT);
  const nextDirection = ref<Direction>(Direction.RIGHT);
  const score = ref(0);
  const highScore = ref(0);
  const status = ref<GameStatus>('idle');
  const difficulty = ref<Difficulty>('medium');
  const speed = ref(150);

  // 定时器
  let gameLoop: ReturnType<typeof setInterval> | null = null;

  // 计算属性
  const isPlaying = computed(() => status.value === 'playing');
  const isPaused = computed(() => status.value === 'paused');
  const isGameOver = computed(() => status.value === 'gameover');

  // 初始化游戏
  const initGame = (diff: Difficulty): void => {
    difficulty.value = diff;
    const config = DIFFICULTY_CONFIG[diff];
    speed.value = config.initialSpeed;

    // 初始化蛇（从中间开始，长度为3）
    const startX = Math.floor(BOARD_CONFIG.cols / 2);
    const startY = Math.floor(BOARD_CONFIG.rows / 2);
    snake.value = [
      { x: startX, y: startY },
      { x: startX - 1, y: startY },
      { x: startX - 2, y: startY },
    ];

    direction.value = Direction.RIGHT;
    nextDirection.value = Direction.RIGHT;
    score.value = 0;
    status.value = 'idle';

    generateFood();
    loadHighScore();
  };

  // 生成食物
  const generateFood = (): void => {
    const occupiedPositions = new Set(
      snake.value.map((s) => `${s.x},${s.y}`)
    );

    let newFood: Food;
    do {
      newFood = {
        x: Math.floor(Math.random() * BOARD_CONFIG.cols),
        y: Math.floor(Math.random() * BOARD_CONFIG.rows),
      };
    } while (occupiedPositions.has(`${newFood.x},${newFood.y}`));

    food.value = newFood;
  };

  // 移动蛇
  const moveSnake = (): boolean => {
    // 更新方向
    direction.value = nextDirection.value;

    const head = { ...snake.value[0] };

    // 根据方向移动头部
    switch (direction.value) {
      case Direction.UP:
        head.y -= 1;
        break;
      case Direction.DOWN:
        head.y += 1;
        break;
      case Direction.LEFT:
        head.x -= 1;
        break;
      case Direction.RIGHT:
        head.x += 1;
        break;
    }

    // 检查碰撞
    if (checkCollision(head)) {
      return false;
    }

    // 添加新头部
    snake.value.unshift(head);

    // 检查是否吃到食物
    if (head.x === food.value.x && head.y === food.value.y) {
      score.value += 10;
      generateFood();

      // 加速
      const config = DIFFICULTY_CONFIG[difficulty.value];
      if (speed.value > config.minSpeed) {
        speed.value = Math.max(
          config.minSpeed,
          speed.value - config.speedIncrement
        );
        restartGameLoop();
      }
    } else {
      // 移除尾部
      snake.value.pop();
    }

    return true;
  };

  // 碰撞检测
  const checkCollision = (head: Position): boolean => {
    // 撞墙
    if (
      head.x < 0 ||
      head.x >= BOARD_CONFIG.cols ||
      head.y < 0 ||
      head.y >= BOARD_CONFIG.rows
    ) {
      return true;
    }

    // 撞自己
    for (let i = 0; i < snake.value.length; i++) {
      if (snake.value[i].x === head.x && snake.value[i].y === head.y) {
        return true;
      }
    }

    return false;
  };

  // 设置方向
  const setDirection = (newDirection: Direction): void => {
    // 防止反向移动
    const opposites: Record<Direction, Direction> = {
      [Direction.UP]: Direction.DOWN,
      [Direction.DOWN]: Direction.UP,
      [Direction.LEFT]: Direction.RIGHT,
      [Direction.RIGHT]: Direction.LEFT,
    };

    if (opposites[newDirection] !== direction.value) {
      nextDirection.value = newDirection;
    }
  };

  // 开始游戏
  const startGame = (): void => {
    if (status.value === 'idle' || status.value === 'gameover') {
      initGame(difficulty.value);
    }
    status.value = 'playing';
    startGameLoop();
  };

  // 暂停游戏
  const pauseGame = (): void => {
    if (status.value === 'playing') {
      status.value = 'paused';
      stopGameLoop();
    }
  };

  // 继续游戏
  const resumeGame = (): void => {
    if (status.value === 'paused') {
      status.value = 'playing';
      startGameLoop();
    }
  };

  // 游戏结束
  const gameOver = (): void => {
    status.value = 'gameover';
    stopGameLoop();

    // 更新最高分
    if (score.value > highScore.value) {
      highScore.value = score.value;
      saveHighScore();
    }

    // 清除存档
    clearSave();
  };

  // 游戏循环
  const gameStep = (): void => {
    if (!moveSnake()) {
      gameOver();
    }
  };

  // 启动游戏循环
  const startGameLoop = (): void => {
    stopGameLoop();
    gameLoop = setInterval(gameStep, speed.value);
  };

  // 停止游戏循环
  const stopGameLoop = (): void => {
    if (gameLoop) {
      clearInterval(gameLoop);
      gameLoop = null;
    }
  };

  // 重启游戏循环（速度变化时）
  const restartGameLoop = (): void => {
    if (status.value === 'playing') {
      startGameLoop();
    }
  };

  // 保存游戏
  const saveGame = (): void => {
    if (status.value !== 'playing') return;

    const saveData: GameSaveData = {
      snake: [...snake.value],
      food: { ...food.value },
      direction: direction.value,
      score: score.value,
      difficulty: difficulty.value,
      speed: speed.value,
    };

    localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
  };

  // 恢复游戏
  const restoreGame = (): boolean => {
    const saved = localStorage.getItem(SAVE_KEY);
    if (!saved) return false;

    try {
      const saveData: GameSaveData = JSON.parse(saved);
      snake.value = saveData.snake;
      food.value = saveData.food;
      direction.value = saveData.direction;
      nextDirection.value = saveData.direction;
      score.value = saveData.score;
      difficulty.value = saveData.difficulty;
      speed.value = saveData.speed;
      status.value = 'paused';
      return true;
    } catch {
      return false;
    }
  };

  // 检查是否有存档
  const hasSave = (): boolean => {
    return localStorage.getItem(SAVE_KEY) !== null;
  };

  // 清除存档
  const clearSave = (): void => {
    localStorage.removeItem(SAVE_KEY);
  };

  // 加载最高分
  const loadHighScore = (): void => {
    const saved = localStorage.getItem('snake_high_score');
    if (saved) {
      highScore.value = parseInt(saved, 10) || 0;
    }
  };

  // 保存最高分
  const saveHighScore = (): void => {
    localStorage.setItem('snake_high_score', highScore.value.toString());
  };

  // 键盘事件处理
  const handleKeydown = (event: KeyboardEvent): void => {
    if (status.value !== 'playing') return;

    const keyMap: Record<string, Direction> = {
      ArrowUp: Direction.UP,
      ArrowDown: Direction.DOWN,
      ArrowLeft: Direction.LEFT,
      ArrowRight: Direction.RIGHT,
      w: Direction.UP,
      s: Direction.DOWN,
      a: Direction.LEFT,
      d: Direction.RIGHT,
      W: Direction.UP,
      S: Direction.DOWN,
      A: Direction.LEFT,
      D: Direction.RIGHT,
    };

    const newDirection = keyMap[event.key];
    if (newDirection) {
      event.preventDefault();
      setDirection(newDirection);
    }

    // 空格暂停
    if (event.key === ' ') {
      event.preventDefault();
      pauseGame();
    }
  };

  // 生命周期
  onMounted(() => {
    window.addEventListener('keydown', handleKeydown);
    loadHighScore();
  });

  onUnmounted(() => {
    window.removeEventListener('keydown', handleKeydown);
    stopGameLoop();
  });

  return {
    // 状态
    snake,
    food,
    direction,
    score,
    highScore,
    status,
    difficulty,
    speed,

    // 计算属性
    isPlaying,
    isPaused,
    isGameOver,

    // 方法
    initGame,
    startGame,
    pauseGame,
    resumeGame,
    gameOver,
    setDirection,
    saveGame,
    restoreGame,
    hasSave,
    clearSave,
  };
}
