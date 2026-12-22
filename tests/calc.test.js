const assert = require('assert');
const C = require('../calc.js');
let n = 0; const eq = (a, b, m) => { assert.strictEqual(a, b, m + ` got ${a} want ${b}`); n++; };

// Labour Department worked example: joined 4 yrs before transition, leaves 3 yrs after,
// wage HK$15,000 pre-transition, HK$18,000 final -> pre 40,000 + post 36,000 = 76,000
let r = C.severance({ start: '2021-05-01', end: '2028-05-01', wagePre: 15000, wageFinal: 18000, mpfMandatory: 68400 });
eq(r.preAmount, 40000, 'pre'); eq(r.postAmount, 36000, 'post'); eq(r.total, 76000, 'total');
eq(r.mandatoryOffset, 40000, 'mandatory offsets pre only'); eq(r.employerPays, 36000, 'employer pays post');
eq(r.mandatoryKept, 28400, 'mandatory kept');

// Joined on/after transition: no pre part, mandatory cannot offset
r = C.severance({ start: '2025-05-01', end: '2030-05-01', wagePre: 0, wageFinal: 30000, mpfMandatory: 90000 });
eq(r.preAmount, 0, 'no pre'); eq(r.postAmount, 75000, 'wage cap 22500*2/3*5'); eq(r.mandatoryOffset, 0, 'no mandatory offset'); eq(r.employerPays, 75000, 'pays all');

// Total cap 390,000, excess deducted from post part
r = C.severance({ start: '2005-05-01', end: '2035-05-01', wagePre: 22500, wageFinal: 22500 });
eq(r.total, 390000, 'cap'); eq(r.capped, true, 'capped flag'); eq(r.preAmount, 300000, 'pre 20y*15000'); eq(r.postAmount, 90000, 'post reduced');

// Voluntary MPF offsets both parts
r = C.severance({ start: '2021-05-01', end: '2028-05-01', wagePre: 15000, wageFinal: 18000, mpfVoluntary: 50000 });
eq(r.voluntaryOffset, 50000, 'voluntary offset'); eq(r.employerPays, 26000, 'remainder');

// 12-month average wages (Labour Dept example: 180,000/365 = 493.15)
let a = C.averageWages(180000, 365, 0, 0); eq(a.daily, 493.15, 'daily avg');
a = C.averageWages(216000, 365, 0, 0); eq(a.monthly, 18000, 'monthly avg');
// Excluded period
a = C.averageWages(180000, 365, 98, 20000); eq(a.countedDays, 267, 'excluded days');

eq(C.paymentInLieu(18000, 1, 591.78, 0), 18000, 'notice 1 month');
eq(C.annualLeaveDays(1), 7, 'leave 1y'); eq(C.annualLeaveDays(2), 7, 'leave 2y');
eq(C.annualLeaveDays(5), 10, 'leave 5y'); eq(C.annualLeaveDays(9), 14, 'leave 9y'); eq(C.annualLeaveDays(0), 0, 'leave 0y');
eq(C.sickLeaveAccrued(12), 24, 'sick 12m'); eq(C.sickLeaveAccrued(24), 72, 'sick 24m'); eq(C.sickLeaveAccrued(60), 120, 'sick cap');
eq(C.sicknessAllowance(500, 4), 1600, 'sickness 4/5');
let mat = C.maternityPay(1000); eq(mat.first10Weeks, 56000, 'mat 10w'); eq(mat.last4Weeks, 22400, 'mat 4w');
mat = C.maternityPay(5000); eq(mat.last4Weeks, 80000, 'mat cap 80k'); eq(mat.capped, true, 'mat capped');
eq(C.paternityPay(1000, 5), 4000, 'paternity');
let m = C.mpf(20000); eq(m.employer, 1000, 'mpf er'); eq(m.employee, 1000, 'mpf ee');
m = C.mpf(6000); eq(m.employer, 300, 'mpf low er'); eq(m.employee, 0, 'mpf low ee exempt');
m = C.mpf(50000); eq(m.employer, 1500, 'mpf cap er'); eq(m.employee, 1500, 'mpf cap ee');
eq(Math.round(C.yearsBetween('2021-05-01', '2025-05-01')), 4, 'yearsBetween');

console.log(`All ${n} tests passed`);
