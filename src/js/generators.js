import Team from './Team';

export function generateTeam(allowedTypes, maxLevel, count) {
  const gen = characterGenerator(allowedTypes, maxLevel);
  const team = new Team([]);
  for (let i = 0; i < count; i++) {
    team.add(gen.next().value);
  }
  return team;
}

export function* characterGenerator(allowedTypes, maxLevel, typeMap = null) {
  // Если передали строки типов — нужен маппинг на классы
  const map = typeMap || {};

  while (true) {
    const entry = allowedTypes[Math.floor(Math.random() * allowedTypes.length)];

     const Constructor = typeof entry === 'function' ? entry : map[entry];

    if (!Constructor) {
      console.warn('Не найден класс для типа:', entry);
      continue; // пропускаем неизвестный тип
    }

    const level = Math.floor(Math.random() * maxLevel) + 1;
    yield new Constructor(level);
  }
}