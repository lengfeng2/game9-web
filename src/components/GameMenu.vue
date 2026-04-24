<script setup lang="ts">
import { useGameStore } from '../stores/gameStore'

const gameStore = useGameStore()

function startGame() {
  gameStore.startGame()
}
</script>

<template>
  <div class="menu-overlay">
    <div class="menu-container">
      <h1 class="game-title">💣 经典炸弹人 💣</h1>
      <p class="game-subtitle">Bomberman Classic</p>
      
      <div class="menu-content">
        <div class="game-info">
          <h3>游戏说明</h3>
          <ul>
            <li>🎮 使用 <strong>方向键</strong> 或 <strong>WASD</strong> 移动角色</li>
            <li>💣 按 <strong>空格键</strong> 放置炸弹</li>
            <li>🔥 炸弹爆炸范围随道具增加</li>
            <li>🧱 破坏砖块可获得道具</li>
            <li>👾 消灭所有敌人即可通关</li>
          </ul>
        </div>
        
        <div class="powerup-info">
          <h3>道具说明</h3>
          <div class="powerup-list">
            <div class="powerup-item">
              <span class="powerup-icon red">B</span>
              <span>增加炸弹数量</span>
            </div>
            <div class="powerup-item">
              <span class="powerup-icon orange">F</span>
              <span>增加爆炸范围</span>
            </div>
            <div class="powerup-item">
              <span class="powerup-icon green">S</span>
              <span>增加移动速度</span>
            </div>
          </div>
        </div>
      </div>
      
      <button class="start-button" @click="startGame">
        开始游戏
      </button>
    </div>
  </div>
</template>

<style scoped>
.menu-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 100;
}

.menu-container {
  background: rgba(0, 0, 0, 0.8);
  border-radius: 20px;
  padding: 40px;
  max-width: 600px;
  width: 90%;
  text-align: center;
  box-shadow: 0 0 50px rgba(255, 100, 0, 0.3);
  border: 2px solid #ff6347;
}

.game-title {
  font-size: 48px;
  margin: 0 0 10px 0;
  color: #ff6347;
  text-shadow: 0 0 20px rgba(255, 99, 71, 0.5);
}

.game-subtitle {
  font-size: 18px;
  color: #888;
  margin: 0 0 30px 0;
}

.menu-content {
  text-align: left;
  margin-bottom: 30px;
}

.game-info h3,
.powerup-info h3 {
  color: #ff6347;
  margin-bottom: 15px;
  font-size: 20px;
}

.game-info ul {
  list-style: none;
  padding: 0;
  margin: 0 0 25px 0;
}

.game-info li {
  color: #ddd;
  margin: 10px 0;
  font-size: 14px;
}

.game-info strong {
  color: #ff6347;
}

.powerup-list {
  display: flex;
  justify-content: space-around;
}

.powerup-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  color: #ddd;
  font-size: 12px;
}

.powerup-icon {
  width: 40px;
  height: 40px;
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 5px;
  font-weight: bold;
  font-size: 20px;
  color: white;
  border: 2px solid white;
}

.powerup-icon.red {
  background-color: #ff0000;
}

.powerup-icon.orange {
  background-color: #ffa500;
}

.powerup-icon.green {
  background-color: #00ff00;
}

.start-button {
  background: linear-gradient(135deg, #ff6347 0%, #ff4500 100%);
  color: white;
  border: none;
  padding: 15px 60px;
  font-size: 24px;
  font-weight: bold;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 5px 20px rgba(255, 99, 71, 0.4);
}

.start-button:hover {
  transform: scale(1.05);
  box-shadow: 0 8px 30px rgba(255, 99, 71, 0.6);
}

.start-button:active {
  transform: scale(0.98);
}
</style>
