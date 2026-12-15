import * as migration_20261215_084752_initial from './20261215_084752_initial';

export const migrations = [
  {
    up: migration_20261215_084752_initial.up,
    down: migration_20261215_084752_initial.down,
    name: '20261215_084752_initial'
  },
];
