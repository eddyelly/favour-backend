import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as initialData from '../../src/data/initialData.ts';

// main intentionally removed operational demo records. Verify the actual
// exported defaults instead of searching for names and amounts in old fixtures.
const requiredRoles = [
  'system_admin', 'school_admin', 'teacher', 'class_teacher',
  'academic_officer', 'head_teacher', 'finance_officer',
  'procurement_officer', 'storekeeper', 'parent',
];
let passed = 0;
function check(name, assertion) {
  assert.ok(assertion, name);
  console.log(`  ✓ ${name}`);
  passed++;
}

check('Production build generated', fs.existsSync('dist/index.html'));
check('Main application shell exists', fs.existsSync('src/App.tsx'));
const users = initialData.INITIAL_USERS;
for (const role of requiredRoles) {
  check(`Role ${role} remains represented`, users.some((user) => user.roles.includes(role)));
}
check('Initial account IDs are unique', new Set(users.map((user) => user.id)).size === users.length);
check('Initial account emails are unique', new Set(users.map((user) => user.email)).size === users.length);
check('Initial accounts have valid role assignments', users.every((user) => user.roles.length > 0 && user.roles.every((role) => requiredRoles.includes(role))));

const operationalCollections = [
  'STUDENTS', 'EXAM_RESULTS', 'PAYMENTS', 'TEACHERS', 'LEARNING_MATERIALS',
  'STAFF_TASKS', 'POINTS_ADJUSTMENTS', 'REFERRALS', 'DUTY_REPORTS',
  'UNIFORM_ITEMS', 'UNIFORM_TRANSACTIONS', 'PURCHASE_ORDERS', 'FOOD_LOGS',
  'GENERAL_STORES', 'GENERAL_ISSUE_LOGS', 'CURRICULUM_TOPICS', 'AWARDS',
  'EXPENSES', 'JOURNAL_ENTRIES', 'MESSAGES', 'NOTIFICATIONS', 'FEE_STRUCTURES',
  'TRANSPORT_LEDGER', 'GRADUATION_CONTRIBUTIONS', 'PARENT_CHATS', 'STOCK_REQUESTS',
  'LESSON_PLANS', 'EXAM_TEMPLATES', 'ADMISSION_APPLICATIONS', 'ATTENDANCE_LOGS', 'MEDICAL_INCIDENTS',
];
for (const collection of operationalCollections) {
  const value = initialData[`INITIAL_${collection}`];
  check(`${collection} starts empty for real school data`, Array.isArray(value) && value.length === 0);
}
console.log(`\nFavour Schools verification: ${passed} checks passed.`);
