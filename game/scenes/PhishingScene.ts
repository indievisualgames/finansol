import Phaser from 'phaser';
import { GameEvents, EVENTS, MissionCompletePayload } from '../EventBridge';

interface LinkItem {
  text: string;
  isPhishing: boolean;
  hint: string;
  container?: Phaser.GameObjects.Container;
  dragging?: boolean;
}

export default class PhishingScene extends Phaser.Scene {
  private items: LinkItem[] = [];
  private currentItemIndex = 0;
  private score = 0;
  private timeLeft = 60;
  private timerEvent!: Phaser.Time.TimerEvent;
  private activeCard?: Phaser.GameObjects.Container;
  private safeZone?: Phaser.GameObjects.Rectangle;
  private scamZone?: Phaser.GameObjects.Rectangle;
  private hintText?: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private timerText!: Phaser.GameObjects.Text;
  private progressText!: Phaser.GameObjects.Text;
  private missionOver = false;
  private readonly MISSION_ID = 2;
  private readonly TOTAL_ITEMS = 8;
  private itemsJudged = 0;
  private startX = 0;
  private startY = 0;
  private dragTarget?: Phaser.GameObjects.Container;

  constructor() {
    super({ key: 'PhishingScene' });
  }

  preload() {
    this.load.image('phishing-bg', '/missions/phishing-bg.png');
  }

  create() {
    const { width, height } = this.scale;
    this.startX = width / 2;
    this.startY = height / 2 - 30;

    // Background
    const bg = this.add.image(width / 2, height / 2, 'phishing-bg');
    bg.setDisplaySize(width, height);
    bg.setAlpha(0.5);
    this.add.rectangle(width / 2, height / 2, width, height, 0x0a0e1a, 0.55);

    // Title
    this.add
      .text(width / 2, 30, '🎣 DETECT PHISHING ATTACKS', {
        fontFamily: '"Orbitron", monospace',
        fontSize: '20px',
        color: '#00f5ff',
        stroke: '#0a0e1a',
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    // HUD
    this.scoreText = this.add.text(25, 60, `Score: 0`, {
      fontFamily: '"Orbitron", monospace',
      fontSize: '15px',
      color: '#ffd700',
    });
    this.timerText = this.add
      .text(width - 25, 60, `⏱ 60s`, {
        fontFamily: '"Orbitron", monospace',
        fontSize: '15px',
        color: '#ffd700',
      })
      .setOrigin(1, 0);
    this.progressText = this.add
      .text(width / 2, 60, `0 / ${this.TOTAL_ITEMS}`, {
        fontFamily: '"Orbitron", monospace',
        fontSize: '14px',
        color: '#b44fff',
      })
      .setOrigin(0.5, 0);

    // Drop zones
    this.createDropZones(width, height);

    // Build link items
    this.items = this.buildItems();

    // Show instruction
    this.showInstruction(width, height);

    // Timer
    this.timerEvent = this.time.addEvent({
      delay: 1000,
      callback: this.tickTimer,
      callbackScope: this,
      loop: true,
    });

    // Show first item after short delay
    this.time.delayedCall(1200, () => this.showNextItem());

    GameEvents.emit(EVENTS.GAME_READY, this.MISSION_ID);
  }

  private createDropZones(width: number, height: number) {
    const zoneY = height - 80;
    const zoneW = 220;
    const zoneH = 80;

    // SAFE zone (left)
    this.safeZone = this.add.rectangle(width / 4, zoneY, zoneW, zoneH, 0x003322, 1);
    this.safeZone.setStrokeStyle(3, 0x00f5ff);
    this.add
      .text(width / 4, zoneY, '✅ SAFE', {
        fontFamily: '"Orbitron", monospace',
        fontSize: '18px',
        color: '#00f5ff',
      })
      .setOrigin(0.5);

    // SCAM zone (right)
    this.scamZone = this.add.rectangle((width * 3) / 4, zoneY, zoneW, zoneH, 0x330000, 1);
    this.scamZone.setStrokeStyle(3, 0xff2d78);
    this.add
      .text((width * 3) / 4, zoneY, '🚫 SCAM', {
        fontFamily: '"Orbitron", monospace',
        fontSize: '18px',
        color: '#ff2d78',
      })
      .setOrigin(0.5);
  }

  private buildItems(): LinkItem[] {
    const allItems: LinkItem[] = [
      { text: 'phantom-airdrop.xyz/claim', isPhishing: true, hint: 'Fake domain mimicking Phantom wallet' },
      { text: 'solana.com/staking', isPhishing: false, hint: 'Official Solana staking page' },
      { text: 'sol-nft-free-mint.ru', isPhishing: true, hint: 'Suspicious TLD + "free" offer' },
      { text: 'magiceden.io/marketplace', isPhishing: false, hint: 'Legitimate NFT marketplace' },
      { text: 'phantomwallet.io/connect', isPhishing: true, hint: 'Not the real phantom.app domain' },
      { text: 'explorer.solana.com/tx/...', isPhishing: false, hint: 'Official Solana block explorer' },
      { text: 'free-solana-airdrop.com', isPhishing: true, hint: 'No legit protocol gives free SOL via link' },
      { text: 'jito.network/staking', isPhishing: false, hint: 'Legit Jito liquid staking protocol' },
    ];
    return allItems.sort(() => Math.random() - 0.5);
  }

  private showInstruction(width: number, height: number) {
    const box = this.add.rectangle(width / 2, height / 2 + 100, 500, 36, 0x1a2235, 0.9);
    box.setStrokeStyle(1, 0x00f5ff);
    const txt = this.add
      .text(width / 2, height / 2 + 100, '💡 Drag wallet links to SAFE ✅ or SCAM 🚫 bins', {
        fontFamily: '"Inter", sans-serif',
        fontSize: '12px',
        color: '#e2e8f0',
      })
      .setOrigin(0.5);
    this.tweens.add({ targets: [box, txt], alpha: 0, delay: 3000, duration: 600 });
  }

  private showNextItem() {
    if (this.missionOver || this.currentItemIndex >= this.items.length) return;

    const { width, height } = this.scale;
    const item = this.items[this.currentItemIndex];
    const cx = width / 2;
    const cy = height / 2 - 30;

    const cardW = 380;
    const cardH = 110;

    const container = this.add.container(cx, cy);
    container.setAlpha(0);

    const bg = this.add.rectangle(0, 0, cardW, cardH, 0x111827, 1);
    bg.setStrokeStyle(1.5, 0xb44fff);
    bg.setAlpha(0.95);

    const urlText = this.add
      .text(0, -18, `🔗 ${item.text}`, {
        fontFamily: '"Courier New", monospace',
        fontSize: '16px',
        color: '#e2e8f0',
        wordWrap: { width: cardW - 30 },
        align: 'center',
      })
      .setOrigin(0.5);

    const grabText = this.add
      .text(0, 28, '↕ Drag to sort', {
        fontFamily: '"Inter", sans-serif',
        fontSize: '12px',
        color: '#6b7280',
      })
      .setOrigin(0.5);

    container.add([bg, urlText, grabText]);
    this.activeCard = container;
    item.container = container;

    this.tweens.add({ targets: container, alpha: 1, y: cy, duration: 300 });

    // Make draggable
    bg.setInteractive({ useHandCursor: true, draggable: true });

    let dragOffsetX = 0;
    let dragOffsetY = 0;

    bg.on('dragstart', (pointer: Phaser.Input.Pointer) => {
      // Calculate how far the mouse is from the container's center
      dragOffsetX = container.x - pointer.worldX;
      dragOffsetY = container.y - pointer.worldY;
      
      // Visual pop
      this.tweens.add({
        targets: container,
        scaleX: 1.05,
        scaleY: 1.05,
        duration: 100
      });
    });

    bg.on('drag', (pointer: Phaser.Input.Pointer) => {
      // Maintain the relative distance between mouse and container center
      container.setPosition(pointer.worldX + dragOffsetX, pointer.worldY + dragOffsetY);
    });

    bg.on('dragend', () => {
      this.tweens.add({
        targets: container,
        scaleX: 1,
        scaleY: 1,
        duration: 100
      });
      this.handleDrop(item, container, cx, cy);
    });

    // Hint text
    if (this.hintText) this.hintText.destroy();
    this.hintText = this.add
      .text(cx, cy - 65, `⚠️ ${item.hint}`, {
        fontFamily: '"Inter", sans-serif',
        fontSize: '11px',
        color: '#6b7280',
        align: 'center',
        wordWrap: { width: 400 },
      })
      .setOrigin(0.5)
      .setAlpha(0);
  }

  private handleDrop(
    item: LinkItem,
    container: Phaser.GameObjects.Container,
    originX: number,
    originY: number
  ) {
    const { width, height } = this.scale;
    const zoneY = height - 80;

    const droppedInSafe =
      Math.abs(container.x - width / 4) < 140 && Math.abs(container.y - zoneY) < 80;
    const droppedInScam =
      Math.abs(container.x - (width * 3) / 4) < 140 && Math.abs(container.y - zoneY) < 80;

    if (!droppedInSafe && !droppedInScam) {
      // Snap back
      this.tweens.add({ targets: container, x: originX, y: originY, duration: 200, ease: 'Back.easeOut' });
      return;
    }

    this.itemsJudged++;
    this.currentItemIndex++;

    const correct =
      (droppedInSafe && !item.isPhishing) || (droppedInScam && item.isPhishing);

    if (correct) {
      this.score += 100;
      this.scoreText.setText(`Score: ${this.score}`);
      this.showResult(container.x, container.y, true, item.hint);
    } else {
      this.showResult(container.x, container.y, false, item.hint);
    }

    this.progressText.setText(`${this.currentItemIndex} / ${this.TOTAL_ITEMS}`);

    this.tweens.add({
      targets: container,
      alpha: 0,
      scaleX: 0.8,
      scaleY: 0.8,
      duration: 300,
      onComplete: () => {
        container.destroy();
        if (this.currentItemIndex >= this.items.length) {
          this.time.delayedCall(400, () => this.completeMission());
        } else {
          this.time.delayedCall(300, () => this.showNextItem());
        }
      },
    });
  }

  private showResult(x: number, y: number, correct: boolean, reason: string) {
    const { width } = this.scale;
    const color = correct ? '#00f5ff' : '#ff2d78';
    const icon = correct ? '✅ CORRECT!' : '❌ WRONG!';
    const resultBox = this.add.rectangle(width / 2, 82, 420, 32, 0x0a0e1a, 0.9);
    resultBox.setStrokeStyle(1, correct ? 0x00f5ff : 0xff2d78);
    const resultText = this.add
      .text(width / 2, 82, `${icon} ${reason}`, {
        fontFamily: '"Inter", sans-serif',
        fontSize: '11px',
        color,
        wordWrap: { width: 400 },
        align: 'center',
      })
      .setOrigin(0.5);

    this.tweens.add({
      targets: [resultBox, resultText],
      alpha: 0,
      delay: 1500,
      duration: 400,
      onComplete: () => { resultBox.destroy(); resultText.destroy(); },
    });
  }

  private tickTimer() {
    if (this.missionOver) return;
    this.timeLeft--;
    this.timerText.setText(`⏱ ${this.timeLeft}s`);
    if (this.timeLeft <= 10) this.timerText.setColor('#ff2d78');
    GameEvents.emit(EVENTS.TIMER_TICK, this.timeLeft);
    if (this.timeLeft <= 0) this.completeMission();
  }

  private completeMission() {
    if (this.missionOver) return;
    this.missionOver = true;
    this.timerEvent.remove();

    const payload: MissionCompletePayload = {
      missionId: this.MISSION_ID,
      score: this.score,
      maxScore: this.TOTAL_ITEMS * 100,
      timeTaken: 60 - this.timeLeft,
      perfect: this.score === this.TOTAL_ITEMS * 100,
    };

    const { width, height } = this.scale;
    this.add.rectangle(width / 2, height / 2, width, height, 0x0a0e1a, 0.85).setInteractive();

    const pct = Math.round((this.score / (this.TOTAL_ITEMS * 100)) * 100);
    this.add
      .text(width / 2, height / 2 - 20, `🎉 MISSION COMPLETE!\n${pct}% accuracy`, {
        fontFamily: '"Orbitron", monospace',
        fontSize: '20px',
        color: '#00f5ff',
        align: 'center',
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, height / 2 + 40, `Score: ${this.score} / ${this.TOTAL_ITEMS * 100}`, {
        fontFamily: '"Orbitron", monospace',
        fontSize: '14px',
        color: '#ffd700',
      })
      .setOrigin(0.5);

    this.time.delayedCall(1200, () => GameEvents.emit(EVENTS.MISSION_COMPLETE, payload));
  }
}
