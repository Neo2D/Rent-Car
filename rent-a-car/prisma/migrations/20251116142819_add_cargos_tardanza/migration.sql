-- AlterTable
ALTER TABLE "public"."rentas" ADD COLUMN     "cargoPorDiaTardanza" DECIMAL(8,2),
ADD COLUMN     "diasRetraso" INTEGER DEFAULT 0,
ADD COLUMN     "montoCargoTardanza" DECIMAL(10,2);
