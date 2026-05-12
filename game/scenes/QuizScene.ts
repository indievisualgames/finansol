import Phaser from 'phaser';
import { GameEvents, EVENTS, MissionCompletePayload } from '../EventBridge';

export default class QuizScene extends Phaser.Scene {
  private questions = [
    {
      q: "What should you NEVER share with anyone?",
      a: ["Seed Phrase", "Wallet Address", "NFT Image"],
      correct: 0,
      xp: 50
    },
    {
      q: "Which URL is likely a PHISHING scam?",
      a: ["solana.com", "phantom-wallet.net", "solscan.io"],
      correct: 1,
      xp: 50
    },
    {
      q: "What does 'HODL' stand for in crypto?",
      a: ["Hold On Dear Life", "Highly Optimized Digital Ledger", "Hidden On-chain Data Link"],
      correct: 0,
      xp: 50
    },
    {
      q: "Which network is used for TESTING apps?",
      a: ["Mainnet", "Devnet", "Ethernet"],
      correct: 1,
      xp: 50
    },
    {
      q: "What is a 'Cold Wallet'?",
      a: ["An offline storage", "A wallet in the freezer", "A wallet with no SOL"],
      correct: 0,
      xp: 50
    }
  ];

  private currentQIndex = 0;
  private score = 0;
  private timeLeft = 30;
  private timerEvent!: Phaser.Time.TimerEvent;
  private isGameOver = false;

  constructor() {
    super('QuizScene');
  }

  create() {
    this.currentQIndex = 0;
    this.score = 0;
    this.timeLeft = 30;
    this.isGameOver = false;

    const { width, height } = this.scale;

    // Background
    this.add.rectangle(0, 0, width, height, 0x06070a).setOrigin(0);

    // Initial HUD trigger
    GameEvents.emit(EVENTS.SCORE_UPDATE, 0);
    GameEvents.emit(EVENTS.TIMER_TICK, this.timeLeft);

    this.timerEvent = this.time.addEvent({
      delay: 1000,
      callback: () => {
        this.timeLeft--;
        GameEvents.emit(EVENTS.TIMER_TICK, this.timeLeft);
        if (this.timeLeft <= 0) this.endGame(false);
      },
      callbackScope: this,
      loop: true
    });

    this.showQuestion();
  }

  private showQuestion() {
    if (this.currentQIndex >= this.questions.length) {
      this.endGame(true);
      return;
    }

    const qData = this.questions[this.currentQIndex];
    const { width, height } = this.scale;

    // Clear previous question elements
    this.children.removeAll();
    this.add.rectangle(0, 0, width, height, 0x06070a).setOrigin(0);

    // Question Text
    this.add.text(width / 2, height * 0.3, qData.q, {
      fontFamily: 'Orbitron',
      fontSize: '28px',
      color: '#ffffff',
      align: 'center',
      wordWrap: { width: 600 }
    }).setOrigin(0.5);

    // Answer Buttons
    qData.a.forEach((ans, index) => {
      const btnY = height * 0.55 + (index * 80);
      const btn = this.add.container(width / 2, btnY);

      const bg = this.add.rectangle(0, 0, 450, 60, 0x1a1b26, 0.8)
        .setStrokeStyle(2, 0x333333)
        .setInteractive({ useHandCursor: true });

      const text = this.add.text(0, 0, ans, {
        fontFamily: 'Orbitron',
        fontSize: '18px',
        color: '#94a3b8'
      }).setOrigin(0.5);

      btn.add([bg, text]);

      bg.on('pointerover', () => {
        bg.setStrokeStyle(2, 0xb44fff);
        text.setColor('#ffffff');
      });

      bg.on('pointerout', () => {
        bg.setStrokeStyle(2, 0x333333);
        text.setColor('#94a3b8');
      });

      bg.on('pointerdown', () => this.handleAnswer(index));
    });
  }

  private handleAnswer(index: number) {
    if (this.isGameOver) return;

    const qData = this.questions[this.currentQIndex];
    if (index === qData.correct) {
      this.score += qData.xp;
      GameEvents.emit(EVENTS.SCORE_UPDATE, this.score);
    }

    this.currentQIndex++;
    this.showQuestion();
  }

  private endGame(success: boolean) {
    if (this.isGameOver) return;
    this.isGameOver = true;
    this.timerEvent.remove();

    const finalScore = this.score;
    const maxScore = this.questions.length * 50;
    
    const payload: MissionCompletePayload = {
      missionId: 3,
      score: finalScore,
      maxScore: maxScore,
      timeTaken: 30 - this.timeLeft,
      perfect: finalScore === maxScore,
    };

    GameEvents.emit(EVENTS.MISSION_COMPLETE, payload);
  }
}
