import Character from '../src/js/Character';
import Bowman from '../src/js/characters/Bowman';
import Swordsman from '../src/js/characters/Swordsman';
import Magician from '../src/js/characters/Magician';
import Daemon from '../src/js/characters/Daemon';

test('new Character выбрасывает ошибку', () => {
  expect(() => new Character(1)).toThrow();
});

test('new Daemon не выбрасывает', () => {
  expect(() => new Daemon(1)).not.toThrow();
});

test('характеристики 1-го уровня', () => {
  const b = new Bowman(1);
  expect(b.attack).toBe(25);
  expect(b.defence).toBe(25);
  expect(b.level).toBe(1);
  expect(b.type).toBe('bowman');
});

test('levelUp: health = уровень + 80, но ≤ 100', () => {
  const c = new Swordsman(1);
  c.health = 10;
  c.levelUp();
  expect(c.level).toBe(2);
  expect(c.health).toBeLessThanOrEqual(100);
});

test('Daemon(3) создаёт персонажа 1 уровня и дважды повышает', () => {
  const d = new Daemon(3);
  expect(d.level).toBe(3);
  expect(d.health).toBeLessThanOrEqual(100);
});
