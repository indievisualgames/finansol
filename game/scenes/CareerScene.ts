import Phaser from 'phaser';
import { GameEvents, EVENTS, MissionCompletePayload } from '../EventBridge';

interface Ingredient {
  id: string;
  name: string;
  emoji: string;
}

interface Order {
  ingredients: { [key: string]: number };
  reward: number;
}

export default class CareerScene extends Phaser.Scene {
  private ingredients: Ingredient[] = [
    { id: 'egg', name: 'Egg', emoji: '🥚' },
    { id: 'flour', name: 'Flour', emoji: '🌾' },
    { id: 'sugar', name: 'Sugar', emoji: '🍬' },
    { id: 'milk', name: 'Milk', emoji: '🥛' }
  ];

  private currentOrder: Order | null = null;
  private collected: { [key: string]: number } = {};
  private score = 0;
  private timeLeft = 45;
  private timerEvent!: Phaser.Time.TimerEvent;
  private missionOver = false;
  private readonly MISSION_ID = 5;

  private orderText!: Phaser.GameObjects.Text;
  private collectedText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private timerText!: Phaser.GameObjects.Text;
  private jackCoach!: Phaser.GameObjects.Container;

  constructor() {
    super({ key: 'CareerScene' });
  }

  preload() {
    this.load.image('career-bg', '/missions/career-bg.png');
    this.load.image('jack-head', '/characters/Jack.png');
  }

  create() {
    const { width, height } = this.scale;

    // Background
    const bg = this.add.image(width / 2, height / 2, 'career-bg');
    bg.setDisplaySize(width, height).setAlpha(0.4);
    this.add.rectangle(width / 2, height / 2, width, height, 0x0a0b1e, 0.6);

    // Header
    this.add.text(width / 2, 40, "🥐 BAKER'S APPRENTICE", {
      fontFamily: '"Orbitron", monospace',
      fontSize: '24px',
      color: '#3b82f6',
    }).setOrigin(0.5);

    // HUD
    this.scoreText = this.add.text(40, 40, 'EARNINGS: 0 FQ', {
      fontFamily: '"Orbitron", monospace',
      fontSize: '18px',
      color: '#ffd700',
    });

    this.timerText = this.add.text(width - 40, 40, '⏱ 45s', {
      fontFamily: '"Orbitron", monospace',
      fontSize: '18px',
      color: '#ffffff',
    }).setOrigin(1, 0.5);

    // Order Board
    this.createOrderBoard(width, height);

    // Ingredient Spawner
    this.spawnIngredients(width, height);

    // Jack's Coaching
    this.createCoachBox(width, height);

    // Start
    this.newOrder();
    
    this.timerEvent = this.time.addEvent({
      delay: 1000,
      callback: this.tickTimer,
      callbackScope: this,
      loop: true
    });

    GameEvents.emit(EVENTS.GAME_READY, this.MISSION_ID);
  }

  private createOrderBoard(width: number, height: number) {
    const board = this.add.rectangle(width / 2, 140, 500, 100, 0x1e293b, 0.9);
    board.setStrokeStyle(2, 0x3b82f6);

    this.add.text(width / 2, 105, 'CURRENT ORDER', {
      fontFamily: '"Orbitron", monospace',
      fontSize: '10px',
      color: '#3b82f6',
    }).setOrigin(0.5);

    this.orderText = this.add.text(width / 2, 140, '', {
      fontFamily: '"Inter", sans-serif',
      fontSize: '20px',
      color: '#ffffff',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    this.collectedText = this.add.text(width / 2, 210, 'COLLECTED: ', {
      fontFamily: '"Inter", sans-serif',
      fontSize: '14px',
      color: '#94a3b8',
    }).setOrigin(0.5);
  }

  private newOrder() {
    const possibleIngredients = this.ingredients.slice(0, 3); // Start simple
    const orderIngredients: { [key: string]: number } = {};
    
    const numItems = Phaser.Math.Between(1, 2);
    for (let i = 0; i < numItems; i++) {
      const ing = possibleIngredients[Phaser.Math.Between(0, possibleIngredients.length - 1)];
      orderIngredients[ing.id] = Phaser.Math.Between(1, 3);
    }

    this.currentOrder = {
      ingredients: orderIngredients,
      reward: 50
    };
    
    this.collected = {};
    this.updateOrderDisplay();
  }

  private updateOrderDisplay() {
    if (!this.currentOrder) return;
    
    const text = Object.entries(this.currentOrder.ingredients)
      .map(([id, count]) => {
        const ing = this.ingredients.find(i => i.id === id);
        return `${count}x ${ing?.emoji} ${ing?.name}`;
      }).join('  +  ');
    
    this.orderText.setText(text);

    const collectedText = Object.entries(this.collected)
      .map(([id, count]) => {
        const ing = this.ingredients.find(i => i.id === id);
        return `${ing?.emoji} ${count}`;
      }).join(' ');
    
    this.collectedText.setText(`COLLECTED: ${collectedText}`);
  }

  private spawnIngredients(width: number, height: number) {
    this.time.addEvent({
      delay: 800,
      callback: () => {
        if (this.missionOver) return;
        
        const ing = this.ingredients[Phaser.Math.Between(0, this.ingredients.length - 1)];
        const x = Phaser.Math.Between(100, width - 100);
        
        const container = this.add.container(x, height + 50);
        const bg = this.add.circle(0, 0, 35, 0xffffff, 0.1);
        bg.setStrokeStyle(1, 0x3b82f6, 0.3);
        const emoji = this.add.text(0, 0, ing.emoji, { fontSize: '32px' }).setOrigin(0.5);
        
        container.add([bg, emoji]);
        
        container.setInteractive(new Phaser.Geom.Circle(0, 0, 35), Phaser.Geom.Circle.Contains);
        container.on('pointerdown', () => this.collectIngredient(ing, container));

        this.tweens.add({
          targets: container,
          y: -100,
          duration: Phaser.Math.Between(3000, 5000),
          onComplete: () => container.destroy()
        });
      },
      loop: true
    });
  }

  private collectIngredient(ing: Ingredient, container: Phaser.GameObjects.Container) {
    if (this.missionOver || !this.currentOrder) return;

    this.collected[ing.id] = (this.collected[ing.id] || 0) + 1;
    this.updateOrderDisplay();

    // Check if order failed or complete
    let failed = false;
    let complete = true;

    for (const [id, targetCount] of Object.entries(this.currentOrder.ingredients)) {
      const currentCount = this.collected[id] || 0;
      if (currentCount < targetCount) complete = false;
      if (currentCount > targetCount) failed = true;
    }

    // Check for unwanted ingredients
    for (const id of Object.keys(this.collected)) {
      if (!this.currentOrder.ingredients[id]) failed = true;
    }

    if (complete && !failed) {
      this.score += this.currentOrder.reward;
      this.scoreText.setText(`EARNINGS: ${this.score} FQ`);
      this.showFeedback('🎉 ORDER PERFECT!', 0x00ff88);
      this.newOrder();
    } else if (failed) {
      this.showFeedback('❌ WRONG INGREDIENTS!', 0xff2d78);
      this.newOrder();
    }

    container.destroy();
  }

  private createCoachBox(width: number, height: number) {
    this.jackCoach = this.add.container(width - 150, height - 120);
    const bg = this.add.rectangle(0, 0, 240, 80, 0x000000, 0.6);
    bg.setStrokeStyle(1, 0x3b82f6, 0.5);
    const jack = this.add.image(-80, 0, 'jack-head').setDisplaySize(60, 60);
    const tip = this.add.text(10, 0, "Jack: Speed is good, but accuracy gets you the bonus!", {
      fontFamily: '"Inter", sans-serif',
      fontSize: '10px',
      color: '#3b82f6',
      wordWrap: { width: 140 }
    }).setOrigin(0, 0.5);
    this.jackCoach.add([bg, jack, tip]);
  }

  private showFeedback(message: string, color: number) {
    const text = this.add.text(400, 280, message, {
      fontFamily: '"Orbitron", monospace',
      fontSize: '18px',
      color: `#${color.toString(16).padStart(6, '0')}`,
    }).setOrigin(0.5);

    this.tweens.add({
      targets: text,
      y: 250,
      alpha: 0,
      duration: 1500,
      onComplete: () => text.destroy()
    });
  }

  private tickTimer() {
    if (this.missionOver) return;
    this.timeLeft--;
    this.timerText.setText(`⏱ ${this.timeLeft}s`);
    if (this.timeLeft <= 0) this.completeMission(this.score >= 150);
  }

  private completeMission(success: boolean) {
    if (this.missionOver) return;
    this.missionOver = true;
    this.timerEvent.remove();

    const payload: MissionCompletePayload = {
      missionId: this.MISSION_ID,
      score: this.score,
      maxScore: 500,
      timeTaken: 45 - this.timeLeft,
      perfect: this.score >= 400,
    };

    const { width, height } = this.scale;
    this.add.rectangle(width / 2, height / 2, width, height, 0x0a0b1e, 0.85);

    const resultText = success ? '🏆 APPRENTICESHIP SUCCESS!' : '⚠️ NEED MORE TRAINING';
    this.add.text(width / 2, height / 2, resultText, {
      fontFamily: '"Orbitron", monospace',
      fontSize: '32px',
      color: success ? '#3b82f6' : '#ff2d78',
      align: 'center'
    }).setOrigin(0.5);

    this.add.text(width / 2, height / 2 + 60, `Total Earnings: ${this.score} Finquoin`, {
      fontFamily: '"Orbitron", monospace',
      fontSize: '18px',
      color: '#ffd700'
    }).setOrigin(0.5);

    this.time.delayedCall(1500, () => {
      GameEvents.emit(EVENTS.MISSION_COMPLETE, payload);
    });
  }
}
