import * as migration_20261215_084752_initial from './20261215_084752_initial';
import * as migration_20261215_085541_add_user_roles from './20261215_085541_add_user_roles';

export const migrations = [
  {
    up: migration_20261215_084752_initial.up,
    down: migration_20261215_084752_initial.down,
    name: '20261215_084752_initial',
  },
  {
    up: migration_20261215_085541_add_user_roles.up,
    down: migration_20261215_085541_add_user_roles.down,
    name: '20261215_085541_add_user_roles'
  },
];
