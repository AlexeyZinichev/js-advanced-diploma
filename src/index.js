import './css/style.css';
import GameController from './js/GameController';
import GamePlay from './js/GamePlay';
import GameStateService from './js/GameStateService';
import GameState from './js/GameState'; // ← добавили импорт класса

// 1. Создаём объект состояния игры
const gameState = new GameState();

// 2. Создаём игру, передавая ей состояние (чтобы drawUi знал текущий уровень)
const gamePlay = new GamePlay(gameState);
gamePlay.bindToDOM(document.getElementById('game-container'));

// 3. Сервис хранилища и контроллер
const service = new GameStateService();
const controller = new GameController(gamePlay, service);

// 4. Запускаем инициализацию
controller.init();