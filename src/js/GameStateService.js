import GameState from './GameState';

const STORAGE_KEY = 'retro-game-state';

export default class GameStateService {
  constructor(gamePlay) {
    this.gamePlay = gamePlay;
  }

  save(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // приватный режим / localStorage недоступен — молча не падаем
      console.warn('GameStateService.save failed', e);
    }
  }

  load() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) throw new Error('No saved state');
    const obj = JSON.parse(raw);
    return GameState.from(obj);
  }
}
