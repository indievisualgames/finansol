import Phaser from 'phaser';
import { GameEvents, EVENTS, MissionCompletePayload } from '../EventBridge';

interface TradeItem {
  id: string;
  name: string;
  emoji: string;
}

interface NPC {
  id: string;
  name: string;
  wants: string;
  gives: string;
  dialogue: string;
  color: number;
}

export default class BarterScene extends Phaser.Scene {
  private inventory: TradeItem[] = [
    { id: 'apple', name: 'Apples', emoji: '🍎' }
  ];
  private targetItem = 'grain';
  private score = 0;
  private timeLeft = 60;
  private timerEvent!: Phaser.Time.TimerEvent;
  private missionOver = false;
  private readonly MISSION_ID = 4;
  
  private inventoryText!: Phaser.GameObjects.Text;
  private timerText!: Phaser.GameObjects.Text;
  private dialogueText!: Phaser.GameObjects.Text;
  private mentorBox!: Phaser.GameObjects.Container;

  private npcs: NPC[] = [
    { 
      id: 'farmer', 
      name: 'Old Farmer', 
      wants: 'apple', 
      gives: 'milk', 
      dialogue: "I have fresh milk, but I'm hungry for some sweet apples!", 
      color: 0x8b4513 
    },
    { 
      id: 'shepherd', 
      name: 'Shepherd', 
      wants: 'milk', 
      gives: 'eggs', 
      dialogue: "My hens are busy, but I'd trade these eggs for some milk.", 
      color: 0x228b22 
    },
    { 
      id: 'baker', 
      name: 'The Baker', 
      wants: 'eggs', 
      gives: 'grain', 
      dialogue: "I need eggs for my cakes! I can give you a bag of grain.", 
      color: 0xd2b48c 
    }
  ];

  constructor() {
    super({ key: 'BarterScene' });
  }

  preload() {
    this.load.image('barter-bg', '/missions/marketplace-bg.png'); // Reusing for now
    this.load.image('havi-head', '/characters/Havi.png');
  }

  create() {
    const { width, height } = this.scale;

    // Background
    const bg = this.add.image(width / 2, height / 2, 'barter-bg');
    bg.setDisplaySize(width, height).setAlpha(0.3);
    this.add.rectangle(width / 2, height / 2, width, height, 0x0a0e1a, 0.7);

    // Header
    this.add.text(width / 2, 40, '🏺 THE BARTER ERA', {
      fontFamily: '"Orbitron", monospace',
      fontSize: '24px',
      color: '#f59e0b',
    }).setOrigin(0.5);

    // Timer
    this.timerText = this.add.text(width - 40, 40, '⏱ 60s', {
      fontFamily: '"Orbitron", monospace',
      fontSize: '18px',
      color: '#ffffff',
    }).setOrigin(1, 0.5);

    // Inventory Panel
    this.createInventoryPanel(width, height);

    // Create NPCs
    this.createNPCs(width, height);

    // Mentor Guidance (Havi)
    this.createMentorBox(width, height);

    // Start Timer
    this.timerEvent = this.time.addEvent({
      delay: 1000,
      callback: this.tickTimer,
      callbackScope: this,
      loop: true
    });

    GameEvents.emit(EVENTS.GAME_READY, this.MISSION_ID);
  }

  private createInventoryPanel(width: number, height: number) {
    const panel = this.add.rectangle(width / 2, height - 100, 600, 80, 0x1a2235, 0.8);
    panel.setStrokeStyle(2, 0xf59e0b);

    this.add.text(width / 2 - 280, height - 125, 'YOUR INVENTORY', {
      fontFamily: '"Orbitron", monospace',
      fontSize: '10px',
      color: '#f59e0b',
    });

    this.inventoryText = this.add.text(width / 2, height - 100, '', {
      fontFamily: '"Inter", sans-serif',
      fontSize: '24px',
      color: '#ffffff',
    }).setOrigin(0.5);

    this.updateInventoryDisplay();
  }

  private updateInventoryDisplay() {
    const display = this.inventory.map(item => `${item.emoji} ${item.name}`).join('  |  ');
    this.inventoryText.setText(display || 'EMPTY');
  }

  private createNPCs(width: number, height: number) {
    const startX = 150;
    const spacing = 250;

    this.npcs.forEach((npc, i) => {
      const x = startX + (i * spacing);
      const y = height / 2 - 20;

      const container = this.add.container(x, y);

      // NPC Avatar (Circle for now)
      const avatar = this.add.circle(0, 0, 50, npc.color, 1);
      avatar.setStrokeStyle(4, 0xffffff, 0.5);
      
      const name = this.add.text(0, 70, npc.name.toUpperCase(), {
        fontFamily: '"Orbitron", monospace',
        fontSize: '12px',
        color: '#ffffff',
      }).setOrigin(0.5);

      const speechBubble = this.add.rectangle(0, -100, 200, 60, 0xffffff, 0.1);
      speechBubble.setStrokeStyle(1, 0xffffff, 0.2);
      
      const speechText = this.add.text(0, -100, npc.dialogue, {
        fontFamily: '"Inter", sans-serif',
        fontSize: '10px',
        color: '#cccccc',
        align: 'center',
        wordWrap: { width: 180 }
      }).setOrigin(0.5);

      container.add([avatar, name, speechBubble, speechText]);

      // Interaction
      avatar.setInteractive({ useHandCursor: true });
      avatar.on('pointerover', () => {
        avatar.setStrokeStyle(4, 0xf59e0b);
        this.tweens.add({ targets: container, y: y - 10, duration: 200 });
      });
      avatar.on('pointerout', () => {
        avatar.setStrokeStyle(4, 0xffffff, 0.5);
        this.tweens.add({ targets: container, y: y, duration: 200 });
      });
      avatar.on('pointerdown', () => this.handleTrade(npc));
    });
  }

  private handleTrade(npc: NPC) {
    if (this.missionOver) return;

    const hasItem = this.inventory.find(item => item.id === npc.wants);

    if (hasItem) {
      // Success Sound/Effect
      this.inventory = this.inventory.filter(item => item.id !== npc.wants);
      
      const newItemData: Record<string, TradeItem> = {
        'milk': { id: 'milk', name: 'Milk', emoji: '🥛' },
        'eggs': { id: 'eggs', name: 'Eggs', emoji: '🥚' },
        'grain': { id: 'grain', name: 'Grain', emoji: '🌾' }
      };

      const newItem = newItemData[npc.gives];
      if (newItem) {
        this.inventory.push(newItem);
        this.score += 100;
        this.updateInventoryDisplay();
        this.showFeedback(`✅ Traded ${hasItem.name} for ${newItem.name}!`, 0x00ff88);
        
        if (newItem.id === this.targetItem) {
          this.time.delayedCall(1000, () => this.completeMission(true));
        }
      }
    } else {
      this.showFeedback(`❌ The ${npc.name} doesn't want what you have!`, 0xff2d78);
    }
  }

  private createMentorBox(width: number, height: number) {
    this.mentorBox = this.add.container(width - 150, height - 120);
    
    const bg = this.add.rectangle(0, 0, 240, 80, 0x000000, 0.6);
    bg.setStrokeStyle(1, 0xf59e0b, 0.5);
    
    const havi = this.add.image(-80, 0, 'havi-head').setDisplaySize(60, 60);
    
    const tip = this.add.text(10, 0, "Havi: Look at what people want. Trading is all about matching needs!", {
      fontFamily: '"Inter", sans-serif',
      fontSize: '10px',
      color: '#f59e0b',
      wordWrap: { width: 140 }
    }).setOrigin(0, 0.5);

    this.mentorBox.add([bg, havi, tip]);
  }

  private showFeedback(message: string, color: number) {
    const text = this.add.text(400, 150, message, {
      fontFamily: '"Orbitron", monospace',
      fontSize: '18px',
      color: `#${color.toString(16).padStart(6, '0')}`,
    }).setOrigin(0.5);

    this.tweens.add({
      targets: text,
      y: 120,
      alpha: 0,
      duration: 2000,
      onComplete: () => text.destroy()
    });
  }

  private tickTimer() {
    if (this.missionOver) return;
    this.timeLeft--;
    this.timerText.setText(`⏱ ${this.timeLeft}s`);
    if (this.timeLeft <= 0) this.completeMission(false);
  }

  private completeMission(success: boolean) {
    if (this.missionOver) return;
    this.missionOver = true;
    this.timerEvent.remove();

    const payload: MissionCompletePayload = {
      missionId: this.MISSION_ID,
      score: this.score,
      maxScore: 300,
      timeTaken: 60 - this.timeLeft,
      perfect: success && this.timeLeft > 30,
    };

    const { width, height } = this.scale;
    this.add.rectangle(width / 2, height / 2, width, height, 0x0a0e1a, 0.8);

    const resultText = success ? '🎉 TRADE CIRCUIT COMPLETE!' : '❌ OUT OF TIME!';
    this.add.text(width / 2, height / 2, resultText, {
      fontFamily: '"Orbitron", monospace',
      fontSize: '32px',
      color: success ? '#f59e0b' : '#ff2d78',
    }).setOrigin(0.5);

    this.time.delayedCall(1500, () => {
      GameEvents.emit(EVENTS.MISSION_COMPLETE, payload);
    });
  }
}
