export default class Character {
  constructor(level) {
    if (new.target === Character) {
      throw new Error('Нельзя создавать экземпляр базового класса Character напрямую');
    }
    this.level = level;
    this.health = 100;
    this.type = 'abstract';
  }

  _growToLevel(targetLevel) {
    for (let i = 1; i < targetLevel; i++) {
      this.levelUp();
    }
  }

  levelUp() {
    this.level = Math.min(this.level + 1, 4);
    this.health = Math.min(this.health + 80, 100);
    const lifePercent = this.health;
    this.attack = Math.max(this.attack, Math.floor(this.attack * (80 + lifePercent) / 100));
    this.defence = Math.max(this.defence, Math.floor(this.defence * (80 + lifePercent) / 100));
  }
}
