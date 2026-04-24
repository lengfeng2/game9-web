import type { Direction } from '../types/game'
import { Direction } from '../types/game'
import { KEY_CODES } from '../config/gameConfig'

export interface InputState {
  up: boolean
  down: boolean
  left: boolean
  right: boolean
  bomb: boolean
  pause: boolean
}

export class InputController {
  private state: InputState = {
    up: false,
    down: false,
    left: false,
    right: false,
    bomb: false,
    pause: false
  }
  
  private lastBombPress: boolean = false
  private lastPausePress: boolean = false
  
  constructor() {
    this.setupEventListeners()
  }
  
  private setupEventListeners() {
    window.addEventListener('keydown', this.handleKeyDown.bind(this))
    window.addEventListener('keyup', this.handleKeyUp.bind(this))
  }
  
  private handleKeyDown(e: KeyboardEvent) {
    const key = e.key === ' ' ? 'Space' : e.key
    
    if (KEY_CODES.UP.includes(key)) {
      this.state.up = true
      e.preventDefault()
    }
    if (KEY_CODES.DOWN.includes(key)) {
      this.state.down = true
      e.preventDefault()
    }
    if (KEY_CODES.LEFT.includes(key)) {
      this.state.left = true
      e.preventDefault()
    }
    if (KEY_CODES.RIGHT.includes(key)) {
      this.state.right = true
      e.preventDefault()
    }
    if (KEY_CODES.BOMB.includes(key)) {
      this.state.bomb = true
      e.preventDefault()
    }
    if (KEY_CODES.PAUSE.includes(key)) {
      this.state.pause = true
      e.preventDefault()
    }
  }
  
  private handleKeyUp(e: KeyboardEvent) {
    const key = e.key === ' ' ? 'Space' : e.key
    
    if (KEY_CODES.UP.includes(key)) {
      this.state.up = false
    }
    if (KEY_CODES.DOWN.includes(key)) {
      this.state.down = false
    }
    if (KEY_CODES.LEFT.includes(key)) {
      this.state.left = false
    }
    if (KEY_CODES.RIGHT.includes(key)) {
      this.state.right = false
    }
    if (KEY_CODES.BOMB.includes(key)) {
      this.state.bomb = false
    }
    if (KEY_CODES.PAUSE.includes(key)) {
      this.state.pause = false
    }
  }
  
  getPrimaryDirection(): Direction | null {
    const { up, down, left, right } = this.state
    
    const directions: { dir: Direction; pressed: boolean }[] = [
      { dir: Direction.UP, pressed: up },
      { dir: Direction.DOWN, pressed: down },
      { dir: Direction.LEFT, pressed: left },
      { dir: Direction.RIGHT, pressed: right }
    ]
    
    const pressedDirections = directions.filter(d => d.pressed)
    
    if (pressedDirections.length === 0) {
      return null
    }
    
    return pressedDirections[0].dir
  }
  
  isBombPressed(): boolean {
    const wasPressed = this.lastBombPress
    this.lastBombPress = this.state.bomb
    return this.state.bomb && !wasPressed
  }
  
  isPausePressed(): boolean {
    const wasPressed = this.lastPausePress
    this.lastPausePress = this.state.pause
    return this.state.pause && !wasPressed
  }
  
  getState(): InputState {
    return { ...this.state }
  }
  
  destroy() {
    window.removeEventListener('keydown', this.handleKeyDown.bind(this))
    window.removeEventListener('keyup', this.handleKeyUp.bind(this))
  }
}
