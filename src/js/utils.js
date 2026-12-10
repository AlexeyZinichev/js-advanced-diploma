export function calcTileType(index, boardSize = 8) {
  const row = Math.floor(index / boardSize);
  const col = index % boardSize;
  const last = boardSize - 1;

  if (row === 0 && col === 0) return 'top-left';
  if (row === 0 && col === last) return 'top-right';
  if (row === last && col === 0) return 'bottom-left';
  if (row === last && col === last) return 'bottom-right';
  if (row === 0) return 'top';
  if (row === last) return 'bottom';
  if (col === 0) return 'left';
  if (col === last) return 'right';
  return 'center';
}

export function characterInfo(c) {
  return `🎖${c.level} ⚔${c.attack} 🛡${c.defence} ❤${c.health}`;
}

const MOVE_RANGE = {
  swordsman: 4, skeleton: 4, bowman: 2, vampire: 2, magician: 1, daemon: 1,
};
const ATTACK_RANGE = {
  swordsman: 1, skeleton: 1, bowman: 2, vampire: 2, magician: 4, daemon: 4,
};

export function getMoveRange(type) { return MOVE_RANGE[type]; }
export function getAttackRange(type) { return ATTACK_RANGE[type]; }

export function calcDistance(a, b, boardSize = 8) {
  const ax = a % boardSize; const
    ay = Math.floor(a / boardSize);
  const bx = b % boardSize; const
    by = Math.floor(b / boardSize);
  return Math.max(Math.abs(ax - bx), Math.abs(ay - by));
}

export function cellsInRange(from, range, boardSize = 8) {
  const result = [];
  for (let i = 0; i < boardSize * boardSize; i++) {
    if (calcDistance(from, i, boardSize) <= range && i !== from) result.push(i);
  }
  return result;
}

export function calcHealthLevel(health) {
  if (health > 50) return 'high';
  if (health > 25) return 'medium';
  return 'low';
}
