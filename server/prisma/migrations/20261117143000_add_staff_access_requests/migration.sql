CREATE TYPE "StaffAccessRequestStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'EXECUTED');

CREATE TABLE "StaffAccessRequest" (
    "id" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "requestedRoles" JSONB NOT NULL,
    "reason" TEXT NOT NULL,
    "status" "StaffAccessRequestStatus" NOT NULL DEFAULT 'PENDING',
    "requestedByUserId" TEXT NOT NULL,
    "approvedByUserId" TEXT,
    "approvedAt" TIMESTAMP(3),
    "decisionNotes" TEXT,
    "executedByUserId" TEXT,
    "executedAt" TIMESTAMP(3),
    "provisionedUserId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "StaffAccessRequest_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "StaffAccessRequest_schoolId_status_idx" ON "StaffAccessRequest"("schoolId", "status");
ALTER TABLE "StaffAccessRequest" ADD CONSTRAINT "StaffAccessRequest_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
