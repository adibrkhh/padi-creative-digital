import * as migration_20261108_213308_initial_media from './20261108_213308_initial_media';
import * as migration_20261125_090000_access_control from './20261125_090000_access_control';
import * as migration_20261125_100000_users_auth from './20261125_100000_users_auth';

export const migrations = [
  {
    up: migration_20261108_213308_initial_media.up,
    down: migration_20261108_213308_initial_media.down,
    name: '20261108_213308_initial_media'
  },
  {
    up: migration_20261125_090000_access_control.up,
    down: migration_20261125_090000_access_control.down,
    name: '20261125_090000_access_control'
  },
  {
    up: migration_20261125_100000_users_auth.up,
    down: migration_20261125_100000_users_auth.down,
    name: '20261125_100000_users_auth'
  },
];
