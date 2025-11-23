-- DropForeignKey
ALTER TABLE "public"."rentas" DROP CONSTRAINT "rentas_inspeccionId_fkey";

-- AlterTable
ALTER TABLE "public"."rentas" ALTER COLUMN "inspeccionId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "public"."rentas" ADD CONSTRAINT "rentas_inspeccionId_fkey" FOREIGN KEY ("inspeccionId") REFERENCES "public"."inspecciones"("id") ON DELETE SET NULL ON UPDATE CASCADE;
