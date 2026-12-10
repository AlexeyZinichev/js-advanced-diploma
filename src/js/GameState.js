export default class GameState {
  constructor() {
    this.currentLevel = 1; // 1..4
    this.currentTurn = 'player'; // 'player' | 'computer' — игрок всегда начинает
    this.selectedCell = null; // индекс выбранной клетки, или null
    this.score = 0; // очки текущей игры (если считаете)
    this.maxScore = 0; // максимум за все игры — не сбрасывается при New Game
    this.playerTeam = []; // массив plain-объектов PositionedCharacter (сериализуемые)
    this.computerTeam = [];
  }

  static from(object) {
    if (!object || typeof object !== 'object') {
      throw new Error('GameState.from: передан не объект');
    }
    const state = new GameState();
    Object.assign(state, object);
    return state;
  }
}
