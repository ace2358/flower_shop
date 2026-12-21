import * as migration_20261215_084752_initial from './20261215_084752_initial';
import * as migration_20261215_085541_add_user_roles from './20261215_085541_add_user_roles';
import * as migration_20261215_095758_site_settings_and_footer_policies from './20261215_095758_site_settings_and_footer_policies';
import * as migration_20261215_100053_media_sizes_and_required_alt from './20261215_100053_media_sizes_and_required_alt';
import * as migration_20261215_100206_categories_type_content_drafts from './20261215_100206_categories_type_content_drafts';
import * as migration_20261215_100344_products from './20261215_100344_products';
import * as migration_20261215_100424_delivery_areas from './20261215_100424_delivery_areas';
import * as migration_20261215_100541_orders from './20261215_100541_orders';
import * as migration_20261215_100603_posts_excerpt_related_products from './20261215_100603_posts_excerpt_related_products';
import * as migration_20261217_080317_pages_shop_blocks_and_link_targets from './20261217_080317_pages_shop_blocks_and_link_targets';

export const migrations = [
  {
    up: migration_20261215_084752_initial.up,
    down: migration_20261215_084752_initial.down,
    name: '20261215_084752_initial',
  },
  {
    up: migration_20261215_085541_add_user_roles.up,
    down: migration_20261215_085541_add_user_roles.down,
    name: '20261215_085541_add_user_roles',
  },
  {
    up: migration_20261215_095758_site_settings_and_footer_policies.up,
    down: migration_20261215_095758_site_settings_and_footer_policies.down,
    name: '20261215_095758_site_settings_and_footer_policies',
  },
  {
    up: migration_20261215_100053_media_sizes_and_required_alt.up,
    down: migration_20261215_100053_media_sizes_and_required_alt.down,
    name: '20261215_100053_media_sizes_and_required_alt',
  },
  {
    up: migration_20261215_100206_categories_type_content_drafts.up,
    down: migration_20261215_100206_categories_type_content_drafts.down,
    name: '20261215_100206_categories_type_content_drafts',
  },
  {
    up: migration_20261215_100344_products.up,
    down: migration_20261215_100344_products.down,
    name: '20261215_100344_products',
  },
  {
    up: migration_20261215_100424_delivery_areas.up,
    down: migration_20261215_100424_delivery_areas.down,
    name: '20261215_100424_delivery_areas',
  },
  {
    up: migration_20261215_100541_orders.up,
    down: migration_20261215_100541_orders.down,
    name: '20261215_100541_orders',
  },
  {
    up: migration_20261215_100603_posts_excerpt_related_products.up,
    down: migration_20261215_100603_posts_excerpt_related_products.down,
    name: '20261215_100603_posts_excerpt_related_products',
  },
  {
    up: migration_20261217_080317_pages_shop_blocks_and_link_targets.up,
    down: migration_20261217_080317_pages_shop_blocks_and_link_targets.down,
    name: '20261217_080317_pages_shop_blocks_and_link_targets'
  },
];
