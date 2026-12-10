export default class Team {
  constructor(characters = []) {
    this.characters = [...characters];
  }

  add(character) {
    if (!this.characters.includes(character)) this.characters.push(character);
  }
}
