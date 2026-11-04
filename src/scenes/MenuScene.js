import Phaser from 'phaser';

/**
 * MenuScene - Main menu with title and start button
 */
export class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MenuScene' });
  }

  create() {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // Background (fallback to solid color if image not loaded)
    if (this.textures.exists('menu-bg')) {
      this.add.image(width / 2, height / 2, 'menu-bg');
    } else {
      // Create a gradient-like background with graphics
      const bg = this.add.graphics();
      bg.fillGradientStyle(0x1a1a2e, 0x1a1a2e, 0x16213e, 0x16213e);
      bg.fillRect(0, 0, width, height);
    }

    // Decorative border
    const border = this.add.graphics();
    border.lineStyle(3, 0xc9a227);
    border.strokeRect(20, 20, width - 40, height - 40);

    // Greek-style corner decorations
    this.drawCornerDecoration(border, 20, 20, 1, 1);
    this.drawCornerDecoration(border, width - 20, 20, -1, 1);
    this.drawCornerDecoration(border, 20, height - 20, 1, -1);
    this.drawCornerDecoration(border, width - 20, height - 20, -1, -1);

    // Title
    const title = this.add.text(width / 2, 120, 'MYTHS & LEGENDS', {
      fontFamily: 'Georgia, serif',
      fontSize: '48px',
      color: '#c9a227',
      fontStyle: 'bold'
    });
    title.setOrigin(0.5);

    // Subtitle
    const subtitle = this.add.text(width / 2, 175, 'A Journey Through Ancient Tales', {
      fontFamily: 'Georgia, serif',
      fontSize: '20px',
      color: '#f0e6d3'
    });
    subtitle.setOrigin(0.5);

    // Start button
    const startButton = this.createButton(width / 2, 320, 'Begin Journey', () => {
      this.scene.start('GameScene');
    });

    // Instructions text
    const instructions = this.add.text(width / 2, height - 80,
      'Click on characters and objects to interact\nAnswer questions to prove your wisdom', {
      fontFamily: 'Georgia, serif',
      fontSize: '16px',
      color: '#888',
      align: 'center'
    });
    instructions.setOrigin(0.5);

    // Credits
    const credits = this.add.text(width / 2, height - 35,
      'Built with Phaser 4 & inkjs', {
      fontFamily: 'Georgia, serif',
      fontSize: '12px',
      color: '#666'
    });
    credits.setOrigin(0.5);
  }

  /**
   * Create an interactive button
   */
  createButton(x, y, text, callback) {
    // Button background
    const buttonBg = this.add.graphics();
    const buttonWidth = 200;
    const buttonHeight = 50;

    buttonBg.fillStyle(0x1a1a2e);
    buttonBg.fillRoundedRect(x - buttonWidth / 2, y - buttonHeight / 2, buttonWidth, buttonHeight, 8);
    buttonBg.lineStyle(2, 0xc9a227);
    buttonBg.strokeRoundedRect(x - buttonWidth / 2, y - buttonHeight / 2, buttonWidth, buttonHeight, 8);

    // Button text
    const buttonText = this.add.text(x, y, text, {
      fontFamily: 'Georgia, serif',
      fontSize: '22px',
      color: '#c9a227'
    });
    buttonText.setOrigin(0.5);

    // Create interactive zone
    const hitArea = this.add.zone(x, y, buttonWidth, buttonHeight);
    hitArea.setInteractive({ useHandCursor: true });

    // Hover effects
    hitArea.on('pointerover', () => {
      buttonBg.clear();
      buttonBg.fillStyle(0x2a2a4e);
      buttonBg.fillRoundedRect(x - buttonWidth / 2, y - buttonHeight / 2, buttonWidth, buttonHeight, 8);
      buttonBg.lineStyle(2, 0xd4af37);
      buttonBg.strokeRoundedRect(x - buttonWidth / 2, y - buttonHeight / 2, buttonWidth, buttonHeight, 8);
      buttonText.setColor('#d4af37');
    });

    hitArea.on('pointerout', () => {
      buttonBg.clear();
      buttonBg.fillStyle(0x1a1a2e);
      buttonBg.fillRoundedRect(x - buttonWidth / 2, y - buttonHeight / 2, buttonWidth, buttonHeight, 8);
      buttonBg.lineStyle(2, 0xc9a227);
      buttonBg.strokeRoundedRect(x - buttonWidth / 2, y - buttonHeight / 2, buttonWidth, buttonHeight, 8);
      buttonText.setColor('#c9a227');
    });

    hitArea.on('pointerdown', callback);

    return { bg: buttonBg, text: buttonText, zone: hitArea };
  }

  /**
   * Draw decorative corner element
   */
  drawCornerDecoration(graphics, x, y, xDir, yDir) {
    const size = 30;
    graphics.lineStyle(2, 0xc9a227);
    graphics.beginPath();
    graphics.moveTo(x, y + (size * yDir));
    graphics.lineTo(x, y);
    graphics.lineTo(x + (size * xDir), y);
    graphics.stroke();
  }
}
