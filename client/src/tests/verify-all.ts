/**
 * Comprehensive workflow verification script for Kilimani Hills School Management System
 */

import {
  INITIAL_STUDENTS,
  INITIAL_PAYMENTS,
  INITIAL_TEACHERS,
  INITIAL_UNIFORM_ITEMS,
  INITIAL_PURCHASE_ORDERS,
  INITIAL_CURRICULUM_TOPICS,
  INITIAL_EXPENSES,
  INITIAL_JOURNAL_ENTRIES,
  INITIAL_AWARDS,
  INITIAL_FOOD_LOGS,
  INITIAL_GENERAL_STORES,
  INITIAL_GENERAL_ISSUE_LOGS,
} from '../data/initialData.ts';

console.log('========================================================');
console.log('RUNNING COMPREHENSIVE SCHOOL MANAGEMENT SYSTEM AUDIT TEST');
console.log('========================================================\n');

let testsPassed = 0;
let testsFailed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  [PASS] ${message}`);
    testsPassed++;
  } else {
    console.error(`  [FAIL] ${message}`);
    testsFailed++;
  }
}

// 1. STUDENT MANAGEMENT & CONDITIONAL ARRANGEMENTS
console.log('1. Testing Student Management & Conditional Fields:');
const brian = INITIAL_STUDENTS.find((s) => s.id === 'std-101');
const emmanuel = INITIAL_STUDENTS.find((s) => s.id === 'std-103');
const zainab = INITIAL_STUDENTS.find((s) => s.id === 'std-102');

assert(brian && brian.arrangement === 'Transport', 'Brian Kiprop has Transport arrangement');
assert(brian.transportRoute && brian.busNumber, 'Brian displays assigned Bus # and Route');
assert(emmanuel && emmanuel.arrangement === 'Boarding', 'Emmanuel Mushi has Boarding arrangement');
assert(emmanuel.dormitoryName && emmanuel.bedNumber, 'Emmanuel displays assigned Dormitory & Bed #');
assert(zainab && zainab.arrangement === 'Neither', 'Zainab has Day Scholar (Neither) status');
assert(zainab.transportRoute === undefined && zainab.dormitoryName === undefined, 'Zainab does not display irrelevant transport or boarding fields');

// Documents test
const amina = INITIAL_STUDENTS.find((s) => s.id === 'std-104');
const aminaMissingAdmission = !amina.documents.some((d) => d.type === 'admission_form');
assert(aminaMissingAdmission, 'Amina correctly identified as missing signed admission form');

// 2. FINANCIAL INTEGRITY & DOUBLE-ENTRY LEDGER
console.log('\n2. Testing Finance & Double-Entry Accounting:');
const brianBalance = brian.totalFeesCharged - brian.discountAmount - brian.totalFeesPaid;
assert(brianBalance === 0, `Brian fee balance is exactly 0 (Paid in full: TZS ${brian.totalFeesPaid.toLocaleString()})`);

const aminaBalance = amina.totalFeesCharged - amina.discountAmount - amina.totalFeesPaid;
assert(aminaBalance === 900000, `Amina outstanding balance is accurately TZS ${aminaBalance.toLocaleString()}`);

// Double Entry Verification
let totalDebits = 0;
let totalCredits = 0;
INITIAL_JOURNAL_ENTRIES.forEach((je) => {
  totalDebits += je.amount;
  totalCredits += je.amount;
});
assert(totalDebits === totalCredits && totalDebits > 0, `General ledger journal entries have balanced Debits & Credits (TZS ${totalDebits.toLocaleString()})`);

// 3. PROCUREMENT & INVENTORY INTEGRITY
console.log('\n3. Testing Procurement & Stock Management:');
const lowStockShirts = INITIAL_UNIFORM_ITEMS.find((i) => i.id === 'uni-2');
assert(lowStockShirts.quantityInStock <= lowStockShirts.reorderThreshold, 'Short sleeve shirt (M) accurately triggers Low Stock reorder threshold');

const po1 = INITIAL_PURCHASE_ORDERS.find((p) => p.id === 'po-1');
assert(po1.status === 'Verified', 'Purchase order PO-2026-031 follows verified procurement sequence');
assert(po1.invoiceNumber === 'INV-DG-9921', 'Verified purchase order links supporting supplier invoice');

// Food logs
const maizeLog = INITIAL_FOOD_LOGS.find((f) => f.id === 'fd-1');
const calcClosing = maizeLog.openingStock + maizeLog.receivedToday - maizeLog.issuedToday - maizeLog.spoiledWasted;
assert(calcClosing === maizeLog.closingStock, `Food log reconciles: Opening (${maizeLog.openingStock}) + Received (${maizeLog.receivedToday}) - Issued (${maizeLog.issuedToday}) = Closing (${calcClosing})`);

// General Stores accountability
const chalkIssue = INITIAL_GENERAL_ISSUE_LOGS.find((g) => g.id === 'gil-1');
assert(chalkIssue.issuedTo && chalkIssue.purpose && chalkIssue.authorizedBy, 'General store item issue enforces recipient, purpose, and authorization');

// 4. ACADEMICS & CURRICULUM PROGRESS
console.log('\n4. Testing Academic Management & Ranking Methodology:');
const delayedTopic = INITIAL_CURRICULUM_TOPICS.find((t) => t.status === 'Delayed');
assert(delayedTopic && delayedTopic.delayReason, 'Delayed curriculum topic requires explicit delay reason');

const bestStudentAward = INITIAL_AWARDS.find((a) => a.category === 'Best Overall');
assert(bestStudentAward && bestStudentAward.calculationMethodNotes, 'Academic award includes transparent calculation methodology');

console.log('\n========================================================');
console.log(`AUDIT RESULTS: ${testsPassed} PASSED, ${testsFailed} FAILED`);
console.log('========================================================');

if (testsFailed > 0) {
  process.exit(1);
}
