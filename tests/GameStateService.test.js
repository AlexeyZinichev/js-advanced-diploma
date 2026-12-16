import GameStateService from '../src/js/GameStateService';
import GameState from '../src/js/GameState';

describe('GameStateService.load', () => {
  let service, gamePlayMock;

  beforeEach(() => {
    gamePlayMock = { showError: jest.fn() };
    service = new GameStateService(gamePlayMock);
    localStorage.clear();
  });

  test('успешная загрузка возвращает GameState', () => {
    const plain = { currentLevel: 2, currentTurn: 'player', maxScore: 120, playerTeam: [], computerTeam: [] };
    localStorage.setItem('retro-game-state', JSON.stringify(plain));
    const state = service.load();
    expect(state).toBeInstanceOf(GameState);
    expect(state.currentLevel).toBe(2);
    expect(state.maxScore).toBe(120);
  });

  test('неуспешная загрузка выбрасывает ошибку', () => {
    localStorage.setItem('retro-game-state', 'not-json');
    expect(() => service.load()).toThrow();
  });

  test('при пустой localStorage — ошибка', () => {
    expect(() => service.load()).toThrow();
  });
});
