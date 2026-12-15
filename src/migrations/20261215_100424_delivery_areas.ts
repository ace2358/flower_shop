import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_delivery_areas_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__delivery_areas_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "delivery_areas" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"district" varchar,
  	"fee" numeric,
  	"same_day_cutoff" varchar DEFAULT '14:00',
  	"intro" jsonb,
  	"meta_title" varchar,
  	"meta_image_id" integer,
  	"meta_description" varchar,
  	"is_active" boolean DEFAULT true,
  	"generate_slug" boolean DEFAULT true,
  	"slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_delivery_areas_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_delivery_areas_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_district" varchar,
  	"version_fee" numeric,
  	"version_same_day_cutoff" varchar DEFAULT '14:00',
  	"version_intro" jsonb,
  	"version_meta_title" varchar,
  	"version_meta_image_id" integer,
  	"version_meta_description" varchar,
  	"version_is_active" boolean DEFAULT true,
  	"version_generate_slug" boolean DEFAULT true,
  	"version_slug" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__delivery_areas_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean,
  	"autosave" boolean
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "delivery_areas_id" integer;
  ALTER TABLE "delivery_areas" ADD CONSTRAINT "delivery_areas_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_delivery_areas_v" ADD CONSTRAINT "_delivery_areas_v_parent_id_delivery_areas_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."delivery_areas"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_delivery_areas_v" ADD CONSTRAINT "_delivery_areas_v_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE UNIQUE INDEX "delivery_areas_district_idx" ON "delivery_areas" USING btree ("district");
  CREATE INDEX "delivery_areas_meta_meta_image_idx" ON "delivery_areas" USING btree ("meta_image_id");
  CREATE INDEX "delivery_areas_is_active_idx" ON "delivery_areas" USING btree ("is_active");
  CREATE UNIQUE INDEX "delivery_areas_slug_idx" ON "delivery_areas" USING btree ("slug");
  CREATE INDEX "delivery_areas_updated_at_idx" ON "delivery_areas" USING btree ("updated_at");
  CREATE INDEX "delivery_areas_created_at_idx" ON "delivery_areas" USING btree ("created_at");
  CREATE INDEX "delivery_areas__status_idx" ON "delivery_areas" USING btree ("_status");
  CREATE INDEX "_delivery_areas_v_parent_idx" ON "_delivery_areas_v" USING btree ("parent_id");
  CREATE INDEX "_delivery_areas_v_version_version_district_idx" ON "_delivery_areas_v" USING btree ("version_district");
  CREATE INDEX "_delivery_areas_v_version_meta_version_meta_image_idx" ON "_delivery_areas_v" USING btree ("version_meta_image_id");
  CREATE INDEX "_delivery_areas_v_version_version_is_active_idx" ON "_delivery_areas_v" USING btree ("version_is_active");
  CREATE INDEX "_delivery_areas_v_version_version_slug_idx" ON "_delivery_areas_v" USING btree ("version_slug");
  CREATE INDEX "_delivery_areas_v_version_version_updated_at_idx" ON "_delivery_areas_v" USING btree ("version_updated_at");
  CREATE INDEX "_delivery_areas_v_version_version_created_at_idx" ON "_delivery_areas_v" USING btree ("version_created_at");
  CREATE INDEX "_delivery_areas_v_version_version__status_idx" ON "_delivery_areas_v" USING btree ("version__status");
  CREATE INDEX "_delivery_areas_v_created_at_idx" ON "_delivery_areas_v" USING btree ("created_at");
  CREATE INDEX "_delivery_areas_v_updated_at_idx" ON "_delivery_areas_v" USING btree ("updated_at");
  CREATE INDEX "_delivery_areas_v_latest_idx" ON "_delivery_areas_v" USING btree ("latest");
  CREATE INDEX "_delivery_areas_v_autosave_idx" ON "_delivery_areas_v" USING btree ("autosave");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_delivery_areas_fk" FOREIGN KEY ("delivery_areas_id") REFERENCES "public"."delivery_areas"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_delivery_areas_id_idx" ON "payload_locked_documents_rels" USING btree ("delivery_areas_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "delivery_areas" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_delivery_areas_v" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "delivery_areas" CASCADE;
  DROP TABLE "_delivery_areas_v" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_delivery_areas_fk";
  
  DROP INDEX "payload_locked_documents_rels_delivery_areas_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "delivery_areas_id";
  DROP TYPE "public"."enum_delivery_areas_status";
  DROP TYPE "public"."enum__delivery_areas_v_version_status";`)
}
