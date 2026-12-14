import Character from '../src/js/Character';
import Bowman from '../src/js/characters/Bowman';
import Swordsman from '../src/js/characters/Swordsman';
import Magician from '../src/js/characters/Magician';
import Vampire from '../src/js/characters/Vampire';
import Undead from '../src/js/characters/Undead';
import Daemon from '../src/js/characters/Daemon';

// --- Задача 2: запрет прямого создания базового класса ---

test('new Character(1) выбрасывает ошибку', () => {
  expect(() => new Character(1)).toThrow();
});

// --- Задача 2: наследники создаются без ошибки (все шесть) ---

test('new наследников не выбрасывает', () => {
  [Bowman, Swordsman, Magician, Vampire, Undead, Daemon].forEach((Cls) => {
    expect(() => new Cls(1)).not.toThrow();
  });
});

// --- Задача 2: характеристики 1-го уровня (таблица из задания) ---

const classes = [
  [Bowman,   'bowman',   { attack: 25, defence: 25 }],
  [Swordsman,'swordsman',{ attack: 40, defence: 10 }],
  [Magician, 'magician', { attack: 10, defence: 40 }],
  [Vampire,  'vampire',  { attack: 25, defence: 25 }],
  [Undead,   'undead',   { attack: 40, defence: 10 }],
  [Daemon,   'daemon',   { attack: 10, defence: 10 }],
];

test.each(classes)('%s 1-го уровня: attack=%d, defence=%d, type=%s', (Cls, type, { attack, defence }) => {
  const c = new Cls(1);
  expect(c.attack).toBe(attack);
  expect(c.defence).toBe(defence);
  expect(c.level).toBe(1);
  expect(c.type).toBe(type);
});

// --- Задача 9: levelUp — health = новый уровень + 80, но ≤ 100 ---

test('levelUp: health пересчитывается от нового уровня, не от старого', () => {
  const c = new Swordsman(1);
  c.health = 10;
  c.levelUp();
  expect(c.level).toBe(2);
  expect(c.health).toBe(82); // min(2 + 80, 100)
});

test('levelUp: health не превышает 100 даже при большом запасе', () => {
  const c = new Swordsman(1);
  c.health = 95;
  c.levelUp();
  expect(c.health).toBe(82); // min(2 + 80, 100) = 82, а не 95 и не 100
});

test('levelUp: на 4 уровне health = 84, потолок 100 не достигается', () => {
  const c = new Swordsman(1);
  c.levelUp(); // 2
  c.levelUp(); // 3
  c.levelUp(); // 4
  expect(c.level).toBe(4);
  expect(c.health).toBe(84); // min(4 + 80, 100)
});

// --- Задача 9: attack растёт от оставшейся жизни (процент, не абсолютное) ---

test('levelUp: attack при 50% жизни растёт на 30%', () => {
  const c = new Swordsman(1); // attack 40
  c.health = 25;              // 50% от базового 50
  c.levelUp();
  expect(c.attack).toBe(52);  // max(40, 40 * (80+50)/100) = max(40, 52) = 52
});

test('levelUp: attack при 1% жизни не растёт', () => {
  const c = new Swordsman(1);
  c.health = 0.5;             // 1% от базового 50
  c.levelUp();
  expect(c.attack).toBe(40);  // max(40, 40 * (80+1)/100) = max(40, 32.4) = 40
});

test('levelUp: attack при 100% жизни растёт на 80%', () => {
  const c = new Swordsman(1);
  c.health = 50;              // 100%
  c.levelUp();
  expect(c.attack).toBe(72);  // max(40, 40 * (80+100)/100) = max(40, 72) = 72
});

// --- Задача 2: Daemon(3) — персонаж 1 уровня, дважды повышенный ---

test('Daemon(3): level=3, характеристики пересчитаны дважды', () => {
  const d = new Daemon(3);
  expect(d.level).toBe(3);
  expect(d.attack).toBeGreaterThan(10);  // базовый 10, после 2 levelup вырос
  expect(d.defence).toBeGreaterThan(10);
  expect(d.health).toBeLessThanOrEqual(100);
});

test('Daemon(3): health соответствует 3 уровню', () => {
  const d = new Daemon(3);
  expect(d.health).toBe(83); // min(3 + 80, 100)
});
