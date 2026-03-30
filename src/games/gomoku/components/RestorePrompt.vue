<template>
  <div v-if="visible" class="restore-prompt">
    <div class="restore-prompt-content">
      <h2>检测到未完成的游戏</h2>
      <p>是否继续上局游戏？</p>
      <div class="restore-buttons">
        <button class="btn" @click="handleRestore">继续上局</button>
        <button class="btn btn-secondary" @click="handleNewGame">
          开始新游戏
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  visible: boolean;
}

defineProps<Props>();

const emit = defineEmits<{
  (e: 'restore'): void;
  (e: 'newGame'): void;
}>();

const handleRestore = (): void => {
  emit('restore');
};

const handleNewGame = (): void => {
  emit('newGame');
};
</script>

<style scoped>
.restore-prompt {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.restore-prompt-content {
  background: var(--card-bg, rgba(255, 255, 255, 0.95));
  padding: 30px 40px;
  border-radius: 16px;
  box-shadow: 0 10px 30px var(--card-shadow, rgba(0, 0, 0, 0.3));
  text-align: center;
}

.restore-prompt-content h2 {
  color: var(--text-primary, #333);
  margin-bottom: 15px;
  font-size: 1.5rem;
}

.restore-prompt-content p {
  color: var(--text-muted, #666);
  margin-bottom: 25px;
  font-size: 1rem;
}

.restore-buttons {
  display: flex;
  gap: 15px;
  justify-content: center;
}

@media screen and (max-width: 400px) {
  .restore-prompt-content {
    padding: 20px;
    margin: 15px;
  }

  .restore-prompt-content h2 {
    font-size: 1.2rem;
  }

  .restore-prompt-content p {
    font-size: 0.9rem;
  }

  .restore-buttons {
    flex-direction: column;
    gap: 10px;
  }

  .restore-buttons .btn {
    width: 100%;
  }
}
</style>
