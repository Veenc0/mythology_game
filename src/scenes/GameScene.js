import Phaser from 'phaser';
import { Howl } from 'howler';
import { DialogueManager } from '../dialogue/DialogueManager.js';

/**
 * GameScene - Main gameplay scene with XP progression
 */
export class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
    this.dialogueManager = null;
    this.characters = [];

    // Player stats - start with 50 XP buffer
    this.xp = 50;
    this.level = 1;
    this.xpToNextLevel = 100;
    this.isGameOver = false;

    // Track completed conversations
    this.completedConversations = new Set();

    // Game over elements
    this.gameOverOverlay = null;
    this.playAgainBtn = null;
  }

  create() {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // Reset player stats on scene create
    this.xp = 50;
    this.level = 1;
    this.xpToNextLevel = 100;
    this.isGameOver = false;

    // Initialize dialogue manager
    this.dialogueManager = new DialogueManager(this);

    // Create background
    this.createBackground(width, height);

    // Create characters
    this.createCharacters();

    // Create UI (XP bar, etc.)
    this.createUI(width, height);

    // Setup audio
    this.setupAudio();

    // Setup game over UI
    this.setupGameOver();

    // Listen for dialogue end
    window.addEventListener('dialogue-ended', () => this.onDialogueEnded());
  }

  /**
   * Setup game over overlay
   */
  setupGameOver() {
    this.gameOverOverlay = document.getElementById('game-over-overlay');
    this.playAgainBtn = document.getElementById('play-again-btn');

    this.playAgainBtn.addEventListener('click', () => {
      this.restartGame();
    });
  }

  /**
   * Trigger game over
   */
  triggerGameOver() {
    this.isGameOver = true;

    // Close any open dialogue
    if (this.dialogueManager.active) {
      this.dialogueManager.endConversation();
    }

    // Show game over overlay
    this.gameOverOverlay.classList.add('visible');

    // Dramatic effect
    this.cameras.main.shake(500, 0.02);
  }

  /**
   * Restart the game
   */
  restartGame() {
    // Hide game over overlay
    this.gameOverOverlay.classList.remove('visible');

    // Reset stats
    this.xp = 50;
    this.level = 1;
    this.xpToNextLevel = 100;
    this.isGameOver = false;

    // Update UI
    this.updateXPBar();

    // Flash effect
    const flash = this.add.rectangle(
      this.cameras.main.width / 2,
      this.cameras.main.height / 2,
      this.cameras.main.width,
      this.cameras.main.height,
      0xffffff, 0.5
    );
    this.tweens.add({
      targets: flash,
      alpha: 0,
      duration: 500,
      onComplete: () => flash.destroy()
    });
  }

  /**
   * Setup game audio using Howler
   */
  setupAudio() {
    // UI click sound (will load from URL if available, silent fail otherwise)
    this.sounds = {
      click: new Howl({
        src: ['/assets/audio/click.mp3', '/assets/audio/click.wav'],
        volume: 0.5,
        onloaderror: () => console.log('Click sound not found - continuing without audio')
      }),
      levelUp: new Howl({
        src: ['/assets/audio/levelup.mp3', '/assets/audio/levelup.wav'],
        volume: 0.7,
        onloaderror: () => console.log('Level up sound not found')
      }),
      correct: new Howl({
        src: ['/assets/audio/correct.mp3', '/assets/audio/correct.wav'],
        volume: 0.5,
        onloaderror: () => console.log('Correct sound not found')
      })
    };
  }

  /**
   * Create the temple background
   */
  createBackground(width, height) {
    const bg = this.add.graphics();

    // Night sky gradient
    bg.fillGradientStyle(0x0a0a1e, 0x0a0a1e, 0x1a1a3e, 0x1a1a3e);
    bg.fillRect(0, 0, width, height * 0.5);

    // Stars
    for (let i = 0; i < 50; i++) {
      const x = Phaser.Math.Between(0, width);
      const y = Phaser.Math.Between(0, height * 0.4);
      const size = Phaser.Math.FloatBetween(0.5, 2);
      bg.fillStyle(0xffffff, Phaser.Math.FloatBetween(0.3, 1));
      bg.fillCircle(x, y, size);
    }

    // Temple floor
    bg.fillGradientStyle(0x2a2a3e, 0x2a2a3e, 0x3a3a4e, 0x3a3a4e);
    bg.fillRect(0, height * 0.5, width, height * 0.5);

    // Floor tiles pattern
    bg.lineStyle(1, 0x4a4a5e, 0.3);
    for (let x = 0; x < width; x += 60) {
      bg.lineBetween(x, height * 0.5, x, height);
    }
    for (let y = height * 0.5; y < height; y += 40) {
      bg.lineBetween(0, y, width, y);
    }

    // Pillars
    this.drawPillar(bg, 30, height * 0.15, height * 0.45);
    this.drawPillar(bg, 770, height * 0.15, height * 0.45);
    this.drawPillar(bg, 200, height * 0.2, height * 0.4);
    this.drawPillar(bg, 600, height * 0.2, height * 0.4);

    // Temple roof/pediment
    bg.fillStyle(0x4a4a6e);
    bg.fillTriangle(0, height * 0.15, width, height * 0.15, width / 2, 20);
    bg.lineStyle(3, 0x6a6a8e);
    bg.strokeTriangle(0, height * 0.15, width, height * 0.15, width / 2, 20);

    // Decorative frieze
    bg.fillStyle(0x5a5a7e);
    bg.fillRect(0, height * 0.15, width, 15);

    // Greek key pattern on frieze
    bg.lineStyle(2, 0xc9a227, 0.6);
    for (let x = 10; x < width - 10; x += 30) {
      bg.strokeRect(x, height * 0.15 + 3, 10, 9);
    }
  }

  /**
   * Draw an ornate pillar
   */
  drawPillar(graphics, x, y, pillarHeight) {
    const pillarWidth = 35;

    // Pillar shadow
    graphics.fillStyle(0x1a1a2e, 0.5);
    graphics.fillRect(x - pillarWidth / 2 + 5, y + 5, pillarWidth, pillarHeight);

    // Pillar shaft with gradient effect
    graphics.fillStyle(0x8a8a9e);
    graphics.fillRect(x - pillarWidth / 2, y, pillarWidth, pillarHeight);

    // Pillar fluting (vertical lines)
    graphics.lineStyle(1, 0x6a6a7e, 0.5);
    for (let i = 0; i < 5; i++) {
      const lineX = x - pillarWidth / 2 + 5 + i * 7;
      graphics.lineBetween(lineX, y + 15, lineX, y + pillarHeight - 10);
    }

    // Ionic capital (top)
    graphics.fillStyle(0x9a9aae);
    graphics.fillRect(x - pillarWidth / 2 - 8, y - 20, pillarWidth + 16, 20);

    // Volutes (spiral decorations)
    graphics.fillStyle(0xaaaabc);
    graphics.fillCircle(x - pillarWidth / 2 - 4, y - 10, 8);
    graphics.fillCircle(x + pillarWidth / 2 + 4, y - 10, 8);

    // Pillar base
    graphics.fillStyle(0x9a9aae);
    graphics.fillRect(x - pillarWidth / 2 - 5, y + pillarHeight, pillarWidth + 10, 12);
  }

  /**
   * Create clickable characters
   */
  createCharacters() {
    // Athena - left side
    this.createCharacter(
      250, 380,
      'Athena',
      '/assets/dialogues/athena.json',
      0xc9a227, // Gold color for Athena
      'Goddess of Wisdom'
    );

    // Zeus - right side
    this.createCharacter(
      550, 380,
      'Zeus',
      '/assets/dialogues/zeus.json',
      0x4a9fff, // Blue color for Zeus
      'King of the Gods'
    );
  }

  /**
   * Create a character with improved visuals
   */
  createCharacter(x, y, name, dialoguePath, color, title) {
    const container = this.add.container(x, y);

    // Glow effect behind character
    const glow = this.add.graphics();
    glow.fillStyle(color, 0.15);
    glow.fillCircle(0, -20, 60);
    container.add(glow);

    // Body graphics
    const body = this.add.graphics();

    // Divine aura ring
    body.lineStyle(2, color, 0.5);
    body.strokeCircle(0, -60, 35);

    // Head with divine glow
    body.fillStyle(0xf5deb3); // Skin tone
    body.fillCircle(0, -65, 22);

    // Hair
    if (name === 'Zeus') {
      body.fillStyle(0x888888); // Gray hair for Zeus
      body.fillCircle(0, -75, 18);
      // Beard
      body.fillStyle(0x888888);
      body.fillTriangle(-12, -50, 12, -50, 0, -30);
    } else {
      body.fillStyle(0x4a3728); // Brown hair for Athena
      body.fillCircle(0, -78, 16);
      // Helmet hint
      body.fillStyle(color);
      body.fillTriangle(-15, -80, 15, -80, 0, -95);
    }

    // Robes
    body.fillStyle(color, 0.8);
    body.fillRect(-22, -42, 44, 55);

    // Robe bottom (flowing)
    body.fillTriangle(-30, 13, 30, 13, 0, 55);

    // Belt/sash
    body.fillStyle(0xffd700);
    body.fillRect(-22, -20, 44, 5);

    // Arms
    body.fillStyle(0xf5deb3);
    body.fillRect(-30, -38, 8, 30);
    body.fillRect(22, -38, 8, 30);

    // Divine symbol
    if (name === 'Zeus') {
      // Lightning bolt
      body.fillStyle(0xffff00);
      body.fillTriangle(35, -50, 45, -30, 38, -35);
      body.fillTriangle(38, -35, 48, -15, 40, -20);
    } else {
      // Owl or shield hint
      body.fillStyle(0xaaaaaa);
      body.fillCircle(-35, -30, 10);
      body.lineStyle(1, 0x666666);
      body.strokeCircle(-35, -30, 10);
    }

    container.add(body);

    // Name label
    const nameLabel = this.add.text(0, 65, name, {
      fontFamily: 'Georgia, serif',
      fontSize: '16px',
      color: '#' + color.toString(16).padStart(6, '0'),
      fontStyle: 'bold'
    });
    nameLabel.setOrigin(0.5);
    container.add(nameLabel);

    // Title label
    const titleLabel = this.add.text(0, 82, title, {
      fontFamily: 'Georgia, serif',
      fontSize: '11px',
      color: '#888888'
    });
    titleLabel.setOrigin(0.5);
    container.add(titleLabel);

    // Make interactive
    container.setSize(100, 160);
    container.setInteractive(
      new Phaser.Geom.Rectangle(-50, -100, 100, 180),
      Phaser.Geom.Rectangle.Contains
    );
    container.input.cursor = 'pointer';

    // Store data
    container.setData('name', name);
    container.setData('dialoguePath', dialoguePath);

    // Idle animation - gentle float
    this.tweens.add({
      targets: container,
      y: y - 5,
      duration: 2000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // Glow pulse animation
    this.tweens.add({
      targets: glow,
      alpha: 0.3,
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // Hover effects
    container.on('pointerover', () => {
      this.tweens.add({
        targets: container,
        scaleX: 1.08,
        scaleY: 1.08,
        duration: 200,
        ease: 'Power2'
      });
      this.showTooltip(`Speak with ${name}`, x, y - 120);
    });

    container.on('pointerout', () => {
      this.tweens.add({
        targets: container,
        scaleX: 1,
        scaleY: 1,
        duration: 200,
        ease: 'Power2'
      });
      this.hideTooltip();
    });

    // Click handler
    container.on('pointerdown', async () => {
      if (this.dialogueManager.active || this.isGameOver) return;

      console.log('Starting dialogue with:', name);
      this.playSound('click');

      const loaded = await this.dialogueManager.loadDialogue(dialoguePath);
      if (loaded) {
        this.dialogueManager.startConversation('start');
      }
    });

    this.characters.push(container);
    return container;
  }

  /**
   * Create UI elements
   */
  createUI(width, height) {
    // XP Bar background
    const xpBarBg = this.add.graphics();
    xpBarBg.fillStyle(0x0a0a1e);
    xpBarBg.fillRoundedRect(width / 2 - 150, 15, 300, 25, 5);
    xpBarBg.lineStyle(2, 0xc9a227);
    xpBarBg.strokeRoundedRect(width / 2 - 150, 15, 300, 25, 5);

    // XP Bar fill
    this.xpBarFill = this.add.graphics();

    // Level text
    this.levelText = this.add.text(width / 2 - 160, 20, `Lv.${this.level}`, {
      fontFamily: 'Georgia, serif',
      fontSize: '14px',
      color: '#c9a227',
      fontStyle: 'bold'
    });

    // XP text
    this.xpText = this.add.text(width / 2, 20, `${this.xp} / ${this.xpToNextLevel} XP`, {
      fontFamily: 'Georgia, serif',
      fontSize: '12px',
      color: '#f0e6d3'
    });
    this.xpText.setOrigin(0.5, 0);

    // Update the bar after text elements are created
    this.updateXPBar();

    // Location label
    this.add.text(20, height - 30, 'Temple of the Gods', {
      fontFamily: 'Georgia, serif',
      fontSize: '14px',
      color: '#888'
    });

    // Tooltip
    this.tooltip = this.add.text(0, 0, '', {
      fontFamily: 'Georgia, serif',
      fontSize: '14px',
      color: '#f0e6d3',
      backgroundColor: '#1a1a2eee',
      padding: { x: 10, y: 6 }
    });
    this.tooltip.setOrigin(0.5);
    this.tooltip.setVisible(false);
    this.tooltip.setDepth(100);

    // Restart and Menu buttons
    this.createTopButtons(width);

    // Instructions
    const instructions = this.add.text(width / 2, height - 30, 'Click on a god to learn and earn XP', {
      fontFamily: 'Georgia, serif',
      fontSize: '12px',
      color: '#666'
    });
    instructions.setOrigin(0.5);
  }

  /**
   * Update XP bar display
   */
  updateXPBar() {
    const width = this.cameras.main.width;
    const fillWidth = Math.min((this.xp / this.xpToNextLevel) * 290, 290);

    this.xpBarFill.clear();
    if (fillWidth > 0) {
      this.xpBarFill.fillStyle(0xc9a227);
      this.xpBarFill.fillRoundedRect(width / 2 - 145, 18, fillWidth, 19, 3);
    }

    if (this.xpText) {
      this.xpText.setText(`${this.xp} / ${this.xpToNextLevel} XP`);
    }
    if (this.levelText) {
      this.levelText.setText(`Lv.${this.level}`);
    }
  }

  /**
   * Add XP and check for level up or game over
   */
  addXP(amount) {
    if (this.isGameOver) return;

    this.xp += amount;

    // Show floating XP text
    if (amount >= 0) {
      this.showFloatingText(`+${amount} XP`, this.cameras.main.width / 2, 60, 0xc9a227);
    } else {
      this.showFloatingText(`${amount} XP`, this.cameras.main.width / 2, 60, 0xff4444);
      // Screen shake for wrong answer
      this.cameras.main.shake(200, 0.01);
    }

    // Check for game over (XP drops to 0 or below)
    if (this.xp <= 0) {
      this.xp = 0;
      this.updateXPBar();
      // Small delay before game over to show the XP loss
      this.time.delayedCall(500, () => {
        this.triggerGameOver();
      });
      return;
    }

    // Check for level up
    while (this.xp >= this.xpToNextLevel) {
      this.xp -= this.xpToNextLevel;
      this.level++;
      this.xpToNextLevel = Math.floor(this.xpToNextLevel * 1.5);
      this.onLevelUp();
    }

    this.updateXPBar();
  }

  /**
   * Handle level up
   */
  onLevelUp() {
    this.playSound('levelUp');

    // Flash effect
    const flash = this.add.rectangle(
      this.cameras.main.width / 2,
      this.cameras.main.height / 2,
      this.cameras.main.width,
      this.cameras.main.height,
      0xffffff, 0.3
    );

    this.tweens.add({
      targets: flash,
      alpha: 0,
      duration: 500,
      onComplete: () => flash.destroy()
    });

    // Level up text
    this.showFloatingText(`LEVEL ${this.level}!`, this.cameras.main.width / 2, 100, 0xffd700, 28);
  }

  /**
   * Show floating text animation
   */
  showFloatingText(text, x, y, color, size = 18) {
    const floatText = this.add.text(x, y, text, {
      fontFamily: 'Georgia, serif',
      fontSize: `${size}px`,
      color: '#' + color.toString(16).padStart(6, '0'),
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 2
    });
    floatText.setOrigin(0.5);
    floatText.setDepth(200);

    this.tweens.add({
      targets: floatText,
      y: y - 40,
      alpha: 0,
      duration: 1500,
      ease: 'Power2',
      onComplete: () => floatText.destroy()
    });
  }

  /**
   * Play a sound effect
   */
  playSound(name) {
    if (this.sounds && this.sounds[name]) {
      this.sounds[name].play();
    }
  }

  /**
   * Create top buttons (Restart and Menu)
   */
  createTopButtons(width) {
    // Menu button
    const menuBtn = this.add.text(width - 20, 20, 'Menu', {
      fontFamily: 'Georgia, serif',
      fontSize: '14px',
      color: '#888'
    });
    menuBtn.setOrigin(1, 0);
    menuBtn.setInteractive({ useHandCursor: true });
    menuBtn.on('pointerover', () => menuBtn.setColor('#c9a227'));
    menuBtn.on('pointerout', () => menuBtn.setColor('#888'));
    menuBtn.on('pointerdown', () => this.scene.start('MenuScene'));

    // Restart button
    const restartBtn = this.add.text(width - 70, 20, 'Restart', {
      fontFamily: 'Georgia, serif',
      fontSize: '14px',
      color: '#888'
    });
    restartBtn.setOrigin(1, 0);
    restartBtn.setInteractive({ useHandCursor: true });
    restartBtn.on('pointerover', () => restartBtn.setColor('#ff6666'));
    restartBtn.on('pointerout', () => restartBtn.setColor('#888'));
    restartBtn.on('pointerdown', () => {
      // Close dialogue if open
      if (this.dialogueManager.active) {
        this.dialogueManager.endConversation();
      }
      this.restartGame();
    });
  }

  /**
   * Show tooltip
   */
  showTooltip(text, x, y) {
    this.tooltip.setText(text);
    this.tooltip.setPosition(x, y);
    this.tooltip.setVisible(true);
  }

  /**
   * Hide tooltip
   */
  hideTooltip() {
    this.tooltip.setVisible(false);
  }

  /**
   * Called when dialogue ends
   */
  onDialogueEnded() {
    console.log('Dialogue ended. Current XP:', this.xp, 'Level:', this.level);
  }
}
