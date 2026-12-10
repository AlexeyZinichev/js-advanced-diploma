import GameController from '../src/js/GameController';

// Мокаем GamePlay — нам нужны только showError, drawUi, redrawPositions и addNewGameListener
jest.mock('../src/js/GamePlay', () => {
  return jest.fn().mockImplementation(() => ({
    showError: jest.fn(),
    drawUi: jest.fn(),
    redrawPositions: jest.fn(),
    addCellEnterListener: jest.fn(),
    addCellLeaveListener: jest.fn(),
    addCellClickListener: jest.fn(),
    addNewGameListener: jest.fn(),
  }));
});

// Мокаем GameStateService — именно его load() должен бросать ошибку
jest.mock('../src/js/GameStateService', () => {
  return jest.fn().mockImplementation(() => ({
    load: jest.fn(),
    save: jest.fn(),
  }));
});

describe('GameController.init', () => {
  let gamePlayMock, serviceMock;

  beforeEach(() => {
    gamePlayMock = new (require('../src/js/GamePlay'))();
    serviceMock = new (require('../src/js/GameStateService'))();
    jest.clearAllMocks();
  });

  test('при ошибке load показывает showError и начинает новую игру', () => {
    // arrange — load бросает (как будто localStorage битый или пустой)
    serviceMock.load.mockImplementation(() => { throw new Error('fail'); });

    const ctrl = new GameController(gamePlayMock, serviceMock);

    // act
    ctrl.init();

    // assert
    expect(gamePlayMock.showError).toHaveBeenCalledTimes(1);
    expect(gamePlayMock.showError).toHaveBeenCalledWith(expect.stringContaining('Не удалось загрузить'));

    // после ошибки — не упало, состояние сброшено на уровень 1
    expect(ctrl.gameState.currentLevel).toBe(1);
    expect(ctrl.gameState.currentTurn).toBe('player');
    expect(ctrl.gameState.selectedCell).toBeNull();

    // поле отрисовалось заново (тема prairie для уровня 1)
    expect(gamePlayMock.drawUi).toHaveBeenCalledWith('prairie');
    expect(gamePlayMock.redrawPositions).toHaveBeenCalled();
  });

  test('при успешной load восстанавливает уровень и ход', () => {
    serviceMock.load.mockReturnValue({
      currentLevel: 3,
      currentTurn: 'computer',
      selectedCell: 18,
      score: 40,
      maxScore: 120,
      playerTeam: [],
      computerTeam: [],
    });

    const ctrl = new GameController(gamePlayMock, serviceMock);
    ctrl.init();

    expect(gamePlayMock.showError).not.toHaveBeenCalled();
    expect(ctrl.gameState.currentLevel).toBe(3);
    expect(ctrl.gameState.currentTurn).toBe('computer');
  });
});
