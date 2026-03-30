/**
 * 音效管理 Composable
 * 所有游戏共享的音效系统
 */
import { ref } from 'vue';

export function useSound() {
  const audioContext = ref<AudioContext | null>(null);
  const enabled = ref<boolean>(true);

  /**
   * 初始化 AudioContext
   */
  const initSound = (): void => {
    if (!audioContext.value) {
      audioContext.value = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    }
    if (audioContext.value?.state === 'suspended') {
      audioContext.value.resume();
    }
  };

  /**
   * 播放单个音调
   */
  const playTone = (
    frequency: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.3
  ): void => {
    if (!enabled.value || !audioContext.value) return;

    const oscillator = audioContext.value.createOscillator();
    const gainNode = audioContext.value.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, audioContext.value.currentTime);

    gainNode.gain.setValueAtTime(volume, audioContext.value.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(
      0.01,
      audioContext.value.currentTime + duration
    );

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.value.destination);

    oscillator.start(audioContext.value.currentTime);
    oscillator.stop(audioContext.value.currentTime + duration);
  };

  /**
   * 播放落子音效
   */
  const playMoveSound = (): void => {
    playTone(800, 0.08, 'sine', 0.2);
  };

  /**
   * 播放获胜音效
   */
  const playWinSound = (): void => {
    if (!enabled.value || !audioContext.value) return;

    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, index) => {
      setTimeout(() => {
        playTone(freq, 0.2, 'sine', 0.3);
      }, index * 150);
    });
  };

  /**
   * 播放平局音效
   */
  const playDrawSound = (): void => {
    if (!enabled.value || !audioContext.value) return;

    playTone(400, 0.2, 'sine', 0.25);
    setTimeout(() => {
      playTone(350, 0.3, 'sine', 0.2);
    }, 150);
  };

  /**
   * 播放按钮点击音效
   */
  const playClickSound = (): void => {
    playTone(600, 0.05, 'sine', 0.15);
  };

  /**
   * 切换音效开关
   */
  const toggleSound = (): boolean => {
    enabled.value = !enabled.value;
    return enabled.value;
  };

  return {
    enabled,
    initSound,
    playMoveSound,
    playWinSound,
    playDrawSound,
    playClickSound,
    toggleSound,
  };
}
