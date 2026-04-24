import * as PIXI from 'pixi.js'
import { unref } from 'vue'
import { useGameStore } from '../stores/gameStore'
import { GameRenderer } from './GameRenderer'
import { InputController } from './InputController'
import type { GameState } from '../types/game'

export class GameEngine {
  private app: PIXI.Application
  private renderer: GameRenderer
  private inputController: InputController
  private gameStore: ReturnType<typeof useGameStore>
  
  private lastTime: number = 0
  private animationFrame: number | null = null
  private isRunning: boolean = false
  
  constructor(container: HTMLElement, gameStore: ReturnType<typeof useGameStore>) {
    this.gameStore = gameStore
    this.inputController = new InputController()
    
    const { gridWidth, gridHeight, tileSize } = gameStore.config
    
    this.app = new PIXI.Application({
      width: gridWidth * tileSize,
      height: gridHeight * tileSize,
      backgroundColor: 0x1a1a2e,
      antialias: true
    })
    
    container.appendChild(this.app.view as HTMLCanvasElement)
    
    this.renderer = new GameRenderer(
      this.app,
      tileSize,
      gridWidth,
      gridHeight
    )
  }
  
  start() {
    if (this.isRunning) return
    
    this.isRunning = true
    this.lastTime = performance.now()
    
    this.gameLoop()
  }
  
  stop() {
    this.isRunning = false
    
    if (this.animationFrame !== null) {
      cancelAnimationFrame(this.animationFrame)
      this.animationFrame = null
    }
  }
  
  private gameLoop() {
    if (!this.isRunning) return
    
    const currentTime = performance.now()
    const deltaTime = Math.min(currentTime - this.lastTime, 100)
    this.lastTime = currentTime
    
    this.update(deltaTime)
    this.render()
    
    this.animationFrame = requestAnimationFrame(() => this.gameLoop())
  }
  
  private update(deltaTime: number) {
    const direction = this.inputController.getPrimaryDirection()
    if (direction && this.gameStore.isPlaying) {
      this.gameStore.movePlayer(direction, deltaTime)
    }
    
    if (this.inputController.isBombPressed() && this.gameStore.isPlaying) {
      this.gameStore.placeBomb()
    }
    
    if (this.inputController.isPausePressed()) {
      if (this.gameStore.isPlaying) {
        this.gameStore.pauseGame()
      } else if (this.gameStore.isPaused) {
        this.gameStore.resumeGame()
      }
    }
    
    this.gameStore.update(deltaTime)
  }
  
  private render() {
    const grid = unref(this.gameStore.grid)
    if (grid.length === 0) return
    
    const player = unref(this.gameStore.player)
    const enemies = unref(this.gameStore.enemies)
    const bombs = unref(this.gameStore.bombs)
    const explosions = unref(this.gameStore.explosions)
    const powerUps = unref(this.gameStore.powerUps)
    
    this.renderer.renderGrid(grid)
    this.renderer.renderPlayer({ ...player })
    this.renderer.renderEnemies([...enemies])
    this.renderer.renderBombs([...bombs])
    this.renderer.renderExplosions([...explosions])
    this.renderer.renderPowerUps([...powerUps])
  }
  
  getCanvas(): HTMLCanvasElement {
    return this.app.view as HTMLCanvasElement
  }
  
  destroy() {
    this.stop()
    this.inputController.destroy()
    this.renderer.destroy()
    this.app.destroy(true)
  }
}
