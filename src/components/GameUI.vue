<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '../stores/gameStore'

const gameStore = useGameStore()

const lives = computed(() => gameStore.player.lives)
const score = computed(() => gameStore.player.score)
const bombs = computed(() => gameStore.player.bombs)
const maxBombs = computed(() => gameStore.player.maxBombs)
const firePower = computed(() => gameStore.player.firePower)
const speed = computed(() => gameStore.player.speed)
const level = computed(() => gameStore.level)
const enemyCount = computed(() => gameStore.enemies.filter(e => e.isAlive).length)
</script>

<template>
  <div class="game-ui">
    <div class="ui-row">
      <div class="stat-item">
        <span class="stat-icon">❤️</span>
        <span class="stat-value">{{ lives }}</span>
      </div>
      <div class="stat-item">
        <span class="stat-icon">⭐</span>
        <span class="stat-value">{{ score }}</span>
      </div>
      <div class="stat-item">
        <span class="stat-icon">🎮</span>
        <span class="stat-value">关卡 {{ level }}</span>
      </div>
    </div>
    
    <div class="ui-row">
      <div class="stat-item">
        <span class="stat-icon">💣</span>
        <span class="stat-value">{{ bombs }}/{{ maxBombs }}</span>
      </div>
      <div class="stat-item">
        <span class="stat-icon">🔥</span>
        <span class="stat-value">{{ firePower }}</span>
      </div>
      <div class="stat-item">
        <span class="stat-icon">⚡</span>
        <span class="stat-value">{{ speed }}</span>
      </div>
      <div class="stat-item">
        <span class="stat-icon">👾</span>
        <span class="stat-value">{{ enemyCount }}</span>
      </div>
    </div>
    
    <div class="controls-hint">
      <span>方向键/WASD: 移动</span>
      <span>空格: 放炸弹</span>
      <span>P/Esc: 暂停</span>
    </div>
  </div>
</template>

<style scoped>
.game-ui {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 15px;
  background: rgba(0, 0, 0, 0.7);
  border-radius: 10px;
  color: white;
  font-family: 'Arial', sans-serif;
}

.ui-row {
  display: flex;
  justify-content: space-around;
  gap: 20px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 16px;
  font-weight: bold;
}

.stat-icon {
  font-size: 20px;
}

.stat-value {
  min-width: 40px;
}

.controls-hint {
  display: flex;
  justify-content: center;
  gap: 20px;
  font-size: 12px;
  color: #aaa;
  margin-top: 5px;
}
</style>
