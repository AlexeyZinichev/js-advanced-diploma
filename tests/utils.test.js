import { calcTileType } from '../src/js/utils';
import { characterInfo } from '../src/js/utils';
import { calcDistance, cellsInRange, getMoveRange, getAttackRange } from '../src/js/utils';

describe('calcTileType (8x8)', () => {
  test('углы', () => {
    expect(calcTileType(0)).toBe('top-left');
    expect(calcTileType(7)).toBe('top-right');
    expect(calcTileType(56)).toBe('bottom-left');
    expect(calcTileType(63)).toBe('bottom-right');
  });

  test('края', () => {
    expect(calcTileType(3)).toBe('top');
    expect(calcTileType(60)).toBe('bottom');
    expect(calcTileType(16)).toBe('left');   // 2-я строка, 0-й столбец
    expect(calcTileType(23)).toBe('right');  // 2-я строка, 7-й столбец
  });

  test('центр', () => {
    expect(calcTileType(18)).toBe('center'); // 2-я строка, 2-й столбец
    expect(calcTileType(27)).toBe('center');
  });

  test('произвольный размер', () => {
    expect(calcTileType(0, 4)).toBe('top-left');
    expect(calcTileType(3, 4)).toBe('top-right');
  });
});

test('мечник: 4 клетки движения, атака — соседняя', () => {
  expect(getMoveRange('swordsman')).toBe(4);
  expect(getAttackRange('swordsman')).toBe(1);
  const moves = cellsInRange(18, 4); // центр поля
  expect(moves).toContain(19);
  expect(moves).toContain(26);
  expect(moves.length).toBeGreaterThan(0);
});

test('маг: 1 клетка движения, атака — 4', () => {
  expect(getMoveRange('magician')).toBe(1);
  expect(getAttackRange('magician')).toBe(4);
});

test('формат информации о персонаже', () => {
  const c = { level: 1, attack: 10, defence: 40, health: 50 };
  expect(characterInfo(c)).toBe('🎖1 ⚔10 🛡40 ❤50');
});
