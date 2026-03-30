/**
 * 五子棋统计管理 Composable
 */
import { ref, onMounted } from 'vue';
import type { GameStats } from '../types';
import { Piece, STATS_KEY } from '../types';

const defaultStats: GameStats = {
  blackWins: 0,
  whiteWins: 0,
  draws: 0,
  totalGames: 0,
};

export function useStats() {
  const stats = ref<GameStats>({ ...defaultStats });

  const loadStats = (): void => {
    try {
      const data = localStorage.getItem(STATS_KEY);
      if (data) {
        stats.value = { ...defaultStats, ...JSON.parse(data) };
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
    if (winner === Piece.BLACK) {
      stats.value.blackWins++;
    } else {
      stats.value.whiteWins++;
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
    stats.value = { ...defaultStats };
    saveStats();
  };

  const getStats = (): GameStats => ({ ...stats.value });

  onMounted(() => {
    loadStats();
  });

  return {
    stats,
    loadStats,
    saveStats,
    recordWin,
    recordDraw,
    resetStats,
    getStats,
  };
}
