-- CreateEnum
CREATE TYPE "WriterApplicationStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateTable
CREATE TABLE "writer_applications" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "motivation" TEXT NOT NULL,
    "topics" VARCHAR(300) NOT NULL,
    "sample_url" VARCHAR(500),
    "status" "WriterApplicationStatus" NOT NULL DEFAULT 'PENDING',
    "admin_note" TEXT,
    "reviewed_by_id" UUID,
    "reviewed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "writer_applications_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "writer_applications_user_id_status_idx" ON "writer_applications"("user_id", "status");

-- CreateIndex
CREATE INDEX "writer_applications_status_created_at_idx" ON "writer_applications"("status", "created_at");

-- AddForeignKey
ALTER TABLE "writer_applications" ADD CONSTRAINT "writer_applications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "writer_applications" ADD CONSTRAINT "writer_applications_reviewed_by_id_fkey" FOREIGN KEY ("reviewed_by_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
