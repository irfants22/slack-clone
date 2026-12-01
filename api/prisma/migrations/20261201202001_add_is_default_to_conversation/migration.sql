/*
  Warnings:

  - Made the column `is_private` on table `conversations` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "conversations" ADD COLUMN     "is_default" BOOLEAN NOT NULL DEFAULT false,
ALTER COLUMN "is_private" SET NOT NULL;

-- CreateIndex
CREATE INDEX "conversations_workspace_id_type_idx" ON "conversations"("workspace_id", "type");
