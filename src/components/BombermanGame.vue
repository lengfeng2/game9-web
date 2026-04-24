<script setup lang="ts">import { ref, onMounted, onUnmounted, watch, computed } from 'vue';
import { useGameStore } from '../stores/gameStore';
import { GameEngine } from '../game/GameEngine';
import GameUI from './GameUI.vue';
import GameMenu from './GameMenu.vue';
import GameOverlay from './GameOverlay.vue';
const gameStore = useGameStore();
const gameContainer = ref<HTMLElement | null>(null);
let gameEngine: GameEngine | null = null;
const isGameState = computed(() => gameStore.gameState);
const showMenu = computed(() => gameStore.gameState === 'menu');
const showPause = computed(() => gameStore.gameState === 'paused');
const showWin = computed(() => gameStore.gameState === 'win');
const showLose = computed(() => gameStore.gameState === 'lose');
const showGameUI = computed(() => gameStore.gameState === 'playing' || gameStore.gameState === 'paused');
onMounted(() => {
  if (gameContainer.value) {
    gameEngine = new GameEngine(gameContainer.value, gameStore);
    watch(() => gameStore.gameState, (newState, oldState) => {
      if (newState === 'playing' && oldState !== 'paused') {
        if (gameEngine) {
          gameEngine.renderer.renderGrid(gameStore.grid);
        }
      }
      if (newState === 'playing') {
        gameEngine?.start();
      }
      else if (newState === 'paused') {
        gameEngine?.stop();
      }
      else if (newState === 'win' || newState === 'lose') {
        gameEngine?.stop();
      }
    });
  }
});
onUnmounted(() => {
 if (gameEngine) {
 gameEngine.destroy();
 gameEngine = null;
 }
});
</script>

<template>
  <div class="game-wrapper">
    <GameUI v-if="showGameUI" class="game-ui-wrapper" />
    
    <div class="game-canvas-container">
      <div ref="gameContainer" class="game-canvas"></div>
      
      <GameMenu v-if="showMenu" />
      <GameOverlay v-if="showPause" type="pause" />
      <GameOverlay v-if="showWin" type="win" />
      <GameOverlay v-if="showLose" type="lose" />
    </div>
  </div>
</template>

<style scoped>
.game-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  gap: 15px;
  padding: 20px;
  box-sizing: border-box;
}

.game-ui-wrapper {
  width: 100%;
  max-width: 800px;
}

.game-canvas-container {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
}

.game-canvas {
  display: block;
  box-shadow: 0 0 30px rgba(255, 99, 71, 0.3);
  border-radius: 5px;
  overflow: hidden;
}

.game-canvas canvas {
  display: block;
}
</style>
