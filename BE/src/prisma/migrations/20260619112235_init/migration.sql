-- CreateEnum
CREATE TYPE "RedListStatus" AS ENUM ('EX', 'EW', 'CR', 'EN', 'VU', 'NT', 'LC');

-- CreateTable
CREATE TABLE "Animal" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "nameVi" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "scientificName" TEXT NOT NULL,
    "redListStatus" "RedListStatus" NOT NULL,
    "heroImage" TEXT NOT NULL,
    "galleryImages" TEXT[],
    "descriptionVi" TEXT NOT NULL,
    "descriptionEn" TEXT NOT NULL,
    "storyVi" TEXT NOT NULL,
    "storyEn" TEXT NOT NULL,
    "threats" TEXT[],
    "facts" JSONB NOT NULL,
    "miniGame" JSONB NOT NULL,
    "conservationTrend" TEXT,
    "population" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Animal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Region" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "nameVi" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "province" TEXT NOT NULL,
    "lat" DOUBLE PRECISION NOT NULL,
    "lng" DOUBLE PRECISION NOT NULL,
    "heroImage" TEXT NOT NULL,
    "descriptionVi" TEXT NOT NULL,
    "descriptionEn" TEXT NOT NULL,

    CONSTRAINT "Region_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RegionAnimal" (
    "animalId" TEXT NOT NULL,
    "regionId" TEXT NOT NULL,

    CONSTRAINT "RegionAnimal_pkey" PRIMARY KEY ("animalId","regionId")
);

-- CreateIndex
CREATE UNIQUE INDEX "Animal_slug_key" ON "Animal"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Region_slug_key" ON "Region"("slug");

-- AddForeignKey
ALTER TABLE "RegionAnimal" ADD CONSTRAINT "RegionAnimal_animalId_fkey" FOREIGN KEY ("animalId") REFERENCES "Animal"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RegionAnimal" ADD CONSTRAINT "RegionAnimal_regionId_fkey" FOREIGN KEY ("regionId") REFERENCES "Region"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
