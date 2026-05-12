import Phaser from 'phaser';
import { GameEvents, EVENTS, MissionCompletePayload } from '../EventBridge';

interface Block {
  container: Phaser.GameObjects.Container;
  isLinked: boolean;
  count: number;
}

export default class BlockchainScene extends Phaser.Scene {
  private currentBlock: Block | null = null;
  private linkedBlocks: Block[] = [];
  private score = 0;
  private timeLeft = 60;
  private timerEvent!: Phaser.Time.TimerEvent;
  private missionOver = false;
  private readonly MISSION_ID = 8;

  private scoreText!: Phaser.GameObjects.Text;
  private timerText!: Phaser.GameObjects.Text;
  private zoeCoach!: Phaser.GameObjects.Container;
  private playerPaddle!: Phaser.GameObjects.Rectangle;

  constructor() {
    super({ key: 'BlockchainScene' });
  }

  preload() {
    this.load.image('blockchain-bg', '/missions/blockchain-bg.png');
    this.load.image('zoe-head', '/characters/Zoe.png');
  }

  create() {
    const { width, height } = this.scale;

    // Background
    const bg = this.add.image(width / 2, height / 2, 'blockchain-bg');
    bg.setDisplaySize(width, height).setAlpha(0.2);
    this.add.rectangle(width / 2, height / 2, width, height, 0x0a0b1e, 0.85);

    // Grid Floor
    const grid = this.add.grid(width / 2, height - 100, width, 200, 40, 40, 0x00f5ff, 0.05);
    
    // HUD
    this.scoreText = this.add.text(40, 40, 'BLOCKS SECURED: 0', { fontFamily: 'Orbitron', fontSize: '18px', color: '#ffffff' });
    this.timerText = this.add.text(width - 40, 40, '⏱ 60s', { fontFamily: 'Orbitron', fontSize: '18px', color: '#ffffff' }).setOrigin(1, 0.5);

    // Player Paddle (Collection)
    this.playerPaddle = this.add.rectangle(width / 2, height - 150, 150, 10, 0x00f5ff, 1);
    this.add.text(width / 2, height - 150, 'DATA CATCHER', { fontFamily: 'Orbitron', fontSize: '8px', color: '#000000', fontStyle: 'bold' }).setOrigin(0.5);

    // Input
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
        this.playerPaddle.x = Phaser.Math.Clamp(pointer.x, 75, width - 75);
    });

    // Start
    this.createNewBlock();
    this.spawnTransactions();

    // Timer
    this.timerEvent = this.time.addEvent({ delay: 1000, callback: this.tickTimer, callbackScope: this, loop: true });

    this.createCoachBox(width, height);
    GameEvents.emit(EVENTS.GAME_READY, this.MISSION_ID);
  }

  private createNewBlock() {
    const { width, height } = this.scale;
    const x = width / 2;
    const y = height / 2 + 100;

    const container = this.add.container(x, y);
    const box = this.add.rectangle(0, 0, 200, 80, 0x1e293b, 1).setStrokeStyle(2, 0x00f5ff, 0.3);
    const label = this.add.text(0, 0, 'EMPTY BLOCK', { fontFamily: 'Orbitron', fontSize: '10px', color: '#475569' }).setOrigin(0.5);
    
    container.add([box, label]);
    this.currentBlock = { container, isLinked: false, count: 0 };
  }

  private spawnTransactions() {
    this.time.addEvent({
        delay: 1500,
        callback: () => {
            if (this.missionOver) return;
            const { width, height } = this.scale;
            const x = Phaser.Math.Between(100, width - 100);
            
            const tx = this.add.container(x, -50);
            const box = this.add.rectangle(0, 0, 60, 40, 0x00f5ff, 0.2).setStrokeStyle(2, 0x00f5ff);
            const emoji = this.add.text(0, 0, '🔗', { fontSize: '20px' }).setOrigin(0.5);
            tx.add([box, emoji]);

            this.tweens.add({
                targets: tx,
                y: height + 100,
                duration: 4000,
                onUpdate: () => {
                    if (this.missionOver || !this.currentBlock) return;
                    const dist = Phaser.Math.Distance.Between(tx.x, tx.y, this.playerPaddle.x, this.playerPaddle.y);
                    if (dist < 40) {
                        this.addTransactionToBlock(tx);
                    }
                },
                onComplete: () => tx.destroy()
            });
        },
        loop: true
    });
  }

  private addTransactionToBlock(tx: Phaser.GameObjects.Container) {
    if (!this.currentBlock || this.currentBlock.count >= 4) return;
    
    tx.destroy();
    this.currentBlock.count++;
    
    const label = this.currentBlock.container.list[1] as Phaser.GameObjects.Text;
    const blockRect = this.currentBlock.container.list[0] as Phaser.GameObjects.Rectangle;

    label.setText(`TRANSACTIONS: ${this.currentBlock.count}/4`);
    label.setColor('#ffffff');
    blockRect.setAlpha(0.6);

    if (this.currentBlock.count >= 4) {
        this.showLinkingAction();
    }
  }

  private showLinkingAction() {
    const { width, height } = this.scale;
    const label = this.currentBlock!.container.list[1] as Phaser.GameObjects.Text;
    label.setText('LINKING REQUIRED!');
    label.setColor('#ffd700');

    // Create a "Glow Key" that the player must drag to the block
    const key = this.add.container(width - 100, height / 2);
    const keyBody = this.add.circle(0, 0, 30, 0xffd700, 0.3).setStrokeStyle(2, 0xffd700);
    const keyIcon = this.add.text(0, 0, '🔐', { fontSize: '24px' }).setOrigin(0.5);
    key.add([keyBody, keyIcon]);

    keyBody.setInteractive({ draggable: true, useHandCursor: true });
    
    keyBody.on('drag', (pointer: any) => {
        key.x = pointer.x;
        key.y = pointer.y;
    });

    keyBody.on('dragend', () => {
        const dist = Phaser.Math.Distance.Between(key.x, key.y, this.currentBlock!.container.x, this.currentBlock!.container.y);
        if (dist < 100) {
            this.linkBlock(key);
        } else {
            this.tweens.add({ targets: key, x: width - 100, y: height / 2, duration: 300 });
        }
    });
  }

  private linkBlock(key: Phaser.GameObjects.Container) {
    key.destroy();
    this.score++;
    this.scoreText.setText(`BLOCKS SECURED: ${this.score}`);
    
    const block = this.currentBlock!;
    block.isLinked = true;
    (block.container.list[0] as Phaser.GameObjects.Rectangle).setStrokeStyle(4, 0x00ff88);
    (block.container.list[1] as Phaser.GameObjects.Text).setText('IMMUTABLE');
    (block.container.list[1] as Phaser.GameObjects.Text).setColor('#00ff88');

    this.showFeedback('🔗 BLOCK LINKED & SECURED!', 0x00ff88, block.container.x, block.container.y);

    // Slide the block to the "Chain" list and make a new one
    this.linkedBlocks.push(block);
    this.tweens.add({
        targets: block.container,
        x: 100 + (this.linkedBlocks.length * 40),
        y: 100,
        scale: 0.4,
        duration: 800,
        ease: 'Cubic.easeOut'
    });

    this.createNewBlock();
  }

  private createCoachBox(width: number, height: number) {
    this.zoeCoach = this.add.container(width - 150, height - 120);
    const bg = this.add.rectangle(0, 0, 240, 80, 0x000000, 0.6);
    bg.setStrokeStyle(1, 0x00f5ff, 0.5);
    const zoe = this.add.image(-80, 0, 'zoe-head').setDisplaySize(60, 60);
    const tip = this.add.text(10, 0, "Zoe: Group 4 transactions into a block, then lock it with the key to build the chain!", {
      fontFamily: 'Inter', fontSize: '10px', color: '#00f5ff', wordWrap: { width: 140 }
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
    if (this.timeLeft <= 0) this.completeMission(this.score >= 3);
  }

  private completeMission(success: boolean) {
    if (this.missionOver) return;
    this.missionOver = true;
    this.timerEvent.remove();

    const payload: MissionCompletePayload = {
      missionId: this.MISSION_ID,
      score: this.score * 100,
      maxScore: 800,
      timeTaken: 60 - this.timeLeft,
      perfect: this.score >= 5,
    };

    const { width, height } = this.scale;
    this.add.rectangle(width / 2, height / 2, width, height, 0x0a0b1e, 0.95);

    const resultText = success ? '🏆 BLOCKCHAIN SECURED!' : '⚠️ CHAIN BROKEN';
    this.add.text(width / 2, height / 2, resultText, { fontFamily: 'Orbitron', fontSize: '32px', color: success ? '#00f5ff' : '#ff2d78' }).setOrigin(0.5);
    
    this.time.delayedCall(1500, () => {
      GameEvents.emit(EVENTS.MISSION_COMPLETE, payload);
    });
  }
}
