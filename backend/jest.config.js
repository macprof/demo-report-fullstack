module.exports = {
  testEnvironment: "node",
  testMatch: ["**/__tests__/**/*.test.js", "**/tests/**/*.test.js"],
  testTimeout: 15000,
  collectCoverageFrom: [
    "controllers/**/*.js",
    "services/**/*.js",
    "database/**/*.js",
    "routes/**/*.js",
    "!**/__tests__/**",
  ],
  coverageThreshold: {
    global: {
      branches: 30,
      functions: 30,
      lines: 30,
      statements: 30,
    },
  },
};
