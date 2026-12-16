module.exports = {
  roots: ['<rootDir>/tests'],
  testEnvironment: 'jsdom',
  transform: {
    '^.+\\.js$': [
      'babel-jest', 
      { 
        presets: ['@babel/preset-env'] 
      }
    ],
  },
  moduleFileExtensions: ['js', 'json', 'node'],
  
  // Добавь этот блок для игнорирования картинок
  moduleNameMapper: {
    '\\.(jpg|jpeg|png|gif|webp|svg)$': '<rootDir>/__mocks__/fileMock.js',
  },
};