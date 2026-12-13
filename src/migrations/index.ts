import * as migration_20261213_141003_initial from './20261213_141003_initial';

export const migrations = [
  {
    up: migration_20261213_141003_initial.up,
    down: migration_20261213_141003_initial.down,
    name: '20261213_141003_initial'
  },
];
