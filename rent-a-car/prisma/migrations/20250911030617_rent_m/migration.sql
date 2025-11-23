-- CreateTable
CREATE TABLE "public"."tipos_vehiculo" (
    "id" SERIAL NOT NULL,
    "descripcion" TEXT NOT NULL,
    "estado" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tipos_vehiculo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."tipos_combustible" (
    "id" SERIAL NOT NULL,
    "descripcion" TEXT NOT NULL,
    "estado" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tipos_combustible_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."marcas" (
    "id" SERIAL NOT NULL,
    "descripcion" TEXT NOT NULL,
    "estado" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "marcas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."modelos" (
    "id" SERIAL NOT NULL,
    "descripcion" TEXT NOT NULL,
    "estado" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "marcaId" INTEGER NOT NULL,

    CONSTRAINT "modelos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."empleados" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "cedula" TEXT NOT NULL,
    "tandaLabor" TEXT NOT NULL,
    "porcientoComision" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "fechaIngreso" TIMESTAMP(3) NOT NULL,
    "email" TEXT,
    "telefono" TEXT,
    "estado" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "empleados_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."clientes" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "cedula" TEXT NOT NULL,
    "noTarjetaCR" TEXT,
    "limiteCredito" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "tipoPersona" TEXT NOT NULL DEFAULT 'FISICA',
    "email" TEXT,
    "telefono" TEXT,
    "direccion" TEXT,
    "estado" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "clientes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."vehiculos" (
    "id" SERIAL NOT NULL,
    "descripcion" TEXT NOT NULL,
    "noChasis" TEXT NOT NULL,
    "noMotor" TEXT NOT NULL,
    "noPlaca" TEXT NOT NULL,
    "estado" BOOLEAN NOT NULL DEFAULT true,
    "disponible" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "tipoVehiculoId" INTEGER NOT NULL,
    "marcaId" INTEGER NOT NULL,
    "modeloId" INTEGER NOT NULL,
    "tipoCombustibleId" INTEGER NOT NULL,

    CONSTRAINT "vehiculos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."usuarios" (
    "id" SERIAL NOT NULL,
    "googleId" TEXT,
    "email" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "avatar" TEXT,
    "esAdmin" BOOLEAN NOT NULL DEFAULT false,
    "estado" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "empleadoId" INTEGER,

    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."inspecciones" (
    "id" SERIAL NOT NULL,
    "tieneRalladuras" BOOLEAN NOT NULL DEFAULT false,
    "cantidadCombustible" TEXT NOT NULL,
    "tieneGomaRepuesto" BOOLEAN NOT NULL DEFAULT true,
    "tieneGato" BOOLEAN NOT NULL DEFAULT true,
    "tieneRoturasCristal" BOOLEAN NOT NULL DEFAULT false,
    "estadoGomaDelanteraIzq" TEXT NOT NULL DEFAULT 'BUENO',
    "estadoGomaDelanteraDer" TEXT NOT NULL DEFAULT 'BUENO',
    "estadoGomaTraseraIzq" TEXT NOT NULL DEFAULT 'BUENO',
    "estadoGomaTraseraDer" TEXT NOT NULL DEFAULT 'BUENO',
    "observaciones" TEXT,
    "estado" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "vehiculoId" INTEGER NOT NULL,
    "clienteId" INTEGER NOT NULL,
    "empleadoId" INTEGER NOT NULL,

    CONSTRAINT "inspecciones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."rentas" (
    "id" SERIAL NOT NULL,
    "noRenta" TEXT NOT NULL,
    "fechaRenta" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fechaDevolucionPrevista" TIMESTAMP(3) NOT NULL,
    "fechaDevolucion" TIMESTAMP(3),
    "montoPorDia" DECIMAL(8,2) NOT NULL,
    "cantidadDias" INTEGER NOT NULL,
    "montoTotal" DECIMAL(10,2) NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'ACTIVA',
    "comentario" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "empleadoId" INTEGER NOT NULL,
    "vehiculoId" INTEGER NOT NULL,
    "clienteId" INTEGER NOT NULL,
    "inspeccionId" INTEGER NOT NULL,

    CONSTRAINT "rentas_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "tipos_vehiculo_descripcion_key" ON "public"."tipos_vehiculo"("descripcion");

-- CreateIndex
CREATE UNIQUE INDEX "tipos_combustible_descripcion_key" ON "public"."tipos_combustible"("descripcion");

-- CreateIndex
CREATE UNIQUE INDEX "marcas_descripcion_key" ON "public"."marcas"("descripcion");

-- CreateIndex
CREATE UNIQUE INDEX "modelos_descripcion_marcaId_key" ON "public"."modelos"("descripcion", "marcaId");

-- CreateIndex
CREATE UNIQUE INDEX "empleados_cedula_key" ON "public"."empleados"("cedula");

-- CreateIndex
CREATE UNIQUE INDEX "clientes_cedula_key" ON "public"."clientes"("cedula");

-- CreateIndex
CREATE UNIQUE INDEX "vehiculos_noChasis_key" ON "public"."vehiculos"("noChasis");

-- CreateIndex
CREATE UNIQUE INDEX "vehiculos_noMotor_key" ON "public"."vehiculos"("noMotor");

-- CreateIndex
CREATE UNIQUE INDEX "vehiculos_noPlaca_key" ON "public"."vehiculos"("noPlaca");

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_googleId_key" ON "public"."usuarios"("googleId");

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_email_key" ON "public"."usuarios"("email");

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_empleadoId_key" ON "public"."usuarios"("empleadoId");

-- CreateIndex
CREATE UNIQUE INDEX "rentas_noRenta_key" ON "public"."rentas"("noRenta");

-- AddForeignKey
ALTER TABLE "public"."modelos" ADD CONSTRAINT "modelos_marcaId_fkey" FOREIGN KEY ("marcaId") REFERENCES "public"."marcas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."vehiculos" ADD CONSTRAINT "vehiculos_tipoVehiculoId_fkey" FOREIGN KEY ("tipoVehiculoId") REFERENCES "public"."tipos_vehiculo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."vehiculos" ADD CONSTRAINT "vehiculos_marcaId_fkey" FOREIGN KEY ("marcaId") REFERENCES "public"."marcas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."vehiculos" ADD CONSTRAINT "vehiculos_modeloId_fkey" FOREIGN KEY ("modeloId") REFERENCES "public"."modelos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."vehiculos" ADD CONSTRAINT "vehiculos_tipoCombustibleId_fkey" FOREIGN KEY ("tipoCombustibleId") REFERENCES "public"."tipos_combustible"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."usuarios" ADD CONSTRAINT "usuarios_empleadoId_fkey" FOREIGN KEY ("empleadoId") REFERENCES "public"."empleados"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."inspecciones" ADD CONSTRAINT "inspecciones_vehiculoId_fkey" FOREIGN KEY ("vehiculoId") REFERENCES "public"."vehiculos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."inspecciones" ADD CONSTRAINT "inspecciones_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "public"."clientes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."inspecciones" ADD CONSTRAINT "inspecciones_empleadoId_fkey" FOREIGN KEY ("empleadoId") REFERENCES "public"."empleados"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."rentas" ADD CONSTRAINT "rentas_empleadoId_fkey" FOREIGN KEY ("empleadoId") REFERENCES "public"."empleados"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."rentas" ADD CONSTRAINT "rentas_vehiculoId_fkey" FOREIGN KEY ("vehiculoId") REFERENCES "public"."vehiculos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."rentas" ADD CONSTRAINT "rentas_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "public"."clientes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."rentas" ADD CONSTRAINT "rentas_inspeccionId_fkey" FOREIGN KEY ("inspeccionId") REFERENCES "public"."inspecciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
