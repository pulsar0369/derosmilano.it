import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "restaurant_info" ADD COLUMN "whatsapp" varchar;
  ALTER TABLE "restaurant_info_locales" ADD COLUMN "whatsapp_message" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "restaurant_info" DROP COLUMN "whatsapp";
  ALTER TABLE "restaurant_info_locales" DROP COLUMN "whatsapp_message";`)
}
