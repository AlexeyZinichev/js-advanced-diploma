import { characterGenerator, generateTeam } from '../src/js/generators';
import { Bowman, Swordsman, Magician } from '../src/js/characters';

test('генератор бесконечно выдаёт новых персонажей из allowedTypes', () => {
  const gen = characterGenerator([Bowman, Swordsman, Magician], 2);
  const types = new Set();
  for (let i = 0; i < 50; i++) {
    const c = gen.next().value;
    types.add(c.type);
    expect([1, 2]).toContain(c.level);
  }
  expect(types.size).toBeGreaterThan(1); // не один и тот же класс
});

test('generateTeam — нужное количество и диапазон уровней', () => {
  const team = generateTeam([Bowman, Swordsman, Magician], 3, 4);
  expect(team.characters).toHaveLength(4);
  team.characters.forEach(c => expect(c.level).toBeGreaterThanOrEqual(1));
  team.characters.forEach(c => expect(c.level).toBeLessThanOrEqual(3));
});
