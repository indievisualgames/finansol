import Phaser from 'phaser';
import { GameEvents, EVENTS, MissionCompletePayload } from '../EventBridge';

export default class DigitizerScene extends Phaser.Scene {
  private physicalItems: { id: string, name: string, emoji: string, value: number }[] = [
    { id: 'gold', name: 'Gold', emoji: '💰', value: 100 },
    { id: 'coin', name: 'Silver', emoji: '🪙', value: 10 },
    { id: 'cash', name: 'Paper', emoji: '💵', value: 50 }
  ];

  private score = 0;
  private syncProgress = 0;
  private timeLeft = 60;
  private timerEvent!: Phaser.Time.TimerEvent;
  private bugEvent!: Phaser.Time.TimerEvent;
  private missionOver = false;
  private readonly MISSION_ID = 7;

  private scoreText!: Phaser.GameObjects.Text;
  private progressText!: Phaser.GameObjects.Text;
  private timerText!: Phaser.GameObjects.Text;
  private zoeCoach!: Phaser.GameObjects.Container;
  private progressBar!: Phaser.GameObjects.Rectangle;

  constructor() {
    super({ key: 'DigitizerScene' });
  }

  preload() {
    this.load.image('digitizer-bg', '/missions/digitizer-bg.png');
    this.load.image('zoe-head', '/characters/Zoe.png');
  }

  create() {
    const { width, height } = this.scale;

    // Background
    const bg = this.add.image(width / 2, height / 2, 'digitizer-bg');
    bg.setDisplaySize(width, height).setAlpha(0.2);
    this.add.rectangle(width / 2, height / 2, width, height, 0x0a0b1e, 0.8);

    // Layout
    this.add.text(100, 120, 'PHYSICAL VAULT', { fontFamily: 'Orbitron', fontSize: '14px', color: '#6b7280' });
    this.add.text(width - 250, 120, 'DIGITAL ECONOMY', { fontFamily: 'Orbitron', fontSize: '14px', color: '#8b5cf6' });

    // Digitizer Machine (Center)
    const machine = this.add.container(width / 2, height / 2);
    const machineBody = this.add.rectangle(0, 0, 160, 200, 0x1e293b, 1);
    machineBody.setStrokeStyle(4, 0x8b5cf6);
    const core = this.add.circle(0, 0, 40, 0x8b5cf6, 0.2);
    this.add.tween({
        targets: core,
        scale: 1.2,
        alpha: 0.5,
        duration: 1000,
        yoyo: true,
        repeat: -1
    });
    machine.add([machineBody, core]);

    // HUD
    this.scoreText = this.add.text(40, 40, 'SYNCED: 0 FQ', { fontFamily: 'Orbitron', fontSize: '18px', color: '#ffffff' });
    this.timerText = this.add.text(width - 40, 40, '⏱ 60s', { fontFamily: 'Orbitron', fontSize: '18px', color: '#ffffff' }).setOrigin(1, 0.5);

    // Progress Bar
    this.add.text(width / 2, height - 80, 'SYSTEM SYNC PROGRESS', { fontFamily: 'Orbitron', fontSize: '10px', color: '#8b5cf6' }).setOrigin(0.5);
    this.progressBar = this.add.rectangle(width / 2 - 150, height - 50, 0, 10, 0x8b5cf6).setOrigin(0, 0.5);
    this.add.rectangle(width / 2, height - 50, 300, 10, 0xffffff, 0.1).setStrokeStyle(1, 0x8b5cf6, 0.3);

    // Spawn Physical Items
    this.spawnPhysicalItems(width, height);

    // Timer
    this.timerEvent = this.time.addEvent({ delay: 1000, callback: this.tickTimer, callbackScope: this, loop: true });
    
    // Bug Spawner
    this.bugEvent = this.time.addEvent({ delay: 4000, callback: this.spawnBug, callbackScope: this, loop: true });

    this.createCoachBox(width, height);
    GameEvents.emit(EVENTS.GAME_READY, this.MISSION_ID);
  }

  private spawnPhysicalItems(width: number, height: number) {
    this.physicalItems.forEach((item, i) => {
        const x = 150;
        const y = 200 + (i * 120);
        
        const container = this.add.container(x, y);
        const bg = this.add.circle(0, 0, 45, 0xffffff, 0.05).setStrokeStyle(1, 0xffffff, 0.1);
        const emoji = this.add.text(0, 0, item.emoji, { fontSize: '40px' }).setOrigin(0.5);
        const label = this.add.text(0, 60, item.name, { fontFamily: 'Orbitron', fontSize: '10px', color: '#94a3b8' }).setOrigin(0.5);
        
        container.add([bg, emoji, label]);
        bg.setInteractive({ draggable: true, useHandCursor: true });
        
        bg.on('drag', (pointer: any, dragX: number, dragY: number) => {
            container.x = pointer.x;
            container.y = pointer.y;
        });

        bg.on('dragend', (pointer: any) => {
            const dist = Phaser.Math.Distance.Between(container.x, container.y, width / 2, height / 2);
            if (dist < 100) {
                this.digitizeItem(item, container, x, y);
            } else {
                this.tweens.add({ targets: container, x, y, duration: 300, ease: 'Power2' });
            }
        });
    });
  }

  private digitizeItem(item: any, container: Phaser.GameObjects.Container, startX: number, startY: number) {
    // Animation: Shrink into machine
    this.tweens.add({
        targets: container,
        scale: 0,
        alpha: 0,
        duration: 500,
        onComplete: () => {
            this.score += item.value;
            this.syncProgress += 10;
            this.updateHUD();
            this.spawnDigitalParticles(container.x, container.y);
            
            // Respawn physical item
            container.setPosition(startX, startY);
            container.setScale(1);
            container.setAlpha(1);
            
            if (this.syncProgress >= 100) this.completeMission(true);
        }
    });
  }

  private spawnDigitalParticles(x: number, y: number) {
    const { width } = this.scale;
    for (let i = 0; i < 10; i++) {
        const p = this.add.rectangle(x, y, 4, 4, 0x8b5cf6);
        this.tweens.add({
            targets: p,
            x: width - 150 + Phaser.Math.Between(-50, 50),
            y: 300 + Phaser.Math.Between(-100, 100),
            alpha: 0,
            duration: 1000,
            ease: 'Cubic.easeOut',
            onComplete: () => p.destroy()
        });
    }
  }

  private spawnBug() {
    if (this.missionOver) return;
    const { width, height } = this.scale;
    const x = width - 150 + Phaser.Math.Between(-50, 50);
    const y = 300 + Phaser.Math.Between(-100, 100);

    const bug = this.add.text(x, y, '👾', { fontSize: '40px' }).setOrigin(0.5);
    bug.setInteractive({ useHandCursor: true });
    
    this.tweens.add({
        targets: bug,
        scale: 1.5,
        alpha: 0.5,
        duration: 500,
        yoyo: true,
        repeat: -1
    });

    // If bug isn't clicked in 3 seconds, it eats progress
    const timer = this.time.delayedCall(3000, () => {
        if (bug.active) {
            this.syncProgress = Math.max(0, this.syncProgress - 15);
            this.updateHUD();
            this.showFeedback('⚠️ SYNC ERROR: DATA CORRUPTED!', 0xff2d78, width / 2, height / 2);
            bug.destroy();
        }
    });

    bug.on('pointerdown', () => {
        this.score += 20;
        this.showFeedback('⚡ BUG ZAPPED!', 0x00f5ff, x, y);
        timer.remove();
        bug.destroy();
        this.updateHUD();
    });
  }

  private updateHUD() {
    this.scoreText.setText(`SYNCED: ${this.score} FQ`);
    this.tweens.add({
        targets: this.progressBar,
        width: (this.syncProgress / 100) * 300,
        duration: 300
    });
  }

  private createCoachBox(width: number, height: number) {
    this.zoeCoach = this.add.container(width - 150, height - 120);
    const bg = this.add.rectangle(0, 0, 240, 80, 0x000000, 0.6);
    bg.setStrokeStyle(1, 0x8b5cf6, 0.5);
    const zoe = this.add.image(-80, 0, 'zoe-head').setDisplaySize(60, 60);
    const tip = this.add.text(10, 0, "Zoe: Drag the heavy cash into my Digitizer! Watch out for bugs—they hate clean code!", {
      fontFamily: 'Inter', fontSize: '10px', color: '#8b5cf6', wordWrap: { width: 140 }
    }).setOrigin(0, 0.5);
    this.zoeCoach.add([bg, zoe, tip]);
  }

  private showFeedback(message: string, color: number, x: number, y: number) {
    const text = this.add.text(x, y, message, { fontFamily: 'Orbitron', fontSize: '14px', color: `#${color.toString(16).padStart(6, '0')}` }).setOrigin(0.5);
    this.tweens.add({ targets: text, y: y - 50, alpha: 0, duration: 1500, onComplete: () => text.destroy() });
  }

  private tickTimer() {
    if (this.missionOver) return;
    this.timeLeft--;
    this.timerText.setText(`⏱ ${this.timeLeft}s`);
    if (this.timeLeft <= 0) this.completeMission(this.syncProgress >= 80);
  }

  private completeMission(success: boolean) {
    if (this.missionOver) return;
    this.missionOver = true;
    this.timerEvent.remove();
    this.bugEvent.remove();

    const payload: MissionCompletePayload = {
      missionId: this.MISSION_ID,
      score: this.score,
      maxScore: 600,
      timeTaken: 60 - this.timeLeft,
      perfect: this.syncProgress >= 100 && this.timeLeft > 10,
    };

    const { width, height } = this.scale;
    this.add.rectangle(width / 2, height / 2, width, height, 0x0a0b1e, 0.9);

    const resultText = success ? '🏆 ECONOMY DIGITIZED!' : '⚠️ SYNC FAILED';
    this.add.text(width / 2, height / 2, resultText, { fontFamily: 'Orbitron', fontSize: '32px', color: success ? '#8b5cf6' : '#ff2d78' }).setOrigin(0.5);
    
    this.time.delayedCall(1500, () => {
      GameEvents.emit(EVENTS.MISSION_COMPLETE, payload);
    });
  }
}
