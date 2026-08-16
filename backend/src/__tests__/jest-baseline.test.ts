// Runtime require: the Jest config is a plain CommonJS file outside the TS
// compilation graph, so TS module resolution must not be involved.
const jestConfig = require('../../jest.config');

/**
 * Contract tests for the Jest baseline (spec: test-baseline-and-migration-safety,
 * requirement "Green Jest Baseline").
 *
 * These assert the Jest configuration guarantees that:
 *  - compiled `dist/` test copies are never collected (stale suite exclusion), and
 *  - only TypeScript tests under `src/__tests__` are executed.
 */
describe('Jest baseline configuration', () => {
  it('excludes node_modules and compiled dist suites from test discovery', () => {
    expect(jestConfig.testPathIgnorePatterns).toEqual(
      expect.arrayContaining(['/node_modules/', '/dist/'])
    );
  });

  it('only collects TypeScript tests under __tests__, never compiled JS copies', () => {
    expect(jestConfig.testMatch).toEqual(
      expect.arrayContaining(['**/__tests__/**/*.test.ts'])
    );

    // A stale compiled copy (backend/dist/__tests__/server.test.js) must be
    // rejected by the ignore patterns even though it matches the default
    // testMatch glob for __tests__ folders.
    const staleCompiledCopy = 'backend/dist/__tests__/server.test.js';
    const rejectedByIgnore = jestConfig.testPathIgnorePatterns.some((pattern: string) =>
      new RegExp(pattern).test(staleCompiledCopy)
    );
    expect(rejectedByIgnore).toBe(true);
  });
});
