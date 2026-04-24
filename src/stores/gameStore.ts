import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Player, Enemy, Bomb, Explosion, PowerUp, Tile, GameState } from '../types/game'
import { TileType, Direction } from '../types/game'
import { DEFAULT_GAME_CONFIG, PLAYER_INITIAL_STATS } from '../config/gameConfig'

export const useGameStore = defineStore('game', () => {
  const gameState = ref<GameState>('menu')
  const level = ref(1)
  const config = ref({ ...DEFAULT_GAME_CONFIG })
  
  const grid = ref<Tile[][]>([])
  const player = ref<Player>({
    x: 1,
    y: 1,
    ...PLAYER_INITIAL_STATS,
    bombs: 1,
    isAlive: true
  })
  
  const enemies = ref<Enemy[]>([])
  const bombs = ref<Bomb[]>([])
  const explosions = ref<Explosion[]>([])
  const powerUps = ref<PowerUp[]>([])
  
  const enemyIdCounter = ref(0)
  const bombIdCounter = ref(0)
  const explosionIdCounter = ref(0)
  const powerUpIdCounter = ref(0)
  
  const isPaused = computed(() => gameState.value === 'paused')
  const isGameOver = computed(() => gameState.value === 'win' || gameState.value === 'lose')
  const isPlaying = computed(() => gameState.value === 'playing')
  
  function initializeGame() {
    generateGrid()
    initializePlayer()
    generateEnemies()
    bombs.value = []
    explosions.value = []
    powerUps.value = []
    enemyIdCounter.value = 0
    bombIdCounter.value = 0
    explosionIdCounter.value = 0
    powerUpIdCounter.value = 0
  }
  
  function generateGrid() {
    const { gridWidth, gridHeight, brickRatio } = config.value
    const newGrid: Tile[][] = []
    
    for (let y = 0; y < gridHeight; y++) {
      newGrid[y] = []
      for (let x = 0; x < gridWidth; x++) {
        if (x === 0 || y === 0 || x === gridWidth - 1 || y === gridHeight - 1) {
          newGrid[y][x] = { type: TileType.WALL }
        } else if (x % 2 === 0 && y % 2 === 0) {
          newGrid[y][x] = { type: TileType.WALL }
        } else if (x <= 2 && y <= 2) {
          newGrid[y][x] = { type: TileType.EMPTY }
        } else {
          const isBrick = Math.random() < brickRatio
          newGrid[y][x] = isBrick 
            ? { type: TileType.BRICK, destructible: true }
            : { type: TileType.EMPTY }
        }
      }
    }
    
    grid.value = newGrid
  }
  
  function initializePlayer() {
    player.value = {
      x: 1,
      y: 1,
      lives: PLAYER_INITIAL_STATS.lives,
      score: 0,
      bombs: PLAYER_INITIAL_STATS.maxBombs,
      maxBombs: PLAYER_INITIAL_STATS.maxBombs,
      firePower: PLAYER_INITIAL_STATS.firePower,
      speed: PLAYER_INITIAL_STATS.speed,
      isAlive: true
    }
  }
  
  function generateEnemies() {
    const { gridWidth, gridHeight, enemyCount } = config.value
    enemies.value = []
    
    let placed = 0
    let attempts = 0
    const maxAttempts = gridWidth * gridHeight
    
    while (placed < enemyCount + level.value - 1 && attempts < maxAttempts) {
      attempts++
      const x = Math.floor(Math.random() * (gridWidth - 4)) + 2
      const y = Math.floor(Math.random() * (gridHeight - 4)) + 2
      
      if (grid.value[y][x].type === TileType.EMPTY) {
        const tooCloseToPlayer = Math.abs(x - player.value.x) <= 3 && Math.abs(y - player.value.y) <= 3
        const overlapsWithEnemy = enemies.value.some(e => e.x === x && e.y === y)
        
        if (!tooCloseToPlayer && !overlapsWithEnemy) {
          enemies.value.push({
            id: enemyIdCounter.value++,
            x,
            y,
            speed: 1.5 + Math.random() * 1.5,
            direction: getRandomDirection(),
            isAlive: true
          })
          placed++
        }
      }
    }
  }
  
  function getRandomDirection(): Direction {
    const directions = [Direction.UP, Direction.DOWN, Direction.LEFT, Direction.RIGHT]
    return directions[Math.floor(Math.random() * directions.length)]
  }
  
  function canMoveTo(x: number, y: number, excludeBombs: boolean = false): boolean {
    const { gridWidth, gridHeight } = config.value
    
    if (x < 0 || y < 0 || x >= gridWidth || y >= gridHeight) {
      return false
    }
    
    const tile = grid.value[y][x]
    if (tile.type === TileType.WALL || tile.type === TileType.BRICK) {
      return false
    }
    
    if (!excludeBombs) {
      const hasBomb = bombs.value.some(b => b.x === x && b.y === y && !b.exploded)
      if (hasBomb) {
        return false
      }
    }
    
    return true
  }
  
  function placeBomb(): boolean {
    if (player.value.bombs <= 0 || !player.value.isAlive) {
      return false
    }
    
    const { bombTimer } = config.value
    const x = Math.round(player.value.x)
    const y = Math.round(player.value.y)
    
    const existingBomb = bombs.value.find(b => b.x === x && b.y === y && !b.exploded)
    if (existingBomb) {
      return false
    }
    
    bombs.value.push({
      id: bombIdCounter.value++,
      x,
      y,
      timer: bombTimer,
      firePower: player.value.firePower,
      owner: 'player',
      exploded: false
    })
    
    player.value.bombs--
    return true
  }
  
  function explodeBomb(bomb: Bomb) {
    if (bomb.exploded) return
    
    bomb.exploded = true
    const { explosionTimer } = config.value
    
    explosions.value.push({
      id: explosionIdCounter.value++,
      x: bomb.x,
      y: bomb.y,
      timer: explosionTimer,
      direction: 'center',
      isEnd: false
    })
    
    const directions = [
      { dx: 0, dy: -1, dir: 'up' as const },
      { dx: 0, dy: 1, dir: 'down' as const },
      { dx: -1, dy: 0, dir: 'left' as const },
      { dx: 1, dy: 0, dir: 'right' as const }
    ]
    
    for (const { dx, dy, dir } of directions) {
      for (let i = 1; i <= bomb.firePower; i++) {
        const ex = bomb.x + dx * i
        const ey = bomb.y + dy * i
        const isEnd = i === bomb.firePower
        
        if (ex < 0 || ey < 0 || ex >= config.value.gridWidth || ey >= config.value.gridHeight) {
          break
        }
        
        const tile = grid.value[ey][ex]
        
        if (tile.type === TileType.WALL) {
          break
        }
        
        explosions.value.push({
          id: explosionIdCounter.value++,
          x: ex,
          y: ey,
          timer: explosionTimer,
          direction: dir,
          isEnd
        })
        
        if (tile.type === TileType.BRICK && tile.destructible) {
          grid.value[ey][ex] = { type: TileType.EMPTY }
          player.value.score += 10
          
          if (Math.random() < config.value.powerUpDropChance) {
            dropPowerUp(ex, ey)
          }
          break
        }
        
        const chainBomb = bombs.value.find(b => b.x === ex && b.y === ey && !b.exploded)
        if (chainBomb) {
          explodeBomb(chainBomb)
        }
      }
    }
    
    if (bomb.owner === 'player') {
      player.value.bombs = Math.min(player.value.bombs + 1, player.value.maxBombs)
    }
  }
  
  function dropPowerUp(x: number, y: number) {
    const types = ['bomb', 'fire', 'speed'] as const
    const type = types[Math.floor(Math.random() * types.length)]
    
    powerUps.value.push({
      id: powerUpIdCounter.value++,
      x,
      y,
      type,
      collected: false
    })
  }
  
  function collectPowerUp(powerUp: PowerUp) {
    if (powerUp.collected) return
    
    powerUp.collected = true
    player.value.score += 50
    
    switch (powerUp.type) {
      case 'bomb':
        player.value.maxBombs++
        player.value.bombs++
        break
      case 'fire':
        player.value.firePower++
        break
      case 'speed':
        player.value.speed = Math.min(player.value.speed + 1, 8)
        break
    }
  }
  
  function movePlayer(direction: Direction, deltaTime: number) {
    if (!player.value.isAlive || gameState.value !== 'playing') return
    
    const speed = player.value.speed * deltaTime * 0.005
    let newX = player.value.x
    let newY = player.value.y
    
    switch (direction) {
      case Direction.UP:
        newY -= speed
        break
      case Direction.DOWN:
        newY += speed
        break
      case Direction.LEFT:
        newX -= speed
        break
      case Direction.RIGHT:
        newX += speed
        break
    }
    
    const gridX = Math.round(player.value.x)
    const gridY = Math.round(player.value.y)
    
    const targetX = Math.round(newX)
    const targetY = Math.round(newY)
    
    const onSameTile = targetX === gridX && targetY === gridY
    
    if (onSameTile) {
      player.value.x = newX
      player.value.y = newY
    } else {
      const canMove = canMoveTo(targetX, targetY, true)
      if (canMove) {
        const nearCenter = Math.abs(newX - targetX) < 0.1 && Math.abs(newY - targetY) < 0.1
        if (nearCenter) {
          player.value.x = targetX
          player.value.y = targetY
        } else {
          player.value.x = newX
          player.value.y = newY
        }
      }
    }
  }
  
  function moveEnemy(enemy: Enemy, deltaTime: number) {
    if (!enemy.isAlive) return
    
    const speed = enemy.speed * deltaTime * 0.005
    let newX = enemy.x
    let newY = enemy.y
    
    switch (enemy.direction) {
      case Direction.UP:
        newY -= speed
        break
      case Direction.DOWN:
        newY += speed
        break
      case Direction.LEFT:
        newX -= speed
        break
      case Direction.RIGHT:
        newX += speed
        break
    }
    
    const gridX = Math.round(enemy.x)
    const gridY = Math.round(enemy.y)
    const targetX = Math.round(newX)
    const targetY = Math.round(newY)
    
    const onSameTile = targetX === gridX && targetY === gridY
    
    if (onSameTile) {
      enemy.x = newX
      enemy.y = newY
    } else {
      const canMove = canMoveTo(targetX, targetY, true)
      if (canMove) {
        const nearCenter = Math.abs(newX - targetX) < 0.1 && Math.abs(newY - targetY) < 0.1
        if (nearCenter) {
          enemy.x = targetX
          enemy.y = targetY
          
          if (Math.random() < 0.3) {
            enemy.direction = getRandomDirection()
          }
        } else {
          enemy.x = newX
          enemy.y = newY
        }
      } else {
        enemy.direction = getRandomDirection()
      }
    }
  }
  
  function checkExplosionCollision() {
    if (!player.value.isAlive) return
    
    const px = Math.round(player.value.x)
    const py = Math.round(player.value.y)
    
    const hitByExplosion = explosions.value.some(e => {
      const ex = e.x
      const ey = e.y
      return ex === px && ey === py
    })
    
    if (hitByExplosion) {
      player.value.lives--
      if (player.value.lives <= 0) {
        player.value.isAlive = false
        gameState.value = 'lose'
      } else {
        player.value.x = 1
        player.value.y = 1
      }
    }
    
    for (const enemy of enemies.value) {
      if (!enemy.isAlive) continue
      
      const ex = Math.round(enemy.x)
      const ey = Math.round(enemy.y)
      
      const hit = explosions.value.some(e => e.x === ex && e.y === ey)
      
      if (hit) {
        enemy.isAlive = false
        player.value.score += 100
      }
    }
  }
  
  function checkPlayerEnemyCollision() {
    if (!player.value.isAlive) return
    
    const px = player.value.x
    const py = player.value.y
    
    for (const enemy of enemies.value) {
      if (!enemy.isAlive) continue
      
      const distance = Math.sqrt(
        Math.pow(px - enemy.x, 2) + Math.pow(py - enemy.y, 2)
      )
      
      if (distance < 0.8) {
        player.value.lives--
        if (player.value.lives <= 0) {
          player.value.isAlive = false
          gameState.value = 'lose'
        } else {
          player.value.x = 1
          player.value.y = 1
        }
        break
      }
    }
  }
  
  function checkPowerUpCollection() {
    if (!player.value.isAlive) return
    
    const px = Math.round(player.value.x)
    const py = Math.round(player.value.y)
    
    for (const powerUp of powerUps.value) {
      if (powerUp.collected) continue
      
      if (powerUp.x === px && powerUp.y === py) {
        collectPowerUp(powerUp)
      }
    }
  }
  
  function checkWinCondition() {
    const allEnemiesDead = enemies.value.every(e => !e.isAlive)
    if (allEnemiesDead && player.value.isAlive && gameState.value === 'playing') {
      gameState.value = 'win'
    }
  }
  
  function update(deltaTime: number) {
    if (gameState.value !== 'playing') return
    
    for (const bomb of bombs.value) {
      if (!bomb.exploded) {
        bomb.timer -= deltaTime
        if (bomb.timer <= 0) {
          explodeBomb(bomb)
        }
      }
    }
    
    for (let i = explosions.value.length - 1; i >= 0; i--) {
      explosions.value[i].timer -= deltaTime
      if (explosions.value[i].timer <= 0) {
        explosions.value.splice(i, 1)
      }
    }
    
    for (const enemy of enemies.value) {
      moveEnemy(enemy, deltaTime)
    }
    
    bombs.value = bombs.value.filter(b => !b.exploded || b.timer > 0)
    powerUps.value = powerUps.value.filter(p => !p.collected)
    
    checkExplosionCollision()
    checkPlayerEnemyCollision()
    checkPowerUpCollection()
    checkWinCondition()
  }
  
  function startGame() {
    level.value = 1
    initializeGame()
    gameState.value = 'playing'
  }
  
  function nextLevel() {
    level.value++
    initializeGame()
    gameState.value = 'playing'
  }
  
  function restartGame() {
    level.value = 1
    initializeGame()
    gameState.value = 'playing'
  }
  
  function pauseGame() {
    if (gameState.value === 'playing') {
      gameState.value = 'paused'
    }
  }
  
  function resumeGame() {
    if (gameState.value === 'paused') {
      gameState.value = 'playing'
    }
  }
  
  return {
    gameState,
    level,
    config,
    grid,
    player,
    enemies,
    bombs,
    explosions,
    powerUps,
    isPaused,
    isGameOver,
    isPlaying,
    initializeGame,
    generateGrid,
    canMoveTo,
    placeBomb,
    explodeBomb,
    movePlayer,
    moveEnemy,
    update,
    startGame,
    nextLevel,
    restartGame,
    pauseGame,
    resumeGame
  }
})
