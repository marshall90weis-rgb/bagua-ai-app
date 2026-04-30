module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testMatch: ['**/__tests__/**/*.test.ts'],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx'],
  transform: {
    '^.+\\.tsx?$': ['ts-jest', {
      tsconfig: 'tsconfig.json',
    }],
  },
  moduleNameMapper: {
    '^@react-native-async-storage/async-storage$': '<rootDir>/src/lib/__tests__/__mocks__/asyncStorage.ts',
  },
  collectCoverageFrom: [
    'src/lib/**/*.ts',
    '!src/lib/mockApi.ts',
    '!src/lib/dailyQuotes.ts',
    '!src/lib/notifications.ts',
    '!src/lib/sharing.ts',
    '!src/lib/purchases.ts',
    '!src/lib/api.ts',
  ],
};
