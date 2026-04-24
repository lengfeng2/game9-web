import type { GameConfig } from '../types/game'

export const DEFAULT_GAME_CONFIG: GameConfig = {
  gridWidth: 15,
  gridHeight: 13,
  tileSize: 48,
  bombTimer: 3000,
  explosionTimer: 500,
  enemyCount: 5,
  brickRatio: 0.4,
  powerUpDropChance: 0.3
}

export const PLAYER_INITIAL_STATS = {
  lives: 3,
  score: 0,
  maxBombs: 1,
  firePower: 1,
  speed: 3
}

export const COLORS = {
  wall: 0x333333,
  brick: 0x8B4513,
  floor: 0x228B22,
  player: 0x00BFFF,
  enemy: 0xFF4500,
  bomb: 0x1a1a1a,
  bombFuse: 0xFFFFFF,
  explosion: 0xFF6347,
  powerUpBomb: 0xFF0000,
  powerUpFire: 0xFFA500,
  powerUpSpeed: 0x00FF00
}

export const KEY_CODES = {
  UP: ['ArrowUp', 'w', 'W'],
  DOWN: ['ArrowDown', 's', 'S'],
  LEFT: ['ArrowLeft', 'a', 'A'],
  RIGHT: ['ArrowRight', 'd', 'D'],
  BOMB: ['Space', ' '],
  PAUSE: ['p', 'P', 'Escape']
}
