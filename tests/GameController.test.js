jest.mock('../src/js/GameStateService');

jest.mock('../src/js/GamePlay', () => {
  const showErrorMock = jest.fn();
  return {
    __esModule: true,
    default: class {
      static showError = showErrorMock;
      static showMessage = jest.fn();

      bindToDOM() {}
      drawUi() {}
      redrawPositions() {}
      selectCell() {}
      deselectCell() {}
      clearHighlight() {}
      setCursor() {}
      showCellTooltip() {}
      hideCellTooltip() {}
      addCellEnterListener() {}
      addCellLeaveListener() {}
      addCellClickListener() {}
      addNewGameListener() {}
      addSaveGameListener() {}
      addLoadGameListener() {}
    },
    showError: showErrorMock,
  };
});

let GameController;
let showErrorMock;

beforeAll(async () => {
  const module = await import('../src/js/GameController');
  GameController = module.default;

  const gamePlayModule = require('../src/js/GamePlay');
  showErrorMock = gamePlayModule.showError;
});

describe('GameController.init', () => {
  let serviceMock;
  let gamePlayMock;

  beforeEach(() => {
    jest.clearAllMocks(); // чистим ПЕРЕД настройкой, а не после

    const GameStateServiceClass = require('../src/js/GameStateService').default;
    serviceMock = new GameStateServiceClass();
    serviceMock.load.mockImplementation(() => {
      throw new Error('fail');
    });

    // Полный мок со всеми методами, которые дергают init и startLevel
    gamePlayMock = {
      bindToDOM: jest.fn(),
      drawUi: jest.fn(),
      redrawPositions: jest.fn(),
      addSaveGameListener: jest.fn(),
      addCellEnterListener: jest.fn(),
      addCellLeaveListener: jest.fn(),
      addCellClickListener: jest.fn(),
      addNewGameListener: jest.fn(),
      addLoadGameListener: jest.fn(),
      selectCell: jest.fn(),
      deselectCell: jest.fn(),
      clearHighlight: jest.fn(),
      setCursor: jest.fn(),
      showCellTooltip: jest.fn(),
      hideCellTooltip: jest.fn(),
    };
  });

  test('при ошибке load показывает showError и начинает новую игру', async () => {
    const ctrl = new GameController(gamePlayMock, serviceMock); // ← мок с методами
    await ctrl.init();

    expect(showErrorMock).toHaveBeenCalledTimes(1);
    expect(showErrorMock).toHaveBeenCalledWith(
      expect.stringContaining('Не удалось загрузить'),
    );

    expect(ctrl.gameState.currentLevel).toBe(1);
    expect(ctrl.gameState.currentTurn).toBe('player');
  });
});
