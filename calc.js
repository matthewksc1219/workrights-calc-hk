/* WorkRights Calc HK — calculation core (pure functions, testable in Node & browser)
   Formulas follow Hong Kong Labour Department / MPFA published guidance.
   Reference only, not legal advice. */
(function (global) {
  'use strict';
  var TRANSITION = '2025-05-01'; // abolition of MPF offsetting
  var WAGE_CAP = 22500, PER_YEAR_CAP = 15000, TOTAL_CAP = 390000;

  function num(v) { var n = parseFloat(v); return isFinite(n) && n > 0 ? n : 0; }
  function round2(n) { return Math.round((n + Number.EPSILON) * 100) / 100; }

  // Fractional years between two ISO dates (calendar years + remaining days/365)
  function yearsBetween(startISO, endISO) {
    if (!startISO || !endISO) return 0;
    var s = new Date(startISO + 'T00:00:00Z'), e = new Date(endISO + 'T00:00:00Z');
    if (isNaN(s) || isNaN(e) || e <= s) return 0;
    var years = e.getUTCFullYear() - s.getUTCFullYear();
    var anniv = new Date(Date.UTC(s.getUTCFullYear() + years, s.getUTCMonth(), s.getUTCDate()));
    if (anniv > e) { years--; anniv = new Date(Date.UTC(s.getUTCFullYear() + years, s.getUTCMonth(), s.getUTCDate())); }
    var remDays = (e - anniv) / 86400000;
    var nextAnniv = new Date(Date.UTC(s.getUTCFullYear() + years + 1, s.getUTCMonth(), s.getUTCDate()));
    var yearDays = (nextAnniv - anniv) / 86400000;
    return years + remDays / yearDays;
  }

  /* Severance / long service payment with abolition-of-offsetting split.
     opts: start, end, wagePre (last month before transition or 12-mo avg),
           wageFinal, mpfMandatory, mpfVoluntary, gratuity (employer accrued benefits) */
  function severance(opts) {
    opts = opts || {};
    var start = opts.start, end = opts.end;
    var wagePre = Math.min(num(opts.wagePre), WAGE_CAP);
    var wageFinal = Math.min(num(opts.wageFinal), WAGE_CAP);
    var crosses = start && end && start < TRANSITION && end >= TRANSITION;
    var preYears = 0, postYears = 0;
    if (crosses) {
      preYears = yearsBetween(start, TRANSITION);
      postYears = yearsBetween(TRANSITION, end);
    } else if (start && end && end < TRANSITION) {
      preYears = yearsBetween(start, end); // wholly pre-transition: old rules
    } else {
      postYears = yearsBetween(start, end);
    }
    var pre = Math.min(wagePre * 2 / 3, PER_YEAR_CAP) * preYears;
    var post = Math.min(wageFinal * 2 / 3, PER_YEAR_CAP) * postYears;
    // Wholly pre-transition employment uses final wage for whole period
    if (start && end && end < TRANSITION) pre = Math.min(wageFinal * 2 / 3, PER_YEAR_CAP) * preYears;
    var capped = false;
    if (pre + post > TOTAL_CAP) { capped = true; post = Math.max(0, TOTAL_CAP - pre); if (pre > TOTAL_CAP) pre = TOTAL_CAP; }
    var total = pre + post;
    // Offsetting: mandatory MPF only against pre part (or all if wholly pre-transition);
    // voluntary MPF + service gratuity against pre and/or post.
    var mand = num(opts.mpfMandatory), vol = num(opts.mpfVoluntary), grat = num(opts.gratuity);
    var mandUsed = Math.min(mand, pre);
    var remainingPre = pre - mandUsed;
    var flex = vol + grat;
    var flexUsedPre = Math.min(flex, remainingPre);
    var flexUsedPost = Math.min(flex - flexUsedPre, post);
    var offsetTotal = mandUsed + flexUsedPre + flexUsedPost;
    return {
      crosses: !!crosses, preYears: round2(preYears * 100) / 100, postYears: round2(postYears * 100) / 100,
      totalYears: round2((preYears + postYears) * 100) / 100,
      preAmount: round2(pre), postAmount: round2(post), total: round2(total), capped: capped,
      mandatoryOffset: round2(mandUsed), voluntaryOffset: round2(flexUsedPre + flexUsedPost),
      offsetTotal: round2(offsetTotal), employerPays: round2(total - offsetTotal),
      mandatoryKept: round2(mand - mandUsed)
    };
  }

  // 12-month average wages, excluding periods not paid full wages and pay for them
  function averageWages(totalWages, periodDays, excludedDays, excludedPay) {
    var days = num(periodDays) - num(excludedDays);
    var wages = num(totalWages) - num(excludedPay);
    if (days <= 0 || wages <= 0) return { daily: 0, monthly: 0, countedDays: Math.max(0, days) };
    var daily = wages / days;
    return { daily: round2(daily), monthly: round2(daily * 365 / 12), countedDays: days };
  }

  function paymentInLieu(monthlyAvg, noticeMonths, dailyAvg, noticeDays) {
    return round2(num(monthlyAvg) * num(noticeMonths) + num(dailyAvg) * num(noticeDays));
  }

  // Statutory annual leave days by completed years of service (1yr=7 ... 9+ =14)
  function annualLeaveDays(serviceYears) {
    var y = Math.floor(num(serviceYears));
    if (y < 1) return 0;
    var table = { 1: 7, 2: 7, 3: 8, 4: 9, 5: 10, 6: 11, 7: 12, 8: 13 };
    return y >= 9 ? 14 : table[y];
  }

  function leavePay(dailyAvg, days) { return round2(num(dailyAvg) * num(days)); }
  function sicknessAllowance(dailyAvg, days) { return round2(num(dailyAvg) * 4 / 5 * num(days)); }

  // Paid sick leave accrued: 2 days/month in first 12 months, then 4/month, cap 120
  function sickLeaveAccrued(serviceMonths) {
    var m = Math.floor(num(serviceMonths));
    var days = m <= 12 ? m * 2 : 24 + (m - 12) * 4;
    return Math.min(days, 120);
  }

  // 14 weeks maternity pay at 4/5 daily avg; weeks 11-14 (28 days) capped at HK$80,000
  function maternityPay(dailyAvg) {
    var d = num(dailyAvg) * 4 / 5;
    var first10 = d * 70, last4 = Math.min(d * 28, 80000);
    return { first10Weeks: round2(first10), last4Weeks: round2(last4), total: round2(first10 + last4), capped: d * 28 > 80000 };
  }

  function paternityPay(dailyAvg, days) { return round2(num(dailyAvg) * 4 / 5 * Math.min(num(days) || 5, 5)); }

  // MPF mandatory contributions (monthly relevant income)
  // Daily / piece-rate severance & LSP: per year = wages of any 18 days chosen
  // from the last 30 normal working days (pre-transition and final separately),
  // capped at HK$15,000 per year; same split/offset/cap rules as monthly.
  function severanceDaily(opts) {
    opts = opts || {};
    var start = opts.start, end = opts.end;
    var perPre = Math.min(num(opts.wages18Pre), PER_YEAR_CAP);
    var perFinal = Math.min(num(opts.wages18Final), PER_YEAR_CAP);
    var crosses = start && end && start < TRANSITION && end >= TRANSITION;
    var preYears = 0, postYears = 0;
    if (crosses) { preYears = yearsBetween(start, TRANSITION); postYears = yearsBetween(TRANSITION, end); }
    else if (start && end && end < TRANSITION) { preYears = yearsBetween(start, end); }
    else { postYears = yearsBetween(start, end); }
    var pre = perPre * preYears, post = perFinal * postYears;
    if (start && end && end < TRANSITION) pre = perFinal * preYears;
    var capped = false;
    if (pre + post > TOTAL_CAP) { capped = true; post = Math.max(0, TOTAL_CAP - pre); if (pre > TOTAL_CAP) pre = TOTAL_CAP; }
    var total = pre + post;
    var mand = num(opts.mpfMandatory), vol = num(opts.mpfVoluntary), grat = num(opts.gratuity);
    var mandUsed = Math.min(mand, pre);
    var flex = vol + grat;
    var flexUsedPre = Math.min(flex, pre - mandUsed);
    var flexUsedPost = Math.min(flex - flexUsedPre, post);
    var offsetTotal = mandUsed + flexUsedPre + flexUsedPost;
    return { crosses: !!crosses, preYears: round2(preYears*100)/100, postYears: round2(postYears*100)/100,
      totalYears: round2((preYears+postYears)*100)/100, preAmount: round2(pre), postAmount: round2(post),
      total: round2(total), capped: capped, mandatoryOffset: round2(mandUsed),
      voluntaryOffset: round2(flexUsedPre+flexUsedPost), offsetTotal: round2(offsetTotal),
      employerPays: round2(total-offsetTotal), mandatoryKept: round2(mand-mandUsed),
      perYearPre: round2(perPre), perYearFinal: round2(perFinal) };
  }

  // Statutory minimum wage check for one wage period.
  // Rate HK$43.10/hour from 2026-05-01 (Labour Department, annual review).
  var SMW_RATE = 43.1;
  function minWageCheck(hours, pay, rate) {
    var h = num(hours), paid = num(pay), r = num(rate) || SMW_RATE;
    var required = h * r;
    return { rate: r, hours: h, required: round2(required), paid: round2(paid),
      shortfall: round2(Math.max(0, required - paid)),
      hourly: h > 0 ? round2(paid / h * 100) / 100 : 0, ok: paid >= required };
  }

  function mpf(monthlyIncome) {
    var inc = num(monthlyIncome);
    var employer = Math.min(inc, 30000) * 0.05;
    var employee = inc < 7100 ? 0 : Math.min(inc, 30000) * 0.05;
    return { employer: round2(employer), employee: round2(employee), total: round2(employer + employee) };
  }

  var api = { TRANSITION: TRANSITION, yearsBetween: yearsBetween, severance: severance,
    averageWages: averageWages, paymentInLieu: paymentInLieu, annualLeaveDays: annualLeaveDays,
    leavePay: leavePay, sicknessAllowance: sicknessAllowance, sickLeaveAccrued: sickLeaveAccrued, severanceDaily: severanceDaily, minWageCheck: minWageCheck, SMW_RATE: SMW_RATE,
    maternityPay: maternityPay, paternityPay: paternityPay, mpf: mpf, round2: round2 };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.WorkRightsCalc = api;
})(typeof window !== 'undefined' ? window : globalThis);
