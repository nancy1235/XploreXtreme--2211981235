-- CreateEnum
CREATE TYPE "destination_type" AS ENUM ('ENVIRONMENT', 'DIFFICULTY', 'SEASONAL', 'POPULAR');

-- CreateTable
CREATE TABLE "destination_categories" (
    "id" SERIAL NOT NULL,
    "type" "destination_type" NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "destination_categories_pkey" PRIMARY KEY ("id")
);
