ALTER TABLE "StaffAccessRequest"
  ADD CONSTRAINT "StaffAccessRequest_requestedByUserId_fkey"
    FOREIGN KEY ("requestedByUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT "StaffAccessRequest_approvedByUserId_fkey"
    FOREIGN KEY ("approvedByUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT "StaffAccessRequest_executedByUserId_fkey"
    FOREIGN KEY ("executedByUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT "StaffAccessRequest_provisionedUserId_fkey"
    FOREIGN KEY ("provisionedUserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE INDEX "StaffAccessRequest_requestedByUserId_idx" ON "StaffAccessRequest"("requestedByUserId");
CREATE INDEX "StaffAccessRequest_approvedByUserId_idx" ON "StaffAccessRequest"("approvedByUserId");
CREATE INDEX "StaffAccessRequest_executedByUserId_idx" ON "StaffAccessRequest"("executedByUserId");
CREATE UNIQUE INDEX "StaffAccessRequest_provisionedUserId_key" ON "StaffAccessRequest"("provisionedUserId");
CREATE UNIQUE INDEX "StaffAccessRequest_one_open_email_per_school_key"
  ON "StaffAccessRequest"("schoolId", "email")
  WHERE "status" IN ('PENDING', 'APPROVED');
