<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '../stores/gameStore'

const props = defineProps<{
  type: 'pause' | 'win' | 'lose'
}>()

const gameStore = useGameStore()

const title = computed(() => {
  switch (props.type) {
    case 'pause':
      return '⏸️ 游戏暂停'
    case 'win':
      return '🎉 恭喜通关！'
    case 'lose':
      return '💀 游戏结束'
  }
})

const score = computed(() => gameStore.player.score)
const level = computed(() => gameStore.level)

function resumeGame() {
  gameStore.resumeGame()
}

function nextLevel() {
  gameStore.nextLevel()
}

function restartGame() {
  gameStore.restartGame()
}

function goToMenu() {
  gameStore.gameState = 'menu'
}
</script>

<template>
  <div class="overlay">
    <div class="modal">
      <h2 class="modal-title">{{ title }}</h2>
      
      <div class="stats" v-if="type !== 'pause'">
        <div class="stat">
          <span class="stat-label">最终得分</span>
          <span class="stat-value">{{ score }}</span>
        </div>
        <div class="stat" v-if="type === 'win'">
          <span class="stat-label">通关关卡</span>
          <span class="stat-value">第 {{ level }} 关</span>
        </div>
      </div>
      
      <div class="buttons">
        <button 
          v-if="type === 'pause'" 
          class="btn primary"
          @click="resumeGame"
        >
          继续游戏
        </button>
        
        <button 
          v-if="type === 'win'" 
          class="btn primary"
          @click="nextLevel"
        >
          下一关
        </button>
        
        <button 
          v-if="type !== 'pause'" 
          class="btn secondary"
          @click="restartGame"
        >
          重新开始
        </button>
        
        <button 
          class="btn secondary"
          @click="goToMenu"
        >
          返回菜单
        </button>
      </div>
      
      <p class="hint" v-if="type === 'pause'">
        按 P 或 ESC 继续游戏
      </p>
    </div>
  </div>
</template>

<style scoped>
.overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 100;
}

.modal {
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
  border-radius: 15px;
  padding: 40px;
  text-align: center;
  border: 2px solid #ff6347;
  box-shadow: 0 0 30px rgba(255, 99, 71, 0.3);
  min-width: 300px;
}

.modal-title {
  font-size: 32px;
  margin: 0 0 30px 0;
  color: #ff6347;
}

.stats {
  display: flex;
  justify-content: space-around;
  margin-bottom: 30px;
  gap: 20px;
}

.stat {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.stat-label {
  font-size: 14px;
  color: #aaa;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #ff6347;
}

.buttons {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.btn {
  padding: 12px 30px;
  font-size: 18px;
  font-weight: bold;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn.primary {
  background: linear-gradient(135deg, #ff6347 0%, #ff4500 100%);
  color: white;
}

.btn.primary:hover {
  transform: scale(1.05);
  box-shadow: 0 5px 20px rgba(255, 99, 71, 0.5);
}

.btn.secondary {
  background: #333;
  color: white;
  border: 1px solid #555;
}

.btn.secondary:hover {
  background: #444;
  transform: scale(1.02);
}

.hint {
  margin-top: 20px;
  font-size: 12px;
  color: #666;
}
</style>
