/**
 * DialogueManager - Simple JSON-based dialogue system
 * Supports branching conversations, quizzes, and XP rewards
 */
export class DialogueManager {
  constructor(gameScene) {
    this.gameScene = gameScene;
    this.dialogueData = null;
    this.currentNode = null;
    this.currentSpeaker = '';
    this.isActive = false;
    this.onComplete = null;

    // DOM elements
    this.dialogueBox = document.getElementById('dialogue-box');
    this.speakerEl = document.getElementById('dialogue-speaker');
    this.textEl = document.getElementById('dialogue-text');
    this.choicesEl = document.getElementById('dialogue-choices');
    this.continueBtn = document.getElementById('continue-btn');
    this.exitBtn = document.getElementById('dialogue-exit');

    // Bind buttons
    this.continueBtn.addEventListener('click', () => this.continue());
    this.exitBtn.addEventListener('click', () => this.endConversation());
  }

  /**
   * Load dialogue from a JSON file
   */
  async loadDialogue(path) {
    try {
      const response = await fetch(path);
      this.dialogueData = await response.json();
      console.log('Dialogue loaded:', path);
      return true;
    } catch (error) {
      console.error('Failed to load dialogue:', error);
      return false;
    }
  }

  /**
   * Start a conversation from a specific node
   */
  startConversation(startNode = 'start', onComplete = null) {
    if (!this.dialogueData) {
      console.error('No dialogue loaded');
      return;
    }

    this.onComplete = onComplete;
    this.isActive = true;
    this.dialogueBox.classList.add('visible');
    this.goToNode(startNode);
  }

  /**
   * Go to a specific dialogue node
   */
  goToNode(nodeId) {
    const node = this.dialogueData.nodes[nodeId];
    if (!node) {
      console.error('Node not found:', nodeId);
      this.endConversation();
      return;
    }

    this.currentNode = node;
    this.currentSpeaker = node.speaker || this.dialogueData.defaultSpeaker || '';

    // Update UI
    this.speakerEl.textContent = this.currentSpeaker;
    this.textEl.textContent = node.text;
    this.choicesEl.innerHTML = '';
    this.continueBtn.style.display = 'none';

    // Handle XP reward
    if (node.xp && this.gameScene) {
      this.gameScene.addXP(node.xp);
    }

    // Display choices or continue button
    if (node.choices && node.choices.length > 0) {
      this.displayChoices(node.choices);
    } else if (node.next) {
      this.continueBtn.textContent = 'Continue';
      this.continueBtn.style.display = 'block';
      this.continueBtn.onclick = () => this.goToNode(node.next);
    } else {
      this.continueBtn.textContent = 'Close';
      this.continueBtn.style.display = 'block';
      this.continueBtn.onclick = () => this.endConversation();
    }
  }

  /**
   * Display choices
   */
  displayChoices(choices) {
    this.choicesEl.innerHTML = '';

    for (const choice of choices) {
      const button = document.createElement('button');
      button.className = 'dialogue-choice';
      button.textContent = choice.text;
      button.addEventListener('click', () => {
        if (choice.xp && this.gameScene) {
          this.gameScene.addXP(choice.xp);
        }
        if (choice.next) {
          this.goToNode(choice.next);
        } else {
          this.endConversation();
        }
      });
      this.choicesEl.appendChild(button);
    }
  }

  /**
   * Continue (for nodes with next)
   */
  continue() {
    if (this.currentNode && this.currentNode.next) {
      this.goToNode(this.currentNode.next);
    } else {
      this.endConversation();
    }
  }

  /**
   * End the conversation
   */
  endConversation() {
    this.isActive = false;
    this.dialogueBox.classList.remove('visible');
    this.currentSpeaker = '';
    this.currentNode = null;

    if (this.onComplete) {
      this.onComplete();
    }

    window.dispatchEvent(new CustomEvent('dialogue-ended'));
  }

  get active() {
    return this.isActive;
  }
}
