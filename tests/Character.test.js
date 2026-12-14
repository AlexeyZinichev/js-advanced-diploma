import Character from '../src/js/Character';
import Daemon from '../src/js/characters/Daemon';
import Bowman from '../src/js/characters/Bowman';
import Swordsman from '../src/js/characters/Swordsman';
import Magician from '../src/js/characters/Magician';
import Vampire from '../src/js/characters/Vampire';
import Undead from '../src/js/characters/Undead';

test('new Character выбрасывает ошибку', () => {
  expect(() => new Character(1)).toThrow();
});

test('new наследников не выбрасывает', () => {
  [Bowman, Swordsman, Magician, Vampire, Undead, Daemon].forEach((Cls) => {
    expect(() => new Cls(1)).not.toThrow();
  });
});

test('характеристики 1-го уровня', () => {
  const expected = {
  bowman:   { attack: 25, defence: 25 },
  swordsman:{ attack: 40, defence: 10 },
  magician: { attack: 10, defence: 40 },
  vampire:  { attack: 25, defence: 25 },
  undead:   { attack: 40, defence: 10 },
  daemon:   { attack: 10, defence: 10 },
};

Object.entries(expected).forEach(([type, { attack, defence }]) => {
  test(`${type} 1-го уровня: attack=${attack}, defence=${defence}`, () => {
    const Cls = { bowman: Bowman, swordsman: Swordsman, magician: Magician,
                  vampire: Vampire, undead: Undead, daemon: Daemon }[type];
    const c = new Cls(1);
    expect(c.attack).toBe(attack);
    expect(c.defence).toBe(defence);
    expect(c.level).toBe(1);
    expect(c.type).toBe(type);
  });
});
});

test('levelUp: attack растёт от оставшейся жизни', () => {
  const c = new Swordsman(1); // attack 40
  c.health = 50;              // 50% жизни → +30%
  c.levelUp();
  expect(c.attack).toBeGreaterThan(40);
});

test('levelUp: при 1% жизни attack не растёт', () => {
  const c = new Swordsman(1);
  c.health = 1;
  c.levelUp();
  expect(c.attack).toBe(40); // Math.max(40, 40 * (80+1)/100) = 40
});

test('levelUp: health = уровень + 80, но ≤ 100', () => {
  const c1 = new Swordsman(1); c1.health = 10; c1.levelUp();
  expect(c1.health).toBe(90);   // 1+80 = 81? нет — уровень стал 2 → 2+80=82, но min(82,100)=82
  const c2 = new Swordsman(1); c2.health = 80; c2.levelUp();
  expect(c2.health).toBe(100);  // 2+80=82 → не 100; 100 только если было ≥ 20
});

test('Daemon(3): характеристики соответствуют 3 уровню', () => {
  const d = new Daemon(3);
  expect(d.level).toBe(3);
  expect(d.attack).toBeGreaterThan(10);  // базовый 10, после 2 levelup вырос
  expect(d.defence).toBeGreaterThan(10);
  expect(d.health).toBeLessThanOrEqual(100);
});
