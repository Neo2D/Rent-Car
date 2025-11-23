-- AlterTable
ALTER TABLE "clientes" ALTER COLUMN "email" SET NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "clientes_email_key" ON "clientes"("email");
