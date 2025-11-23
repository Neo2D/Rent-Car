-- AlterTable
ALTER TABLE "public"."inspecciones" ADD COLUMN     "danosVehiculo" TEXT,
ADD COLUMN     "tieneMultasActivas" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "tipoMultas" TEXT;
