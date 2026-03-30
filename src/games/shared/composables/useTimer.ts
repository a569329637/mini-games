/**
 * 通用计时器 Composable
 * 支持总时间模式和每步时间模式
 */
import { ref, computed } from 'vue';
import type { TimerMode, TimeConfig } from '../types';
import { Piece, TIME_CONFIG_MS, PER_MOVE_CONFIG_MS } from '../types';

export function useTimer() {
  const mode = ref<TimerMode>('none');
  const selectedTime = ref<TimeConfig>('10min');
  const blackTime = ref<number>(0);
  const whiteTime = ref<number>(0);
  const perMoveTime = ref<number>(0);
  const isRunning = ref<boolean>(false);
  const timerId = ref<number | null>(null);
  const lastTickTime = ref<number>(0);
  const timeoutCallback = ref<((player: Piece) => void) | null>(null);

  /**
   * 格式化时间显示
   */
  const formatTime = (ms: number): string => {
    const totalSeconds = Math.ceil(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  /**
   * 格式化后的时间
   */
  const formattedBlackTime = computed(() => formatTime(blackTime.value));
  const formattedWhiteTime = computed(() => formatTime(whiteTime.value));
  const formattedPerMoveTime = computed(() => formatTime(perMoveTime.value));

  /**
   * 警告状态（时间少于阈值）
   */
  const blackWarning = computed(() => blackTime.value < 30000);
  const whiteWarning = computed(() => whiteTime.value < 30000);
  const perMoveWarning = computed(() => perMoveTime.value < 10000);

  /**
   * 初始化计时器
   */
  const initTimer = (timerMode: TimerMode, timeConfig: TimeConfig): void => {
    mode.value = timerMode;
    selectedTime.value = timeConfig;
    stopTimer();
    resetTimer();
  };

  /**
   * 重置计时器
   */
  const resetTimer = (): void => {
    if (mode.value === 'total') {
      const time = TIME_CONFIG_MS[selectedTime.value as keyof typeof TIME_CONFIG_MS] || TIME_CONFIG_MS['10min'];
      blackTime.value = time;
      whiteTime.value = time;
    } else if (mode.value === 'per-move') {
      perMoveTime.value = PER_MOVE_CONFIG_MS[selectedTime.value as keyof typeof PER_MOVE_CONFIG_MS] || PER_MOVE_CONFIG_MS['30s'];
    }
  };

  /**
   * 开始计时
   */
  const startTimer = (player: Piece): void => {
    if (mode.value === 'none' || isRunning.value) return;

    isRunning.value = true;
    lastTickTime.value = Date.now();

    if (mode.value === 'per-move') {
      perMoveTime.value = PER_MOVE_CONFIG_MS[selectedTime.value as keyof typeof PER_MOVE_CONFIG_MS] || PER_MOVE_CONFIG_MS['30s'];
    }

    timerId.value = window.setInterval(() => tick(player), 100);
  };

  /**
   * 停止计时
   */
  const stopTimer = (): void => {
    if (timerId.value !== null) {
      clearInterval(timerId.value);
      timerId.value = null;
    }
    isRunning.value = false;
  };

  /**
   * 计时滴答
   */
  const tick = (player: Piece): void => {
    const now = Date.now();
    const elapsed = now - lastTickTime.value;
    lastTickTime.value = now;

    if (mode.value === 'total') {
      if (player === Piece.BLACK) {
        blackTime.value = Math.max(0, blackTime.value - elapsed);
      } else {
        whiteTime.value = Math.max(0, whiteTime.value - elapsed);
      }

      if (blackTime.value <= 0 || whiteTime.value <= 0) {
        handleTimeout(blackTime.value <= 0 ? Piece.BLACK : Piece.WHITE);
      }
    } else if (mode.value === 'per-move') {
      perMoveTime.value = Math.max(0, perMoveTime.value - elapsed);

      if (perMoveTime.value <= 0) {
        handleTimeout(player);
      }
    }
  };

  /**
   * 切换玩家
   */
  const switchPlayer = (newPlayer: Piece): void => {
    if (mode.value === 'none') return;

    stopTimer();

    if (mode.value === 'per-move') {
      perMoveTime.value = PER_MOVE_CONFIG_MS[selectedTime.value as keyof typeof PER_MOVE_CONFIG_MS] || PER_MOVE_CONFIG_MS['30s'];
    }

    startTimer(newPlayer);
  };

  /**
   * 处理超时
   */
  const handleTimeout = (timeoutPlayer: Piece): void => {
    stopTimer();
    if (timeoutCallback.value) {
      timeoutCallback.value(timeoutPlayer);
    }
  };

  /**
   * 设置超时回调
   */
  const onTimeout = (callback: (player: Piece) => void): void => {
    timeoutCallback.value = callback;
  };

  return {
    mode,
    isRunning,
    formattedBlackTime,
    formattedWhiteTime,
    formattedPerMoveTime,
    blackWarning,
    whiteWarning,
    perMoveWarning,
    initTimer,
    startTimer,
    stopTimer,
    resetTimer,
    switchPlayer,
    onTimeout,
  };
}
