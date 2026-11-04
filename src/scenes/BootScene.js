import Phaser from 'phaser';

/**
 * BootScene - Loading screen (assets are created programmatically)
 */
export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload() {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // Loading text
    const loadingText = this.add.text(width / 2, height / 2 - 50, 'Loading...', {
      fontFamily: 'Georgia, serif',
      fontSize: '24px',
      color: '#c9a227'
    });
    loadingText.setOrigin(0.5);

    // Progress bar background
    const progressBarBg = this.add.rectangle(width / 2, height / 2, 320, 30, 0x1a1a2e);
    progressBarBg.setStrokeStyle(2, 0xc9a227);

    // Progress bar fill
    const progressBar = this.add.rectangle(width / 2 - 150, height / 2, 0, 20, 0xc9a227);
    progressBar.setOrigin(0, 0.5);

    // Simulate loading progress
    this.load.on('progress', (value) => {
      progressBar.width = 300 * value;
    });

    // Load any actual assets here if available
    // Audio files (optional - game works without them)
    this.load.audio('click', '/assets/audio/click.mp3');
    this.load.audio('levelup', '/assets/audio/levelup.mp3');
  }

  create() {
    // Brief delay for effect, then start menu
    this.time.delayedCall(500, () => {
      this.scene.start('MenuScene');
    });
  }
}
