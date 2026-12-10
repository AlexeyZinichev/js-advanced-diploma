import Character from '../Character';

export default class Generic extends Character {
  constructor(level = 1) {
    super();
    this.type = 'generic';
    this.health = 80 + level * 10;
    this.attack = 15 + level * 4;
    this.defence = 15 + level * 2;
    this.level = level;
  }
}