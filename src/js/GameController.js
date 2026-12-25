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
const PLAYER_CLASSES = [Bowman, Swordsman, Magician];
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
  this.gameState.selectedCell = null;
  this.gameOver = false;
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
  GamePlay.showError('Не удалось загрузить сохранение');
  this.startLevel(1);
}
  }

 startLevel(level) {
  // Обновляем состояние игры
  this.gameState.currentLevel = level;
  this.gameState.currentTurn = 'player';
  this.gameState.selectedCell = null;

  // Генерируем команды ОДИН раз
  this.playerTeam = generateTeam(PLAYER_CLASSES, level, 3);
  this.computerTeam = generateTeam(COMPUTER_CLASSES, level, 3);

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
  this.gamePlay.hideCellTooltip();

  const character = this.findAt(index);
  if (character) {
    const info = `🎖${character.character.level} ⚔${character.character.attack} 🛡${character.character.defence} ❤${character.character.health}`;
    this.gamePlay.showCellTooltip(info, index);
  }

  let cursorType = 'default';
  if (this.gameState.selectedCell !== null) {
    const selectedChar = this.findAt(this.gameState.selectedCell);
    if (selectedChar) {
      const moveRange = cellsInRange(selectedChar.position, getMoveRange(selectedChar.character.type), BOARD_SIZE);
      const attackRange = cellsInRange(selectedChar.position, getAttackRange(selectedChar.character.type), BOARD_SIZE);

      if (character && this.isPlayerCharacter(character)) {
        cursorType = 'pointer';
      } else if (character && attackRange.includes(index) && this.isEnemy(character)) {
        cursorType = 'crosshair';
      } else if (!character && moveRange.includes(index)) {
        cursorType = 'pointer';
      } else {
        cursorType = 'notallowed';
      }
    }
  }
  this.gamePlay.setCursor(cursorType);
}

  onCellLeave(index) {
    this.gamePlay.hideCellTooltip();
  }

async onCellClick(index) {
  if (this.gameOver) return;


  const pc = this.findAt(index);
  const isPlayer = Boolean(pc && pc.character && this.isPlayerType(pc.character.type));
  const selected = this.gameState.selectedCell;

  if (isPlayer) {
  if (selected != null) this.gamePlay.deselectCell(selected);
  this.gameState.selectedCell = index;
  this.gamePlay.selectCell(index);

  // Подсвечиваем зоны сразу после выбора
  const moveRange = cellsInRange(index, getMoveRange(pc.character.type), BOARD_SIZE)
    .filter((i) => !this.findAt(i));
  const attackRange = cellsInRange(index, getAttackRange(pc.character.type), BOARD_SIZE)
    .filter((i) => {
      const c = this.findAt(i);
      return c && this.isEnemy(c);
    });
  
    this.gamePlay.highlightZones(moveRange, attackRange);
  return;
}

  if (selected == null) return;

  const moved = this.findAt(selected);
  if (!moved || !moved.character) {
    this.clearSelection();
    return;
  }
  const selChar = moved.character;

  if (!pc) {
    const moveCells = cellsInRange(selected, getMoveRange(selChar.type), BOARD_SIZE);
    if (!moveCells.includes(index)) {
      GamePlay.showError('Недопустимое перемещение');
      return;
    }
    moved.position = index;
    this.gamePlay.redrawPositions([...this.playerPositioned, ...this.computerPositioned]);
    this.clearSelection();
    await this.endTurn();
    return;
  }

  // Объявляем и инициализируем target
  const target = pc; // target — это персонаж на выбранной клетке

  if (!this.isPlayerCharacter(target)) {
    const attackCells = cellsInRange(selected, getAttackRange(selChar.type), BOARD_SIZE);
    if (!attackCells.includes(index)) {
      GamePlay.showError('Недопустимая атака');
      return;
    }

    // Расчёт урона
    const damage = Math.max(selChar.attack - target.character.defence, selChar.attack * 0.1);
    target.character.health -= damage;

    // Показываем анимацию урона
    await this.gamePlay.showDamage(target.position, Math.round(damage));
    this.gamePlay.redrawPositions([...this.playerPositioned, ...this.computerPositioned]);

    if (target.character.health <= 0) {
      this.computerPositioned = this.computerPositioned.filter((p) => p !== target);
      this.computerTeam.characters = this.computerTeam.characters.filter((c) => c !== target.character);
      this.gameState.score += 10;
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

  isPlayerCharacter(character) {
  if (!character || !character.character) return false;
  return PLAYER_TYPES.includes(character.character.type);
}


  clearSelection() {
    if (this.gameState.selectedCell != null) {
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
    this.syncStateFromBoard();
    this.stateService.save(this.gameState);
}

 async computerMove() {
  if (this.computerPositioned.length === 0) return;

  // Пауза для плавности игры (0.5 с)
  await new Promise(resolve => setTimeout(resolve, 500));

  for (const attacker of this.computerPositioned) {
    const target = this.chooseComputerTarget(attacker);

    if (target) {
      // Атака с расчётом урона
      const damage = Math.max(
        attacker.character.attack - target.character.defence,
        attacker.character.attack * 0.1
      );
      target.character.health -= damage;
      await this.gamePlay.showDamage(target.position, Math.round(damage));
      this.gamePlay.redrawPositions([...this.playerPositioned, ...this.computerPositioned]);

      // Удаление мёртвого персонажа
      if (target.character.health <= 0) {
        this.playerPositioned = this.playerPositioned.filter(p => p !== target);
        this.playerTeam.characters = this.playerTeam.characters.filter(c => c !== target.character);
      }
    } else {
      // Перемещение к ближайшему игроку
      await this.moveComputerTowardsPlayer(attacker);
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

  try {
    this.syncStateFromBoard();
    this.stateService.save(this.gameState);
    
  } catch (e) {
    console.error('Ошибка сохранения:', e);
  }
}

onLoadGameClick() {

  try {
    const loaded = this.stateService.load();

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

chooseComputerTarget(attacker) {
  const range = getAttackRange(attacker.character.type);
  const validTargets = this.playerPositioned.filter(target =>
    cellsInRange(attacker.position, range, BOARD_SIZE).includes(target.position)
  );

  if (validTargets.length === 0) return null;

  // Стратегия: 20 % шанс атаковать случайного, 15 % — самого сильного, иначе — самого слабого
  const random = Math.random();
  if (random < 0.2) {
    // Случайный выбор
    const randomIndex = Math.floor(Math.random() * validTargets.length);
    return validTargets[randomIndex];
  } else if (random < 0.35) {
    // Атаковать самого сильного (по атаке)
    return validTargets.reduce((strongest, current) =>
      current.character.attack > strongest.character.attack ? current : strongest
    );
  } else {
    // Атаковать самого слабого (по здоровью)
    return validTargets.reduce((weakest, current) =>
      current.character.health < weakest.character.health ? current : weakest
    );
  }
}

async moveComputerTowardsPlayer(attacker) {
 // Находим ближайшего игрока
const closestPlayer = this.playerPositioned.reduce((closest, player) => {
  const currentDistance = calcDistance(attacker.position, closest.position, BOARD_SIZE);
  const newDistance = calcDistance(attacker.position, player.position, BOARD_SIZE);
  return newDistance < currentDistance ? player : closest;
});

// Получаем доступные клетки для перемещения
const moveRange = getMoveRange(attacker.character.type);
const availableMoves = cellsInRange(attacker.position, moveRange, BOARD_SIZE)
  .filter(index => !this.isOccupied(index));

// Если доступных ходов нет — выходим из метода
if (availableMoves.length === 0) {
  return; // ← Добавь эту проверку!
}

// Выбираем лучшую клетку (ближайшую к игроку)
let bestMove;
if (availableMoves.length > 0) {
  bestMove = availableMoves.reduce((best, index) => {
    const currentDistance = calcDistance(best, closestPlayer.position, BOARD_SIZE);
    const newDistance = calcDistance(index, closestPlayer.position, BOARD_SIZE);
    return newDistance < currentDistance ? index : best;
  });
  
  attacker.position = bestMove;
  this.gamePlay.redrawPositions([...this.playerPositioned, ...this.computerPositioned]);
}
}

isEnemy(character) {
  if (!character || !character.character) return false;
  return !this.isPlayerType(character.character.type);
}

clearSelection() {
  if (this.gameState.selectedCell != null) {
    this.gamePlay.deselectCell(this.gameState.selectedCell);
  }
  this.gameState.selectedCell = null;
  this.gamePlay.clearHighlight(); // очищаем подсветку при снятии выделения
}
}
