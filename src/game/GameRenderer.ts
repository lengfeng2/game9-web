import * as PIXI from 'pixi.js'
import type { Tile, Player, Enemy, Bomb, Explosion, PowerUp } from '../types/game'
import { TileType, PowerUpType } from '../types/game'
import { COLORS } from '../config/gameConfig'

export class GameRenderer {
  private app: PIXI.Application
  private container: PIXI.Container
  private tileSize: number
  private gridWidth: number
  private gridHeight: number
  
  private wallSprites: PIXI.Graphics[] = []
  private brickSprites: PIXI.Graphics[] = []
  private floorSprites: PIXI.Graphics[] = []
  private playerSprite: PIXI.Graphics | null = null
  private enemySprites: Map<number, PIXI.Graphics> = new Map()
  private bombSprites: Map<number, PIXI.Graphics> = new Map()
  private explosionSprites: Map<number, PIXI.Graphics> = new Map()
  private powerUpSprites: Map<number, PIXI.Graphics> = new Map()
  
  constructor(app: PIXI.Application, tileSize: number, gridWidth: number, gridHeight: number) {
    this.app = app
    this.tileSize = tileSize
    this.gridWidth = gridWidth
    this.gridHeight = gridHeight
    this.container = new PIXI.Container()
    this.app.stage.addChild(this.container)
  }
  
  renderGrid(grid: Tile[][]) {
    this.clearAllSprites()
    
    for (let y = 0; y < this.gridHeight; y++) {
      for (let x = 0; x < this.gridWidth; x++) {
        const tile = grid[y][x]
        this.renderFloor(x, y)
        
        switch (tile.type) {
          case TileType.WALL:
            this.renderWall(x, y)
            break
          case TileType.BRICK:
            this.renderBrick(x, y)
            break
        }
      }
    }
  }
  
  private renderFloor(x: number, y: number) {
    const graphics = new PIXI.Graphics()
    graphics.beginFill(COLORS.floor)
    graphics.drawRect(0, 0, this.tileSize, this.tileSize)
    graphics.endFill()
    
    graphics.lineStyle(1, 0x1a5a1a, 0.3)
    graphics.drawRect(0, 0, this.tileSize, this.tileSize)
    
    graphics.x = x * this.tileSize
    graphics.y = y * this.tileSize
    this.container.addChild(graphics)
    this.floorSprites.push(graphics)
  }
  
  private renderWall(x: number, y: number) {
    const graphics = new PIXI.Graphics()
    
    graphics.beginFill(0x444444)
    graphics.drawRect(0, 0, this.tileSize, this.tileSize)
    graphics.endFill()
    
    graphics.beginFill(COLORS.wall)
    graphics.drawRect(2, 2, this.tileSize - 4, this.tileSize - 4)
    graphics.endFill()
    
    graphics.lineStyle(1, 0x555555, 0.5)
    graphics.moveTo(this.tileSize / 2, 0)
    graphics.lineTo(this.tileSize / 2, this.tileSize / 2)
    graphics.moveTo(0, this.tileSize / 2)
    graphics.lineTo(this.tileSize, this.tileSize / 2)
    graphics.moveTo(this.tileSize / 4, this.tileSize / 2)
    graphics.lineTo(this.tileSize / 4, this.tileSize)
    graphics.moveTo((this.tileSize * 3) / 4, this.tileSize / 2)
    graphics.lineTo((this.tileSize * 3) / 4, this.tileSize)
    
    graphics.x = x * this.tileSize
    graphics.y = y * this.tileSize
    this.container.addChild(graphics)
    this.wallSprites.push(graphics)
  }
  
  private renderBrick(x: number, y: number) {
    const graphics = new PIXI.Graphics()
    
    graphics.beginFill(COLORS.brick)
    graphics.drawRect(2, 2, this.tileSize - 4, this.tileSize - 4)
    graphics.endFill()
    
    graphics.lineStyle(2, 0x5a2d0a, 1)
    graphics.drawRect(2, 2, this.tileSize - 4, this.tileSize - 4)
    
    graphics.lineStyle(1, 0x5a2d0a, 0.8)
    graphics.moveTo(2, this.tileSize / 2)
    graphics.lineTo(this.tileSize - 2, this.tileSize / 2)
    graphics.moveTo(this.tileSize / 2, 2)
    graphics.lineTo(this.tileSize / 2, this.tileSize / 2)
    graphics.moveTo(this.tileSize / 4, this.tileSize / 2)
    graphics.lineTo(this.tileSize / 4, this.tileSize - 2)
    graphics.moveTo((this.tileSize * 3) / 4, this.tileSize / 2)
    graphics.lineTo((this.tileSize * 3) / 4, this.tileSize - 2)
    
    graphics.x = x * this.tileSize
    graphics.y = y * this.tileSize
    this.container.addChild(graphics)
    this.brickSprites.push(graphics)
  }
  
  renderPlayer(player: Player) {
    if (!player.isAlive) {
      if (this.playerSprite) {
        this.container.removeChild(this.playerSprite)
        this.playerSprite = null
      }
      return
    }
    
    if (!this.playerSprite) {
      const graphics = new PIXI.Graphics()
      
      const radius = this.tileSize * 0.35
      
      graphics.beginFill(0x0080ff)
      graphics.drawCircle(this.tileSize / 2, this.tileSize / 2, radius)
      graphics.endFill()
      
      graphics.beginFill(COLORS.player)
      graphics.drawCircle(this.tileSize / 2, this.tileSize / 2, radius - 3)
      graphics.endFill()
      
      graphics.beginFill(0xffffff)
      graphics.drawCircle(this.tileSize / 2 - 6, this.tileSize / 2 - 4, 5)
      graphics.drawCircle(this.tileSize / 2 + 6, this.tileSize / 2 - 4, 5)
      graphics.endFill()
      
      graphics.beginFill(0x000000)
      graphics.drawCircle(this.tileSize / 2 - 5, this.tileSize / 2 - 4, 3)
      graphics.drawCircle(this.tileSize / 2 + 7, this.tileSize / 2 - 4, 3)
      graphics.endFill()
      
      graphics.lineStyle(2, 0x000000, 1)
      graphics.beginFill(0xff0000, 0)
      graphics.arc(this.tileSize / 2, this.tileSize / 2 + 5, 8, 0, Math.PI)
      graphics.endFill()
      
      this.playerSprite = graphics
      this.container.addChild(graphics)
    }
    
    this.playerSprite.x = player.x * this.tileSize
    this.playerSprite.y = player.y * this.tileSize
  }
  
  renderEnemies(enemies: Enemy[]) {
    for (const enemy of enemies) {
      let sprite = this.enemySprites.get(enemy.id)
      
      if (!enemy.isAlive) {
        if (sprite) {
          this.container.removeChild(sprite)
          this.enemySprites.delete(enemy.id)
        }
        continue
      }
      
      if (!sprite) {
        const graphics = new PIXI.Graphics()
        
        const radius = this.tileSize * 0.35
        
        graphics.beginFill(0x800000)
        graphics.drawCircle(this.tileSize / 2, this.tileSize / 2, radius)
        graphics.endFill()
        
        graphics.beginFill(COLORS.enemy)
        graphics.drawCircle(this.tileSize / 2, this.tileSize / 2, radius - 3)
        graphics.endFill()
        
        graphics.beginFill(0xffffff)
        graphics.drawCircle(this.tileSize / 2 - 7, this.tileSize / 2 - 2, 6)
        graphics.drawCircle(this.tileSize / 2 + 7, this.tileSize / 2 - 2, 6)
        graphics.endFill()
        
        graphics.beginFill(0x000000)
        graphics.drawCircle(this.tileSize / 2 - 5, this.tileSize / 2, 3)
        graphics.drawCircle(this.tileSize / 2 + 9, this.tileSize / 2, 3)
        graphics.endFill()
        
        sprite = graphics
        this.container.addChild(sprite)
        this.enemySprites.set(enemy.id, sprite)
      }
      
      sprite.x = enemy.x * this.tileSize
      sprite.y = enemy.y * this.tileSize
    }
  }
  
  renderBombs(bombs: Bomb[]) {
    const currentIds = new Set(bombs.map(b => b.id))
    
    for (const [id, sprite] of this.bombSprites) {
      if (!currentIds.has(id)) {
        this.container.removeChild(sprite)
        this.bombSprites.delete(id)
      }
    }
    
    for (const bomb of bombs) {
      if (bomb.exploded) continue
      
      let sprite = this.bombSprites.get(bomb.id)
      
      if (!sprite) {
        const graphics = new PIXI.Graphics()
        
        const radius = this.tileSize * 0.3
        
        graphics.beginFill(COLORS.bomb)
        graphics.drawCircle(this.tileSize / 2, this.tileSize / 2, radius)
        graphics.endFill()
        
        graphics.beginFill(0x444444)
        graphics.drawCircle(this.tileSize / 2, this.tileSize / 2, radius - 5)
        graphics.endFill()
        
        graphics.beginFill(0xffffff)
        graphics.drawCircle(this.tileSize / 2 - 6, this.tileSize / 2 - 8, 4)
        graphics.endFill()
        
        graphics.lineStyle(3, COLORS.bombFuse)
        graphics.moveTo(this.tileSize / 2, this.tileSize / 2 - radius)
        graphics.lineTo(this.tileSize / 2, this.tileSize / 2 - radius - 8)
        graphics.lineTo(this.tileSize / 2 + 5, this.tileSize / 2 - radius - 12)
        
        sprite = graphics
        this.container.addChild(sprite)
        this.bombSprites.set(bomb.id, sprite)
      }
      
      sprite.x = bomb.x * this.tileSize
      sprite.y = bomb.y * this.tileSize
    }
  }
  
  renderExplosions(explosions: Explosion[]) {
    const currentIds = new Set(explosions.map(e => e.id))
    
    for (const [id, sprite] of this.explosionSprites) {
      if (!currentIds.has(id)) {
        this.container.removeChild(sprite)
        this.explosionSprites.delete(id)
      }
    }
    
    for (const explosion of explosions) {
      let sprite = this.explosionSprites.get(explosion.id)
      
      if (!sprite) {
        const graphics = new PIXI.Graphics()
        const centerX = this.tileSize / 2
        const centerY = this.tileSize / 2
        
        graphics.beginFill(0xffff00)
        graphics.drawCircle(centerX, centerY, this.tileSize * 0.4)
        graphics.endFill()
        
        graphics.beginFill(COLORS.explosion)
        graphics.drawCircle(centerX, centerY, this.tileSize * 0.3)
        graphics.endFill()
        
        graphics.beginFill(0xff0000)
        graphics.drawCircle(centerX, centerY, this.tileSize * 0.15)
        graphics.endFill()
        
        sprite = graphics
        this.container.addChild(sprite)
        this.explosionSprites.set(explosion.id, sprite)
      }
      
      sprite.x = explosion.x * this.tileSize
      sprite.y = explosion.y * this.tileSize
    }
  }
  
  renderPowerUps(powerUps: PowerUp[]) {
    const currentIds = new Set(powerUps.map(p => p.id))
    
    for (const [id, sprite] of this.powerUpSprites) {
      if (!currentIds.has(id)) {
        this.container.removeChild(sprite)
        this.powerUpSprites.delete(id)
      }
    }
    
    for (const powerUp of powerUps) {
      if (powerUp.collected) continue
      
      let sprite = this.powerUpSprites.get(powerUp.id)
      
      if (!sprite) {
        const graphics = new PIXI.Graphics()
        const size = this.tileSize * 0.6
        const offset = (this.tileSize - size) / 2
        
        let color: number
        let symbol: string
        
        switch (powerUp.type) {
          case PowerUpType.BOMB:
            color = COLORS.powerUpBomb
            symbol = 'B'
            break
          case PowerUpType.FIRE:
            color = COLORS.powerUpFire
            symbol = 'F'
            break
          case PowerUpType.SPEED:
            color = COLORS.powerUpSpeed
            symbol = 'S'
            break
        }
        
        graphics.beginFill(0xffffff)
        graphics.drawRect(offset - 2, offset - 2, size + 4, size + 4)
        graphics.endFill()
        
        graphics.beginFill(color)
        graphics.drawRect(offset, offset, size, size)
        graphics.endFill()
        
        const text = new PIXI.Text(symbol, {
          fontFamily: 'Arial',
          fontSize: 20,
          fontWeight: 'bold',
          fill: 0xffffff
        })
        text.anchor.set(0.5)
        text.x = this.tileSize / 2
        text.y = this.tileSize / 2
        graphics.addChild(text)
        
        sprite = graphics
        this.container.addChild(sprite)
        this.powerUpSprites.set(powerUp.id, sprite)
      }
      
      sprite.x = powerUp.x * this.tileSize
      sprite.y = powerUp.y * this.tileSize
    }
  }
  
  private clearAllSprites() {
    for (const sprite of this.wallSprites) {
      this.container.removeChild(sprite)
    }
    this.wallSprites = []
    
    for (const sprite of this.brickSprites) {
      this.container.removeChild(sprite)
    }
    this.brickSprites = []
    
    for (const sprite of this.floorSprites) {
      this.container.removeChild(sprite)
    }
    this.floorSprites = []
  }
  
  destroy() {
    this.clearAllSprites()
    
    if (this.playerSprite) {
      this.container.removeChild(this.playerSprite)
      this.playerSprite = null
    }
    
    for (const [, sprite] of this.enemySprites) {
      this.container.removeChild(sprite)
    }
    this.enemySprites.clear()
    
    for (const [, sprite] of this.bombSprites) {
      this.container.removeChild(sprite)
    }
    this.bombSprites.clear()
    
    for (const [, sprite] of this.explosionSprites) {
      this.container.removeChild(sprite)
    }
    this.explosionSprites.clear()
    
    for (const [, sprite] of this.powerUpSprites) {
      this.container.removeChild(sprite)
    }
    this.powerUpSprites.clear()
    
    this.app.stage.removeChild(this.container)
  }
}
