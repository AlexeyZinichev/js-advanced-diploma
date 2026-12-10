import Character from '../Character';

export default class Zombie extends Character {
  constructor(level = 1) {
    super();
    this.type = 'zombie';
    this.health = 100 + level * 10;
    this.attack = 20 + level * 5;
    this.defence = 10 + level * 3;
    this.level = level;
  }
}