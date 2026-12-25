import themes from './themes'; 
import '../img/characters/bowman.png';
import '../img/characters/swordsman.png';
import '../img/characters/magician.png';
import '../img/characters/vampire.png';
import '../img/characters/undead.png';
import '../img/characters/daemon.png'; 
import '../img/characters/zombie.png';
import { calcHealthLevel, calcTileType } from './utils';

export default class GamePlay {
 constructor(state) {
  this.gameState = state;
  this.boardSize = 8;
  this.cellSize = 80;
  this.boardEl = null;
  this.cells = [];
  this.container = null;

  // Инициализация массивов слушателей — вот это было пропущено!
  this.cellEnterListeners = [];
  this.cellLeaveListeners = [];
  this.cellClickListeners = [];
  this.newGameListeners = [];
  this.saveGameListeners = [];
  this.loadGameListeners = [];
}

  bindToDOM(container) {
    if (!(container instanceof HTMLElement)) {
      throw new Error('container is not HTMLElement');
    }
    this.container = container;
  }

  /**
   * Draws boardEl with specific theme
   *
   * @param theme
   */
  drawUi(theme) {

    this.checkBinding();

    this.container.innerHTML = `
  <div class="game-header">
    <span>Уровень: <strong>${this.gameState.currentLevel || 1}</strong></span>
    <span>Счёт: <strong>${this.gameState.score || 0}</strong></span>
    <span>Макс. счёт: <strong>${this.gameState.maxScore || 0}</strong></span>
  </div>
  <div class="controls">
    <button data-id="action-restart" class="btn">New Game</button>
    <button data-id="action-save" class="btn">Save Game</button>
    <button data-id="action-load" class="btn">Load Game</button>
  </div>
  <div class="board-container">
    <div data-id="board" class="board"></div>
  </div>
`;

    this.newGameEl = this.container.querySelector('[data-id=action-restart]');
    this.saveGameEl = this.container.querySelector('[data-id=action-save]');
    this.loadGameEl = this.container.querySelector('[data-id=action-load]');

    this.newGameEl.addEventListener('click', (event) => this.onNewGameClick(event));
    this.saveGameEl.addEventListener('click', (event) => this.onSaveGameClick(event));
    this.loadGameEl.addEventListener('click', (event) => this.onLoadGameClick(event));

    this.boardEl = this.container.querySelector('[data-id=board]');

    this.boardEl.classList.add(theme);
    for (let i = 0; i < this.boardSize ** 2; i += 1) {
      const cellEl = document.createElement('div');
      cellEl.classList.add('cell', 'map-tile', `map-tile-${calcTileType(i, this.boardSize)}`);
      cellEl.addEventListener('mouseenter', (event) => this.onCellEnter(event));
      cellEl.addEventListener('mouseleave', (event) => this.onCellLeave(event));
      cellEl.addEventListener('click', (event) => this.onCellClick(event));
      this.boardEl.appendChild(cellEl);
    }

    this.cells = Array.from(this.boardEl.children);
  }

  /**
 * Обновляет значения уровня и счёта в шапке игры
 */
updateHeader(gameState) { 
  if (!this.container) return;

  const header = this.container.querySelector('.game-header');
  if (!header) return;

  const levelSpan = header.querySelector('span:nth-child(1) strong');
  const scoreSpan = header.querySelector('span:nth-child(2) strong');
  const maxScoreSpan = header.querySelector('span:nth-child(3) strong');

  if (levelSpan) levelSpan.textContent = gameState.currentLevel || 1;
  if (scoreSpan) scoreSpan.textContent = gameState.score || 0; // используем аргумент!
  if (maxScoreSpan) maxScoreSpan.textContent = gameState.maxScore || 0;
}
  /**
   * Draws positions (with chars) on boardEl
   *
   * @param positions array of PositionedCharacter objects
   */
  redrawPositions(positions) {
    for (const cell of this.cells) {
      cell.innerHTML = '';
    }

    for (const position of positions) {
      const cellEl = this.boardEl.children[position.position];
      const charEl = document.createElement('div');
      charEl.classList.add('character', position.character.type);

      const healthEl = document.createElement('div');
      healthEl.classList.add('health-level');

      const healthIndicatorEl = document.createElement('div');
      healthIndicatorEl.classList.add('health-level-indicator', `health-level-indicator-${calcHealthLevel(position.character.health)}`);
      healthIndicatorEl.style.width = `${position.character.health}%`;
      healthEl.appendChild(healthIndicatorEl);

      charEl.appendChild(healthEl);
      cellEl.appendChild(charEl);
    }
  }

/**
 * Подсвечивает зоны хода и атаки разными цветами
 * @param {number[]} moveIndexes - индексы клеток хода
 * @param {number[]} attackIndexes - индексы клеток атаки
 */
highlightZones(moveIndexes = [], attackIndexes = []) {
  const board = this.boardEl;
  if (!board) return;

  // Сначала очищаем все классы подсветки
  const allBoardCells = board.querySelectorAll('.cell');
  allBoardCells.forEach(cell => {
    cell.classList.remove('move-range', 'attack-range');
  });

  // Добавляем зелёную подсветку хода
  moveIndexes.forEach(i => {
    const targetCell = board.children[i];
    if (targetCell) {
      targetCell.classList.add('move-range');
    }
  });

  // Добавляем красную подсветку атаки
  attackIndexes.forEach(i => {
    const targetCell = board.children[i];
    if (targetCell) {
      targetCell.classList.add('attack-range');
    }
  });
}

  /**
 * Очищает подсветку зон хода и атаки со всех клеток доски
 */
clearHighlight() {
  if (!this.boardEl) return;
  
  const allCells = this.boardEl.querySelectorAll('.cell');
  allCells.forEach(cell => {
    cell.classList.remove('move-range', 'attack-range');
  });
}

  /**
   * Add listener to mouse enter for cell
   *
   * @param callback
   */
  addCellEnterListener(callback) {
    this.cellEnterListeners.push(callback);
  }

  /**
   * Add listener to mouse leave for cell
   *
   * @param callback
   */
  addCellLeaveListener(callback) {
    this.cellLeaveListeners.push(callback);
  }

  /**
   * Add listener to mouse click for cell
   *
   * @param callback
   */
  addCellClickListener(callback) {
    this.cellClickListeners.push(callback);
  }

  /**
   * Add listener to "New Game" button click
   *
   * @param callback
   */
  addNewGameListener(callback) {
    this.newGameListeners.push(callback);
  }

  /**
   * Add listener to "Save Game" button click
   *
   * @param callback
   */
  addSaveGameListener(callback) {
    this.saveGameListeners.push(callback);
  }

  /**
   * Add listener to "Load Game" button click
   *
   * @param callback
   */
  addLoadGameListener(callback) {
    this.loadGameListeners.push(callback);
  }

  onCellEnter(event) {
    event.preventDefault();
    const index = this.cells.indexOf(event.currentTarget);
    this.cellEnterListeners.forEach((o) => o.call(null, index));
  }

  onCellLeave(event) {
    event.preventDefault();
    const index = this.cells.indexOf(event.currentTarget);
    this.cellLeaveListeners.forEach((o) => o.call(null, index));
  }

  onCellClick(event) {
    const index = this.cells.indexOf(event.currentTarget);
    this.cellClickListeners.forEach((o) => o.call(null, index));
  }

  onNewGameClick(event) {
    event.preventDefault();
    this.newGameListeners.forEach((o) => o.call(null));
  }

  onSaveGameClick(event) {
    event.preventDefault();
    this.saveGameListeners.forEach((o) => o.call(null));
  }

  onLoadGameClick(event) {
    event.preventDefault();
    this.loadGameListeners.forEach((o) => o.call(null));
  }

static showError(message) {
  this.showMessage(message, 'error');
}


  static showMessage(message, type = 'info') {
  const container = document.querySelector('#game-container');
  if (!container) return;

  // Создаём элемент сообщения
  const messageEl = document.createElement('div');
  messageEl.textContent = message;
  messageEl.className = `game-message ${type}`;

  // Добавляем в контейнер
  container.appendChild(messageEl);

  // Автоматически удаляем через 3 секунды
  setTimeout(() => {
    if (messageEl.parentNode) {
      messageEl.parentNode.removeChild(messageEl);
    }
  }, 3000);
}


  selectCell(index, color = 'yellow') {
    this.deselectCell(index);
    this.cells[index].classList.add('selected', `selected-${color}`);
  }

  deselectCell(index) {
    const cell = this.cells[index];
    cell.classList.remove(...Array.from(cell.classList)
      .filter((o) => o.startsWith('selected')));
  }

 showCellTooltip(message, index) {
  // Проверка: существует ли массив cells и корректен ли индекс
  if (!this.cells || index < 0 || index >= this.cells.length) {
    console.warn(`Invalid cell index: ${index}. Total cells: ${this.cells?.length}`);
    return;
  }

  const cell = this.cells[index];

  // Проверка: существует ли элемент клетки
  if (!cell) {
    console.warn(`Cell element not found for index: ${index}`);
    return;
  }

  // Устанавливаем атрибут title для нативной подсказки браузера
  cell.title = message;
}

async showDamage(index, damage) {
  // Проверка: существует ли массив cells и корректен ли индекс
  if (!this.cells || index < 0 || index >= this.cells.length) {
    console.warn(`Invalid cell index for damage: ${index}. Total cells: ${this.cells?.length}`);
    return;
  }

  const cell = this.cells[index];
  if (!cell) {
    console.warn(`Cell element not found for damage at index: ${index}`);
    return;
  }

  // Создаём элемент урона
  const damageEl = document.createElement('div');
  damageEl.className = 'damage';
  damageEl.textContent = `-${damage}`;


  // Позиционируем по центру клетки
  damageEl.style.position = 'absolute';
  damageEl.style.left = '50%';
  damageEl.style.top = '50%';
  damageEl.style.transform = 'translate(-50%, -50%)';
  damageEl.style.zIndex = '999';
  damageEl.style.color = '#f00';
  damageEl.style.fontWeight = 'bold';
  damageEl.style.pointerEvents = 'none'; // чтобы не мешать кликам

  cell.appendChild(damageEl);

  // Удаляем элемент после завершения анимации
  return new Promise((resolve) => {
    damageEl.addEventListener('animationend', () => {
      if (damageEl.parentNode) {
        damageEl.parentNode.removeChild(damageEl);
      }
      resolve();
    }, { once: true });
  });
}

  setCursor(cursor) {
    this.boardEl.style.cursor = cursor;
  }

  checkBinding() {
    if (this.container === null) {
      throw new Error('GamePlay not bind to DOM');
    }
  }

  hideCellTooltip() {
  if (this.cells) {
    this.cells.forEach(cell => {
      if (cell) cell.title = ''; // очищаем атрибут title у всех клеток
    });
  }
}

}