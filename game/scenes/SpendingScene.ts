import Phaser from 'phaser';
import { GameEvents, EVENTS, MissionCompletePayload } from '../EventBridge';

interface FallingItem {
  id: string;
  name: string;
  emoji: string;
  isNeed: boolean;
  sprite: Phaser.GameObjects.Container;
}

export default class SpendingScene extends Phaser.Scene {
  private items: { id: string, emoji: string, isNeed: boolean }[] = [
    { id: 'bread', emoji: '🍞', isNeed: true },
    { id: 'water', emoji: '💧', isNeed: true },
    { id: 'medicine', emoji: '💊', isNeed: true },
    { id: 'book', emoji: '📚', isNeed: true },
    { id: 'diamond', emoji: '💎', isNeed: false },
    { id: 'game', emoji: '🎮', isNeed: false },
    { id: 'candy', emoji: '🍬', isNeed: false },
    { id: 'shoe', emoji: '👟', isNeed: false }
  ];

  private score = 0;
  private lives = 3;
  private timeLeft = 60;
  private timerEvent!: Phaser.Time.TimerEvent;
  private spawnerEvent!: Phaser.Time.TimerEvent;
  private missionOver = false;
  private readonly MISSION_ID = 6;
  
  private basket!: Phaser.GameObjects.Rectangle;
  private scoreText!: Phaser.GameObjects.Text;
  private livesText!: Phaser.GameObjects.Text;
  private timerText!: Phaser.GameObjects.Text;
  private lisaCoach!: Phaser.GameObjects.Container;

  constructor() {
    super({ key: 'SpendingScene' });
  }

  preload() {
    this.load.image('spending-bg', '/missions/spending-bg.png');
    this.load.image('lisa-head', '/characters/Lisa.png');
  }

  create() {
    const { width, height } = this.scale;

    // Background
    const bg = this.add.image(width / 2, height / 2, 'spending-bg');
    bg.setDisplaySize(width, height).setAlpha(0.3);
    this.add.rectangle(width / 2, height / 2, width, height, 0x0a0b1e, 0.7);

    // Header
    this.add.text(width / 2, 40, '🛒 NEED vs. WANT', {
      fontFamily: '"Orbitron", monospace',
      fontSize: '24px',
      color: '#ec4899',
    }).setOrigin(0.5);

    // HUD
    this.scoreText = this.add.text(40, 40, 'SCORE: 0', {
      fontFamily: '"Orbitron", monospace',
      fontSize: '18px',
      color: '#ffffff',
    });

    this.livesText = this.add.text(40, 70, '❤️❤️❤️', {
      fontSize: '20px',
    });

    this.timerText = this.add.text(width - 40, 40, '⏱ 60s', {
      fontFamily: '"Orbitron", monospace',
      fontSize: '18px',
      color: '#ffffff',
    }).setOrigin(1, 0.5);

    // Basket (Player controlled)
    this.basket = this.add.rectangle(width / 2, height - 50, 120, 20, 0xec4899, 1);
    this.add.text(width / 2, height - 50, 'NEED BASKET', {
        fontFamily: '"Orbitron", monospace',
        fontSize: '10px',
        color: '#000000',
        fontStyle: 'bold'
    }).setOrigin(0.5);

    // Input
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      this.basket.x = Phaser.Math.Clamp(pointer.x, 60, width - 60);
    });

    // Spawner
    this.spawnerEvent = this.time.addEvent({
      delay: 1000,
      callback: this.spawnItem,
      callbackScope: this,
      loop: true
    });

    // Timer
    this.timerEvent = this.time.addEvent({
      delay: 1000,
      callback: this.tickTimer,
      callbackScope: this,
      loop: true
    });

    this.createCoachBox(width, height);
    GameEvents.emit(EVENTS.GAME_READY, this.MISSION_ID);
  }

  private spawnItem() {
    if (this.missionOver) return;

    const { width, height } = this.scale;
    const itemData = this.items[Phaser.Math.Between(0, this.items.length - 1)];
    const x = Phaser.Math.Between(50, width - 50);

    const container = this.add.container(x, -50);
    const circle = this.add.circle(0, 0, 30, itemData.isNeed ? 0x00ff88 : 0xff2d78, 0.2);
    circle.setStrokeStyle(2, itemData.isNeed ? 0x00ff88 : 0xff2d78, 0.5);
    const emoji = this.add.text(0, 0, itemData.emoji, { fontSize: '32px' }).setOrigin(0.5);
    
    container.add([circle, emoji]);

    // Physics-like movement
    this.tweens.add({
      targets: container,
      y: height + 100,
      duration: Phaser.Math.Between(3000, 5000),
      onUpdate: () => {
        if (this.missionOver) return;
        
        // Catch check
        const dist = Phaser.Math.Distance.Between(container.x, container.y, this.basket.x, this.basket.y);
        if (dist < 50) {
          this.handleCatch(itemData, container);
        }
      },
      onComplete: () => {
        if (!this.missionOver && itemData.isNeed && container.active) {
          this.handleMiss();
        }
        container.destroy();
      }
    });

    // Interaction (for Wants)
    circle.setInteractive({ useHandCursor: true });
    circle.on('pointerdown', () => this.handlePop(itemData, container));
  }

  private handleCatch(item: any, container: Phaser.GameObjects.Container) {
    if (item.isNeed) {
      this.score += 50;
      this.showFeedback('✅ ESSENTIAL!', 0x00ff88, container.x, container.y);
    } else {
      this.score -= 30;
      this.showFeedback('❌ WASTE!', 0xff2d78, container.x, container.y);
    }
    this.updateHUD();
    container.destroy();
  }

  private handlePop(item: any, container: Phaser.GameObjects.Container) {
    if (!item.isNeed) {
      this.score += 50;
      this.showFeedback('💥 POPPED WANT!', 0x00f5ff, container.x, container.y);
    } else {
      this.lives--;
      this.showFeedback('⚠️ OUCH! THAT WAS A NEED!', 0xff2d78, container.x, container.y);
    }
    this.updateHUD();
    container.destroy();
    
    if (this.lives <= 0) this.completeMission(false);
  }

  private handleMiss() {
    this.lives--;
    this.updateHUD();
    this.showFeedback('❌ MISSED A NEED!', 0xff2d78, 400, 300);
    if (this.lives <= 0) this.completeMission(false);
  }

  private updateHUD() {
    this.scoreText.setText(`SCORE: ${this.score}`);
    this.livesText.setText('❤️'.repeat(Math.max(0, this.lives)));
  }

  private createCoachBox(width: number, height: number) {
    this.lisaCoach = this.add.container(width - 150, height - 120);
    const bg = this.add.rectangle(0, 0, 240, 80, 0x000000, 0.6);
    bg.setStrokeStyle(1, 0xec4899, 0.5);
    const lisa = this.add.image(-80, 0, 'lisa-head').setDisplaySize(60, 60);
    const tip = this.add.text(10, 0, "Lisa: Catch the essentials in your basket. Pop the treats to save money!", {
      fontFamily: '"Inter", sans-serif',
      fontSize: '10px',
      color: '#ec4899',
      wordWrap: { width: 140 }
    }).setOrigin(0, 0.5);
    this.lisaCoach.add([bg, lisa, tip]);
  }

  private showFeedback(message: string, color: number, x: number, y: number) {
    const text = this.add.text(x, y, message, {
      fontFamily: '"Orbitron", monospace',
      fontSize: '14px',
      color: `#${color.toString(16).padStart(6, '0')}`,
    }).setOrigin(0.5);

    this.tweens.add({
      targets: text,
      y: y - 50,
      alpha: 0,
      duration: 1000,
      onComplete: () => text.destroy()
    });
  }

  private tickTimer() {
    if (this.missionOver) return;
    this.timeLeft--;
    this.timerText.setText(`⏱ ${this.timeLeft}s`);
    if (this.timeLeft <= 0) this.completeMission(this.score >= 300);
  }

  private completeMission(success: boolean) {
    if (this.missionOver) return;
    this.missionOver = true;
    this.timerEvent.remove();
    this.spawnerEvent.remove();

    const payload: MissionCompletePayload = {
      missionId: this.MISSION_ID,
      score: Math.max(0, this.score),
      maxScore: 600,
      timeTaken: 60 - this.timeLeft,
      perfect: this.lives === 3 && this.score >= 500,
    };

    const { width, height } = this.scale;
    this.add.rectangle(width / 2, height / 2, width, height, 0x0a0b1e, 0.85);

    const resultText = success ? '🏆 BUDGET MASTERED!' : '⚠️ OVERSPENT!';
    this.add.text(width / 2, height / 2, resultText, {
      fontFamily: '"Orbitron", monospace',
      fontSize: '32px',
      color: success ? '#ec4899' : '#ff2d78',
    }).setOrigin(0.5);

    this.time.delayedCall(1500, () => {
      GameEvents.emit(EVENTS.MISSION_COMPLETE, payload);
    });
  }
}
