const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '../..');
const CONTACT_CENTER = path.join(ROOT, 'packages/contact-center');

describe('webpack builds for published Contact Center packages', () => {
  const originalEnv = process.env.NODE_ENV;

  afterEach(() => {
    process.env.NODE_ENV = originalEnv;
  });

  const loadBaseConfig = (nodeEnv) => {
    if (nodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = nodeEnv;
    let config;
    jest.isolateModules(() => {
      config = require('../../webpack.config');
    });
    return config;
  };

  it.each([
    ['production builds', 'production', false],
    ['development builds', 'development', 'source-map'],
    ['builds without NODE_ENV', undefined, 'source-map'],
  ])('should use a non-eval devtool for %s', (_name, nodeEnv, devtool) => {
    const config = loadBaseConfig(nodeEnv);
    expect(config.devtool).toBe(devtool);
  });

  it('should not let any package build script force development mode', () => {
    const offenders = fs
      .readdirSync(CONTACT_CENTER, {withFileTypes: true})
      .filter((entry) => entry.isDirectory())
      .map((entry) => path.join(CONTACT_CENTER, entry.name, 'package.json'))
      .filter((file) => fs.existsSync(file))
      .map((file) => JSON.parse(fs.readFileSync(file, 'utf8')))
      .filter(({scripts = {}}) => /--mode[= ]development/.test(scripts['build:src'] || ''))
      .map(({name}) => name);
    expect(offenders).toEqual([]);
  });

  it('should not let any package webpack config override the base devtool or mode', () => {
    const offenders = fs
      .readdirSync(CONTACT_CENTER, {withFileTypes: true})
      .filter((entry) => entry.isDirectory())
      .map((entry) => path.join(CONTACT_CENTER, entry.name, 'webpack.config.js'))
      .filter((file) => fs.existsSync(file) && /\b(devtool|mode)\s*:/.test(fs.readFileSync(file, 'utf8')))
      .map((file) => path.relative(ROOT, file));
    expect(offenders).toEqual([]);
  });
});
