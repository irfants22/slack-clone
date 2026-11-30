/*
  Warnings:

  - Made the column `username` on table `workspace_members` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "workspace_members" ALTER COLUMN "username" SET NOT NULL;
