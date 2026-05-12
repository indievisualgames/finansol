import Phaser from 'phaser';
import { GameEvents, EVENTS, MissionCompletePayload } from '../EventBridge';

interface NftCard {
  container: Phaser.GameObjects.Container;
  isFake: boolean;
  found: boolean;
  fakeReason: string;
}

export default class MarketplaceScene extends Phaser.Scene {
  private cards: NftCard[] = [];
  private score = 0;
  private mistakes = 0;
  private maxMistakes = 3;
  private timeLeft = 45;
  private timerEvent!: Phaser.Time.TimerEvent;
  private scoreText!: Phaser.GameObjects.Text;
  private timerText!: Phaser.GameObjects.Text;
  private mistakesText!: Phaser.GameObjects.Text;
  private readonly MISSION_ID = 1;
  private readonly FAKES_TO_FIND = 3;
  private fakesFound = 0;
  private missionOver = false;
  private particles!: Phaser.GameObjects.Particles.ParticleEmitter;

  constructor() {
    super({ key: 'MarketplaceScene' });
  }

  preload() {
    this.load.image('marketplace-bg', '/missions/marketplace-bg.png');
  }

  create() {
    const { width, height } = this.scale;

    // Background
    const bg = this.add.image(width / 2, height / 2, 'marketplace-bg');
    bg.setDisplaySize(width, height);
    bg.setAlpha(0.6);

    // Dark overlay for readability
    this.add.rectangle(width / 2, height / 2, width, height, 0x0a0e1a, 0.5);

    this.add
      .text(width / 2, 30, '🔍 SPOT THE FAKE NFTs', {
        fontFamily: '"Orbitron", monospace',
        fontSize: '18px',
        color: '#b44fff',
        stroke: '#0a0e1a',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    // HUD
    this.scoreText = this.add
      .text(25, 60, `Fakes Found: 0 / ${this.FAKES_TO_FIND}`, {
        fontFamily: '"Orbitron", monospace',
        fontSize: '13px',
        color: '#00f5ff',
      });

    this.timerText = this.add
      .text(width - 25, 60, `⏱ 45s`, {
        fontFamily: '"Orbitron", monospace',
        fontSize: '13px',
        color: '#ffd700',
      })
      .setOrigin(1, 0);

    this.mistakesText = this.add
      .text(width / 2, 60, `❌ Mistakes: 0 / ${this.maxMistakes}`, {
        fontFamily: '"Orbitron", monospace',
        fontSize: '12px',
        color: '#ff2d78',
      })
      .setOrigin(0.5, 0);

    // Create NFT cards
    this.createNftCards();

    // Instruction toast
    this.showInstruction(width, height);

    // Start timer
    this.timerEvent = this.time.addEvent({
      delay: 1000,
      callback: this.tickTimer,
      callbackScope: this,
      loop: true,
    });

    GameEvents.emit(EVENTS.GAME_READY, this.MISSION_ID);
  }

  private showInstruction(width: number, height: number) {
    const box = this.add.rectangle(width / 2, height - 40, 500, 36, 0x1a2235, 0.9);
    box.setStrokeStyle(1, 0xb44fff);
    const txt = this.add
      .text(width / 2, height - 40, '💡 Click on FAKE NFTs to flag them. Avoid real ones!', {
        fontFamily: '"Inter", sans-serif',
        fontSize: '12px',
        color: '#e2e8f0',
      })
      .setOrigin(0.5);

    this.tweens.add({
      targets: [box, txt],
      alpha: 0,
      delay: 3500,
      duration: 600,
    });
  }

  private createNftCards() {
    const { width, height } = this.scale;

    // 6 cards: 3 fake, 3 real
    const cardData = [
      { name: 'CryptoApe #4201', price: '◎ 0.5', creator: '7xKp...fQ3R', isFake: false, image: '🦍', rarity: 'Common' },
      { name: 'DeadPixel #0001', price: '◎ 9999', creator: 'deadpixeI.io', isFake: true, fakeReason: 'Suspicious creator domain (capital I instead of l)' },
      { name: 'SolPunk #1337', price: '◎ 12', creator: '9mNz...aB2K', isFake: false, image: '👾', rarity: 'Rare' },
      { name: 'MoonBunny #55', price: '◎ 0.001', creator: 'free-nft-airdrop.sol', isFake: true, fakeReason: 'Price too low — airdrop scam domain' },
      { name: 'GlitchBot #72', price: '◎ 3.2', creator: '3pRa...cD8W', isFake: false, image: '🤖', rarity: 'Uncommon' },
      { name: 'DiamondApe #420', price: '◎ 50000', creator: '1111...1111', isFake: true, fakeReason: 'Unrealistic price & suspicious all-1s address' },
    ];

    // Shuffle and layout in 2 rows × 3 cols
    const shuffled = [...cardData].sort(() => Math.random() - 0.5);
    const cols = 3;
    const rows = 2;
    const cardW = 200;
    const cardH = 180;
    const startX = (width - cols * cardW - (cols - 1) * 20) / 2 + cardW / 2;
    const startY = 120;

    shuffled.forEach((data, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = startX + col * (cardW + 20);
      const y = startY + row * (cardH + 20);

      this.createCard(x, y, cardW, cardH, data);
    });
  }

  private createCard(
    x: number,
    y: number,
    w: number,
    h: number,
    data: any
  ) {
    const container = this.add.container(x, y);

    // Card bg
    const bg = this.add.rectangle(0, 0, w, h, 0x111827, 1);
    bg.setStrokeStyle(1, 0x1a2235);

    // NFT image area
    const imgBg = this.add.rectangle(0, -40, w - 20, 90, 0x0a0e1a, 1);
    const emoji = this.add
      .text(0, -40, data.image ?? '🖼', { fontSize: '36px' })
      .setOrigin(0.5);

    // Card info
    const nameText = this.add
      .text(0, 20, data.name, {
        fontFamily: '"Orbitron", monospace',
        fontSize: '11px',
        color: '#e2e8f0',
        wordWrap: { width: w - 20 },
      })
      .setOrigin(0.5);

    const priceText = this.add
      .text(-w / 2 + 10, 40, data.price, {
        fontFamily: '"Inter", sans-serif',
        fontSize: '12px',
        color: '#ffd700',
      });

    const creatorText = this.add
      .text(0, 58, `by ${data.creator}`, {
        fontFamily: '"Inter", sans-serif',
        fontSize: '9px',
        color: '#6b7280',
        wordWrap: { width: w - 20 },
      })
      .setOrigin(0.5);

    container.add([bg, imgBg, emoji, nameText, priceText, creatorText]);

    // Make interactive
    bg.setInteractive({ useHandCursor: true });
    bg.on('pointerover', () => {
      bg.setStrokeStyle(2, 0xb44fff);
      this.tweens.add({ targets: container, scaleX: 1.03, scaleY: 1.03, duration: 120 });
    });
    bg.on('pointerout', () => {
      if (!this.cards[this.cards.length - 1]?.found) {
        bg.setStrokeStyle(1, 0x1a2235);
      }
      this.tweens.add({ targets: container, scaleX: 1, scaleY: 1, duration: 120 });
    });

    const card: NftCard = {
      container,
      isFake: data.isFake,
      found: false,
      fakeReason: data.fakeReason ?? '',
    };

    bg.on('pointerdown', () => this.onCardClick(card, bg, data));
    this.cards.push(card);
  }

  private onCardClick(card: NftCard, bg: Phaser.GameObjects.Rectangle, data: any) {
    if (card.found || this.missionOver) return;

    if (card.isFake) {
      card.found = true;
      this.fakesFound++;
      this.score += 100;

      // Visual feedback — mark as found
      bg.setFillStyle(0x1a1a0a);
      bg.setStrokeStyle(2, 0x00ff88);
      const { width } = this.scale;
      this.showToast(`✅ FAKE FOUND! ${data.fakeReason}`, 0x00f5ff, width / 2, 80);
      this.spawnSuccessParticles(card.container.x, card.container.y);

      this.scoreText.setText(`Fakes Found: ${this.fakesFound} / ${this.FAKES_TO_FIND}`);
      GameEvents.emit(EVENTS.FLAG_FOUND, { missionId: this.MISSION_ID, score: this.score });

      if (this.fakesFound >= this.FAKES_TO_FIND) {
        this.time.delayedCall(500, () => this.completeMission(true));
      }
    } else {
      // Wrong click
      this.mistakes++;
      this.tweens.add({
        targets: card.container,
        x: card.container.x - 8,
        duration: 60,
        yoyo: true,
        repeat: 3,
      });
      bg.setStrokeStyle(2, 0xff2d78);
      this.time.delayedCall(600, () => bg.setStrokeStyle(1, 0x1a2235));

      const { width } = this.scale;
      this.showToast(`❌ That's a real NFT! -1 Life`, 0xff2d78, width / 2, 80);
      this.mistakesText.setText(`❌ Mistakes: ${this.mistakes} / ${this.maxMistakes}`);

      if (this.mistakes >= this.maxMistakes) {
        this.time.delayedCall(300, () => this.completeMission(false));
      }
    }
  }

  private spawnSuccessParticles(x: number, y: number) {
    const colors = [0xb44fff, 0x00f5ff, 0xffd700];
    colors.forEach((color, i) => {
      this.time.delayedCall(i * 60, () => {
        const circle = this.add.circle(x, y, 6, color, 1);
        this.tweens.add({
          targets: circle,
          x: x + Phaser.Math.Between(-80, 80),
          y: y + Phaser.Math.Between(-80, 80),
          alpha: 0,
          scaleX: 0.1,
          scaleY: 0.1,
          duration: 700,
          ease: 'Power2',
          onComplete: () => circle.destroy(),
        });
      });
    });
  }

  private showToast(message: string, color: number, x: number, y: number) {
    const { width } = this.scale;
    const box = this.add.rectangle(x, y, Math.min(message.length * 7 + 20, width - 40), 32, 0x0a0e1a, 0.95);
    box.setStrokeStyle(1, color);
    const text = this.add
      .text(x, y, message, {
        fontFamily: '"Inter", sans-serif',
        fontSize: '11px',
        color: `#${color.toString(16).padStart(6, '0')}`,
      })
      .setOrigin(0.5);

    this.tweens.add({
      targets: [box, text],
      y: y - 20,
      alpha: 0,
      duration: 1800,
      delay: 800,
      ease: 'Power1',
      onComplete: () => { box.destroy(); text.destroy(); },
    });
  }

  private tickTimer() {
    if (this.missionOver) return;
    this.timeLeft--;
    this.timerText.setText(`⏱ ${this.timeLeft}s`);

    if (this.timeLeft <= 10) {
      this.timerText.setColor('#ff2d78');
    }

    GameEvents.emit(EVENTS.TIMER_TICK, this.timeLeft);

    if (this.timeLeft <= 0) {
      this.completeMission(this.fakesFound >= this.FAKES_TO_FIND);
    }
  }

  private completeMission(success: boolean) {
    if (this.missionOver) return;
    this.missionOver = true;
    this.timerEvent.remove();

    const payload: MissionCompletePayload = {
      missionId: this.MISSION_ID,
      score: this.score,
      maxScore: 300,
      timeTaken: 45 - this.timeLeft,
      perfect: this.fakesFound === this.FAKES_TO_FIND && this.mistakes === 0,
    };

    const { width, height } = this.scale;
    const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x0a0e1a, 0.85);
    overlay.setInteractive();

    const resultText = success
      ? '🎉 MISSION COMPLETE!\nAll fakes identified!'
      : `⚠️ MISSION FAILED\n${this.fakesFound}/${this.FAKES_TO_FIND} fakes found`;

    this.add
      .text(width / 2, height / 2 - 20, resultText, {
        fontFamily: '"Orbitron", monospace',
        fontSize: '20px',
        color: success ? '#00f5ff' : '#ff2d78',
        align: 'center',
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, height / 2 + 40, `Score: ${this.score} / 300`, {
        fontFamily: '"Orbitron", monospace',
        fontSize: '14px',
        color: '#ffd700',
      })
      .setOrigin(0.5);

    this.time.delayedCall(1200, () => {
      GameEvents.emit(EVENTS.MISSION_COMPLETE, payload);
    });
  }
}
