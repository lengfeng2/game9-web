export enum TileType {
  EMPTY = 0,
  WALL = 1,
  BRICK = 2,
  BOMB = 3,
  EXPLOSION = 4,
  POWERUP = 5
}

export enum PowerUpType {
  BOMB = 'bomb',
  FIRE = 'fire',
  SPEED = 'speed'
}

export enum Direction {
  UP = 'up',
  DOWN = 'down',
  LEFT = 'left',
  RIGHT = 'right'
}

export enum GameState {
  MENU = 'menu',
  PLAYING = 'playing',
  PAUSED = 'paused',
  WIN = 'win',
  LOSE = 'lose'
}

export interface Position {
  x: number
  y: number
}

export interface Tile {
  type: TileType
  powerUp?: PowerUpType
  destructible?: boolean
}

export interface Player {
  x: number
  y: number
  lives: number
  score: number
  bombs: number
  maxBombs: number
  firePower: number
  speed: number
  isAlive: boolean
}

export interface Enemy {
  id: number
  x: number
  y: number
  speed: number
  direction: Direction
  isAlive: boolean
}

export interface Bomb {
  id: number
  x: number
  y: number
  timer: number
  firePower: number
  owner: 'player' | 'enemy'
  exploded: boolean
}

export interface Explosion {
  id: number
  x: number
  y: number
  timer: number
  direction: 'center' | 'up' | 'down' | 'left' | 'right'
  isEnd: boolean
}

export interface PowerUp {
  id: number
  x: number
  y: number
  type: PowerUpType
  collected: boolean
}

export interface GameConfig {
  gridWidth: number
  gridHeight: number
  tileSize: number
  bombTimer: number
  explosionTimer: number
  enemyCount: number
  brickRatio: number
  powerUpDropChance: number
}
