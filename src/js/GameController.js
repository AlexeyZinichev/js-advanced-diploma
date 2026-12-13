import themes from './themes';
import {
  calcTileType, characterInfo, calcDistance, cellsInRange, getMoveRange, getAttackRange,
} from './utils';
import { characterGenerator, generateTeam } from './generators';
import Team from './Team';
import PositionedCharacter from './PositionedCharacter';
import GameState from './GameState';
import Bowman from './characters/Bowman';
import Swordsman from './characters/Swordsman';
import Magician from './characters/Magician';
import Vampire from './characters/Vampire';
import Undead from './characters/Undead';
import Daemon from './characters/Daemon';
import Zombie from './characters/Zombie';
import Generic from './characters/Generic';
import GamePlay from './GamePlay';

const PLAYER_TYPES = ['bowman', 'swordsman', 'magician'];
const PLAYER_CLASSES = [Bowman, Swordsman, Magician, Generic];
const COMPUTER_CLASSES = [Vampire, Undead, Daemon, Zombie];
const BOARD_SIZE = 8;

const themeByLevel = {
  1: themes.prairie,
  2: themes.desert,
  3: themes.arctic,
  4: themes.mountain,
};

const BY_TYPE = {
  bowman: Bowman, swordsman: Swordsman, magician: Magician, vampire: Vampire, undead: Undead, daemon: Daemon, zombie: Zombie, generic: Generic,
};

export default class GameController {
  constructor(gamePlay, stateService) {
    this.gamePlay = gamePlay;
    this.stateService = stateService;
    this.gameState = new GameState();
    this.playerTeam = new Team();
    this.computerTeam = new Team();
    this.playerPositioned = [];
    this.computerPositioned = [];
    this.gameOver = false;
  }

  async init() {
    this.gamePlay.bindToDOM(document.getElementById('game-container'));
    this.gamePlay.addSaveGameListener(this.onSaveGameClick.bind(this));
    this.gamePlay.addCellEnterListener(this.onCellEnter.bind(this));
    this.gamePlay.addCellLeaveListener(this.onCellLeave.bind(this));
    this.gamePlay.addCellClickListener(this.onCellClick.bind(this));
    this.gamePlay.addNewGameListener(this.onNewGame.bind(this));
    this.gamePlay.addLoadGameListener(this.onLoadGameClick.bind(this));

    try {
  const loaded = this.stateService.load();
  this.gameState = loaded;
  
  this.playerPositioned = (loaded.playerTeam || []).map(p => 
    this.restorePositioned(p)
  );
  this.computerPositioned = (loaded.computerTeam || []).map(p => 
    this.restorePositioned(p)
  );
  
  this.playerTeam.characters = this.playerPositioned.map(p => p.character);
  this.computerTeam.characters = this.computerPositioned.map(p => p.character);

  this.gamePlay.drawUi(themeByLevel[this.gameState.currentLevel] || themes.prairie);
  this.gamePlay.redrawPositions([...this.playerPositioned, ...this.computerPositioned]);

  return; // ← вот это главное! Выходим из init(), не генерируем новый уровень
} catch (e) {
  console.log('Не удалось загрузить сохранение:', e);
  // Только если загрузки нет — стартуем с начала
  this.startLevel(1);
}
  }

 startLevel(level) {
  console.log('=== startLevel вызван ===');
  console.log('Уровень:', level);

  // Обновляем состояние игры
  this.gameState.currentLevel = level;
  this.gameState.currentTurn = 'player';
  this.gameState.selectedCell = null;

  // Генерируем команды ОДИН раз
  console.log('Генерация уровня', level);
  this.playerTeam = generateTeam(PLAYER_CLASSES, level, 4);
  console.log('playerTeam:', this.playerTeam.characters.map(c => c.type));
  this.computerTeam = generateTeam(COMPUTER_CLASSES, level, 4);
  console.log('computerTeam:', this.computerTeam.characters.map(c => c.type));

  // Позиционируем персонажей
  this.playerPositioned = this.bindToColumns(this.playerTeam, [0, 1]);
  this.computerPositioned = this.bindToColumns(this.computerTeam, [6, 7]);

  // Отрисовка
  this.gamePlay.drawUi(themeByLevel[level] || themes.prairie);
  this.gamePlay.redrawPositions([...this.playerPositioned, ...this.computerPositioned]);

}

  bindToColumns(team, columns) {
    const all = [];
    for (let row = 0; row < BOARD_SIZE; row++) {
      for (const col of columns) all.push(row * BOARD_SIZE + col);
    }
    for (let i = all.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [all[i], all[j]] = [all[j], all[i]];
    }
    return team.characters.slice(0, 4).map((c, i) => new PositionedCharacter(c, all[i]));
  }

  restorePositioned(plain) {
  const c = plain.character;
  
  let type = String(c.type).toLowerCase();
  if (type === 'swordsmen') type = 'swordsman';  
  if (type === 'deamon') type = 'daemon';         
  const cls = BY_TYPE[type] || Bowman; 
  const char = new cls(c.level);
  char.health = c.health;
  char.attack = c.attack;
  char.defence = c.defence;
  return new PositionedCharacter(char, plain.position);
}

onCellEnter(index) {
  if (this.gameOver) return;

  const pc = this.findAt(index);
  if (pc) this.gamePlay.showCellTooltip(characterInfo(pc.character), index);

  const selected = this.gameState.selectedCell;
  
  // Чистим подсветку сразу
  this.gamePlay.clearHighlight();

  if (selected === null) {
    this.gamePlay.setCursor('auto');
    return;
  }

  const selectedCharObj = this.findAt(selected);
  if (!selectedCharObj) return;
  const selectedChar = selectedCharObj.character;

  const moveRange = getMoveRange(selectedChar.type);
  const attackRange = getAttackRange(selectedChar.type);
  
  const moveCells = cellsInRange(selected, moveRange, BOARD_SIZE);
  const attackCells = cellsInRange(selected, attackRange, BOARD_SIZE);

  // Безопасная проверка типа
  let isPlayerHere = false;
  if (pc && pc.character) {
    isPlayerHere = PLAYER_TYPES.includes(pc.character.type);
  }

  // Подсвечиваем ТОЛЬКО если курсор на пустой клетке или своём персонаже
  if (!pc || isPlayerHere) {
    this.gamePlay.highlightCells(moveCells, 'move-range');
  }
  if (pc && !isPlayerHere) {
    this.gamePlay.highlightCells(attackCells, 'attack-range');
  }

  // Логика курсора
  if (isPlayerHere) {
    this.gamePlay.setCursor('pointer');
  } else if (!pc && moveCells.includes(index)) {
    this.gamePlay.setCursor('pointer');
  } else if (pc && !isPlayerHere && attackCells.includes(index)) {
    this.gamePlay.setCursor('crosshair');
  } else {
    this.gamePlay.setCursor('notallowed');
  }
}

  onCellLeave(index) {
    this.gamePlay.hideCellTooltip(index);
    this.gamePlay.clearHighlight();
    this.gamePlay.deselectCell(index);
  }

  async onCellClick(index) {
    if (this.gameOver) return;

    const pc = this.findAt(index);
    const isPlayer = pc && this.isPlayerType(pc.character.type);
    const selected = this.gameState.selectedCell;

    if (isPlayer) {
      if (selected !== null) this.gamePlay.deselectCell(selected);
      this.gameState.selectedCell = index;
      this.gamePlay.selectCell(index);
      return;
    }

    if (selected !== null && !pc) {
      const selChar = this.findAt(selected).character;
      const moveCells = cellsInRange(selected, getMoveRange(selChar.type), BOARD_SIZE);
      if (!moveCells.includes(index)) {
        GamePlay.showError('Недопустимое перемещение');
        return;
      }
      const moved = this.findAt(selected);
      moved.position = index;
      this.gamePlay.redrawPositions([...this.playerPositioned, ...this.computerPositioned]);
      this.clearSelection();
      await this.endTurn();
      return;
    }

    if (selected !== null && pc && !isPlayer) {
  const selChar = this.findAt(selected).character;
  const attackCells = cellsInRange(selected, getAttackRange(selChar.type), BOARD_SIZE);
  if (!attackCells.includes(index)) {
    GamePlay.showError('Недопустимая атака');
    return;
  }

  if (!pc || !pc.character) {
  console.warn('Попытка атаковать несуществующего врага');
  this.clearSelection(); return;
 }

  const damage = Math.max(selChar.attack - pc.character.defence, selChar.attack * 0.1);
  pc.character.health -= damage;

  await this.gamePlay.showDamage(index, Math.round(damage));

  this.gamePlay.redrawPositions([...this.playerPositioned, ...this.computerPositioned]);

  if (pc.character.health <= 0) {
  console.log('Здоровье врага:', pc.character.health, 'Урон:', damage);
  console.log('Счёт ДО начисления:', this.gameState.score);
  
  this.computerPositioned = this.computerPositioned.filter(p => p !== pc);
  this.computerTeam.characters = this.computerTeam.characters.filter(c => c !== pc.character);
  
  this.gameState.score += 10;
  console.log('Счёт ПОСЛЕ начисления:', this.gameState.score); // ← добавь это
  
  this.gamePlay.updateHeader(this.gameState);
}

  this.clearSelection();
  await this.endTurn();
}
  
}

  findAt(index) {
    return this.playerPositioned.find((p) => p.position === index)
      || this.computerPositioned.find((p) => p.position === index);
  }

  isPlayerType(type) {
    return PLAYER_TYPES.includes(type);
  }

  clearSelection() {
    if (this.gameState.selectedCell !== null) {
      this.gamePlay.deselectCell(this.gameState.selectedCell);
    }
    this.gameState.selectedCell = null;
  }

  async endTurn() {
    if (this.computerPositioned.length === 0) {
      await this.finishLevel();
      return;
    }
    if (this.playerPositioned.length === 0) {
      this.gameOver = true;
      return;
    }

    this.gameState.currentTurn = 'computer';
    await this.computerMove();

    if (this.playerPositioned.length === 0) {
      this.gameOver = true;
      return;
    }
    this.gameState.currentTurn = 'player';

       this.stateService.save(this.gameState);
}

  async computerMove() {
    if (this.computerPositioned.length === 0) return;

    const attacker = this.computerPositioned[0];
    const range = getAttackRange(attacker.character.type);
    const target = this.playerPositioned.find((p) => cellsInRange(attacker.position, range, BOARD_SIZE).includes(p.position));

    if (target) {
      const damage = Math.max(attacker.character.attack - target.character.defence, attacker.character.attack * 0.1);
      target.character.health -= damage;
      await this.gamePlay.showDamage(target.position, Math.round(damage));
      this.gamePlay.redrawPositions([...this.playerPositioned, ...this.computerPositioned]);

      if (target.character.health <= 0) {
        this.playerPositioned = this.playerPositioned.filter((p) => p !== target);
        this.playerTeam.characters = this.playerTeam.characters.filter((c) => c !== target.character);
      }
    } else {
      const closest = this.playerPositioned.reduce((a, b) => (calcDistance(attacker.position, a.position, BOARD_SIZE) < calcDistance(attacker.position, b.position, BOARD_SIZE) ? a : b));
      const moveCells = cellsInRange(attacker.position, getMoveRange(attacker.character.type), BOARD_SIZE)
        .filter((i) => !this.isOccupied(i));
      if (moveCells.length > 0) {
        attacker.position = moveCells[0];
        this.gamePlay.redrawPositions([...this.playerPositioned, ...this.computerPositioned]);
      }
    }
  }

  isOccupied(index) {
    return this.playerPositioned.some((p) => p.position === index)
      || this.computerPositioned.some((p) => p.position === index);
  }

  async finishLevel() {
  // Повышаем уровень выживших персонажей игрока
  this.playerTeam.characters.filter(c => c.health > 0).forEach(c => c.levelUp());

  const nextLevel = this.gameState.currentLevel + 1;

  // Обновляем максимальный счёт за все игры
  this.gameState.maxScore = Math.max(this.gameState.maxScore, this.gameState.score || 0);

  this.stateService.save(this.gameState);

  this.startLevel(nextLevel);
}

  onNewGame() {
    console.log('Новая игра');
    this.gameState.maxScore = Math.max(this.gameState.maxScore, this.gameState.score || 0);
    this.gameState = new GameState();
    this.gameOver = false;
    this.startLevel(1);
  }

 onSaveGameClick() {
  console.log('Кнопка Save нажата');
  try {
    this.syncStateFromBoard();
    this.stateService.save(this.gameState);
    console.log('Сохранение прошло успешно');
  } catch (e) {
    console.error('Ошибка сохранения:', e);
  }
}

onLoadGameClick() {
  console.log('Кнопка Load нажата');
  try {
    const loaded = this.stateService.load();
    console.log('Данные загружены:', loaded);

    if (!loaded || !loaded.playerTeam) {
      console.warn('Нет сохранённых данных');
      GamePlay.showError('Нет сохранённой игры');
      return;
    }

    // Восстанавливаем состояние
    this.gameState = loaded;

    // Пересоздаём позиционированные команды из загруженных данных
    this.playerPositioned = (loaded.playerTeam || []).map(p => 
      this.restorePositioned(p)
    );
    this.computerPositioned = (loaded.computerTeam || []).map(p => 
      this.restorePositioned(p)
    );

    // Обновляем ссылки в командах (если они используются отдельно)
    this.playerTeam.characters = this.playerPositioned.map(p => p.character);
    this.computerTeam.characters = this.computerPositioned.map(p => p.character);

    // Перерисовываем поле с загруженным состоянием
    this.gamePlay.drawUi(
      themeByLevel[this.gameState.currentLevel] || themes.prairie
    );
    this.gamePlay.redrawPositions([
      ...this.playerPositioned,
      ...this.computerPositioned
    ]);

    console.log('Игра загружена и отрисована');

  } catch (e) {
    console.error('Ошибка загрузки:', e);
    GamePlay.showError('Не удалось загрузить сохранение');
  }
}

syncStateFromBoard() {
  this.gameState.playerTeam = this.playerPositioned.map(p => ({
    character: {
      type: p.character.type,
      level: p.character.level,
      health: p.character.health,
      attack: p.character.attack,
      defence: p.character.defence
    },
    position: p.position
  }));

  this.gameState.computerTeam = this.computerPositioned.map(p => ({
    character: {
      type: p.character.type,
      level: p.character.level,
      health: p.character.health,
      attack: p.character.attack,
      defence: p.character.defence
    },
    position: p.position
  }));
}
}

