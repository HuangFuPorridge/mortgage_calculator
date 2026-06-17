const els = {
  inputPage: document.querySelector("#inputPage"),
  resultPage: document.querySelector("#resultPage"),
  form: document.querySelector("#loanForm"),
  housePrice: document.querySelector("#housePrice"),
  downPaymentRatio: document.querySelector("#downPaymentRatio"),
  houseType: document.querySelector("#houseType"),
  houseCount: document.querySelector("#houseCount"),
  loanTotalPreview: document.querySelector("#loanTotalPreview"),
  fundAmount: document.querySelector("#fundAmount"),
  fundYears: document.querySelector("#fundYears"),
  fundRateField: document.querySelector("#fundRateField"),
  fundRateSelect: document.querySelector("#fundRateSelect"),
  commercialYears: document.querySelector("#commercialYears"),
  commercialRateSelect: document.querySelector("#commercialRateSelect"),
  customCommercialRate: document.querySelector("#customCommercialRate"),
  customRateField: document.querySelector("#customRateField"),
  commercialLoanPreview: document.querySelector("#commercialLoanPreview"),
  fundAmountField: document.querySelector("#fundAmountField"),
  fundYearsField: document.querySelector("#fundYearsField"),
  apartmentNotice: document.querySelector("#apartmentNotice"),
  fundRatePreview: document.querySelector("#fundRatePreview"),
  commercialRatePreview: document.querySelector("#commercialRatePreview"),
  errorBox: document.querySelector("#errorBox"),
  backButton: document.querySelector("#backButton"),
  methodButtons: document.querySelectorAll(".switch-button"),
  headlinePayment: document.querySelector("#headlinePayment"),
  overviewGrid: document.querySelector(".overview-grid"),
  summaryList: document.querySelector("#summaryList"),
  detailRows: document.querySelector("#detailRows"),
  toggleRowsButton: document.querySelector("#toggleRowsButton"),
};

const state = {
  inputs: null,
  method: "equalInstallment",
  showAllRows: false,
};

const fundRateOptions = [
  { label: "基准利率2.6%", value: 0.026 },
  { label: "首套房5年内2.1%", value: 0.021 },
  { label: "首套房5年以上2.6%", value: 0.026 },
  { label: "第二套房5年内2.525%", value: 0.02525 },
  { label: "第二套房5年以上3.075%", value: 0.03075 },
];

const commercialRateOptions = [
  { label: "住宅首套房LPR-45BP=3.05%", value: 0.0305 },
  { label: "住宅二套房LPR-45BP=3.05%", value: 0.0305 },
  { label: "公寓LPR+60BP=4.1%", value: 0.041 },
];

const yuan = new Intl.NumberFormat("zh-CN", {
  style: "currency",
  currency: "CNY",
  minimumFractionDigits: 2,
});

function fillOptions() {
  for (let i = 0; i <= 100; i += 1) {
    const option = new Option(`${i}%`, String(i));
    els.downPaymentRatio.add(option);
  }
  els.downPaymentRatio.value = "40";

  for (let i = 1; i <= 30; i += 1) {
    els.fundYears.add(new Option(`${i} 年`, String(i)));
    els.commercialYears.add(new Option(`${i} 年`, String(i)));
  }
  els.fundYears.value = "20";
  els.commercialYears.value = "30";
}

function toYuan(wan) {
  return Number(wan) * 10000;
}

function formatMoney(value) {
  return yuan.format(Number.isFinite(value) ? value : 0);
}

function formatWanAmount(value) {
  if (!Number.isFinite(value) || value < 0) return "-";
  const wan = value / 10000;
  const wanText = Number.isInteger(wan) ? String(wan) : wan.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
  return `${wanText} 万元（${formatMoney(value)}）`;
}

function formatRate(rate) {
  return `${(rate * 100).toFixed(3).replace(/0+$/, "").replace(/\.$/, "")}%`;
}

function getFundRate(houseCount, years) {
  if (houseCount === "first") {
    return years <= 5 ? 0.021 : 0.026;
  }
  return years <= 5 ? 0.02525 : 0.03075;
}

function getCommercialAutoRate(houseType, years) {
  if (years < 1) return 0.03;
  if (houseType === "apartment") return 0.041;
  return 0.0305;
}

function getFundAutoLabel(houseCount, years) {
  if (houseCount === "first") return years <= 5 ? "首套房5年内2.1%" : "首套房5年以上2.6%";
  return years <= 5 ? "第二套房5年内2.525%" : "第二套房5年以上3.075%";
}

function getCommercialAutoLabel(houseType) {
  if (houseType === "apartment") return "公寓LPR+60BP=4.1%";
  return "住宅首套房/二套房LPR-45BP=3.05%";
}

function optionValue(rate) {
  return String(rate);
}

function selectedRate(select, autoRate, customRate) {
  if (select.value === "custom") return customRate / 100;
  if (select.value === "auto") return autoRate;
  return Number(select.value);
}

function populateRateSelects(resetToDefault = false) {
  const fundAutoRate = getFundRate(els.houseCount.value, Number(els.fundYears.value));
  const fundAutoLabel = getFundAutoLabel(els.houseCount.value, Number(els.fundYears.value));
  const commercialAutoLabel = getCommercialAutoLabel(els.houseType.value);
  const previousFundValue = els.fundRateSelect.value || "auto";
  const previousCommercialValue = els.commercialRateSelect.value || "custom";

  els.fundRateSelect.replaceChildren(
    new Option(`自动匹配默认：${fundAutoLabel}`, "auto"),
    ...fundRateOptions.map((rate) => new Option(rate.label, optionValue(rate.value))),
  );

  els.commercialRateSelect.replaceChildren(
    new Option(`自动匹配默认：${commercialAutoLabel}`, "auto"),
    ...commercialRateOptions.map((rate) => new Option(rate.label, optionValue(rate.value))),
    new Option("自定义", "custom"),
  );

  els.fundRateSelect.value = resetToDefault ? "auto" : previousFundValue;
  els.commercialRateSelect.value = resetToDefault ? "custom" : previousCommercialValue;
  if (!els.fundRateSelect.value) els.fundRateSelect.value = "auto";
  if (!els.commercialRateSelect.value) els.commercialRateSelect.value = "custom";
}

function readInputs() {
  const houseType = els.houseType.value;
  const fundAmount = houseType === "apartment" ? 0 : toYuan(els.fundAmount.value || 0);
  const fundYears = Number(els.fundYears.value);
  const commercialYears = Number(els.commercialYears.value);
  const customRate = Number(els.customCommercialRate.value);
  const fundAutoRate = getFundRate(els.houseCount.value, fundYears);
  const commercialAutoRate = getCommercialAutoRate(houseType, commercialYears);
  const commercialRate = selectedRate(els.commercialRateSelect, commercialAutoRate, customRate);
  const fundRate = houseType === "apartment" ? 0 : selectedRate(els.fundRateSelect, fundAutoRate, 0);

  return {
    housePrice: toYuan(els.housePrice.value),
    downPaymentRatio: Number(els.downPaymentRatio.value) / 100,
    houseType,
    houseCount: els.houseCount.value,
    fundAmount,
    fundYears,
    commercialYears,
    fundRateChoice: houseType === "apartment" ? "auto" : els.fundRateSelect.value,
    commercialRateChoice: els.commercialRateSelect.value,
    customRate,
    fundRate,
    commercialRate,
  };
}

function validateInputs(inputs) {
  if (!Number.isFinite(inputs.housePrice) || inputs.housePrice <= 0) return "请输入有效的房屋总价";
  if (inputs.downPaymentRatio < 0 || inputs.downPaymentRatio > 1) return "请输入有效的首付比例";
  if (!["residential", "apartment"].includes(inputs.houseType)) return "请选择房屋类型";
  if (!["first", "second"].includes(inputs.houseCount)) return "请选择房屋套数";
  if (!Number.isFinite(inputs.fundAmount) || inputs.fundAmount < 0) return "住房公积金贷款金额必须大于等于 0";
  if (inputs.fundYears < 1 || inputs.fundYears > 30) return "住房公积金贷款年限必须在 1-30 年之间";
  if (inputs.commercialYears < 1 || inputs.commercialYears > 30) return "商业贷款年限必须在 1-30 年之间";
  if (inputs.commercialRateChoice === "custom" && (!Number.isFinite(inputs.customRate) || inputs.customRate <= 0)) {
    return "请输入有效的商业贷款利率";
  }

  const downPayment = inputs.housePrice * inputs.downPaymentRatio;
  if (downPayment + inputs.fundAmount > inputs.housePrice) {
    return "首付金额和住房公积金贷款金额之和不能大于房屋总价";
  }
  if (inputs.fundAmount > inputs.housePrice - downPayment) {
    return "住房公积金贷款金额不能大于房屋总价减首付金额";
  }
  if (inputs.housePrice - downPayment - inputs.fundAmount < 0) return "商业贷款金额不能小于 0";
  return "";
}

function paymentForPeriod(principal, annualRate, months, period, method) {
  if (principal <= 0 || period > months) {
    return { payment: 0, principal: 0, interest: 0, remaining: 0 };
  }

  const monthlyRate = annualRate / 12;
  if (method === "equalInstallment") {
    const payment = monthlyRate === 0
      ? principal / months
      : principal * monthlyRate * ((1 + monthlyRate) ** months) / (((1 + monthlyRate) ** months) - 1);
    const remainingBefore = monthlyRate === 0
      ? principal - payment * (period - 1)
      : principal * (((1 + monthlyRate) ** months) - ((1 + monthlyRate) ** (period - 1))) / (((1 + monthlyRate) ** months) - 1);
    const interest = remainingBefore * monthlyRate;
    const principalPart = payment - interest;
    return {
      payment,
      principal: principalPart,
      interest,
      remaining: Math.max(0, remainingBefore - principalPart),
    };
  }

  const principalPart = principal / months;
  const remainingBefore = principal - principalPart * (period - 1);
  const interest = remainingBefore * monthlyRate;
  return {
    payment: principalPart + interest,
    principal: principalPart,
    interest,
    remaining: Math.max(0, remainingBefore - principalPart),
  };
}

function calculate(inputs, method) {
  const downPayment = inputs.housePrice * inputs.downPaymentRatio;
  const commercialAmount = inputs.housePrice - downPayment - inputs.fundAmount;
  const fundMonths = inputs.houseType === "apartment" ? 0 : inputs.fundYears * 12;
  const commercialMonths = inputs.commercialYears * 12;
  const totalMonths = Math.max(fundMonths, commercialMonths);
  const rows = [];

  for (let period = 1; period <= totalMonths; period += 1) {
    const fund = paymentForPeriod(inputs.fundAmount, inputs.fundRate, fundMonths, period, method);
    const commercial = paymentForPeriod(commercialAmount, inputs.commercialRate, commercialMonths, period, method);
    rows.push({
      period,
      fundPayment: fund.payment,
      commercialPayment: commercial.payment,
      totalPayment: fund.payment + commercial.payment,
      fundInterest: fund.interest,
      commercialInterest: commercial.interest,
      totalInterest: fund.interest + commercial.interest,
      remaining: fund.remaining + commercial.remaining,
    });
  }

  const totalPayment = rows.reduce((sum, row) => sum + row.totalPayment, 0);
  const fundInterest = rows.reduce((sum, row) => sum + row.fundInterest, 0);
  const commercialInterest = rows.reduce((sum, row) => sum + row.commercialInterest, 0);
  const totalLoan = inputs.fundAmount + commercialAmount;

  return {
    downPayment,
    commercialAmount,
    totalLoan,
    totalPayment,
    totalInterest: totalPayment - totalLoan,
    fundInterest,
    commercialInterest,
    firstPayment: rows[0]?.totalPayment || 0,
    lastPayment: rows[rows.length - 1]?.totalPayment || 0,
    monthlyDecrease: Math.max(0, (rows[0]?.totalPayment || 0) - (rows[1]?.totalPayment || 0)),
    rows,
  };
}

function labels(inputs) {
  return {
    houseType: inputs.houseType === "apartment" ? "公寓" : "住宅",
    houseCount: inputs.houseCount === "first" ? "首套房" : "第二套房",
    fundRateMode: inputs.fundRateChoice === "auto" ? "自动匹配默认" : "手动选择",
    commercialRateMode: inputs.commercialRateChoice === "custom"
      ? "自定义利率"
      : inputs.commercialRateChoice === "auto"
        ? "自动匹配默认"
        : "手动选择",
  };
}

function renderHeadline(result) {
  if (state.method === "equalInstallment") {
    els.headlinePayment.innerHTML = `
      <span class="label">每月还款金额</span>
      <strong class="amount">${formatMoney(result.firstPayment)}</strong>
    `;
    return;
  }

  els.headlinePayment.innerHTML = `
    <div class="stack">
      <div><span class="label">首月还款金额</span><strong class="amount">${formatMoney(result.firstPayment)}</strong></div>
      <div><span class="label">末月还款金额</span><strong class="amount">${formatMoney(result.lastPayment)}</strong></div>
      <div><span class="label">每月递减</span><strong class="amount">${formatMoney(result.monthlyDecrease)}</strong></div>
    </div>
  `;
}

function renderOverview(result) {
  const metrics = [
    ["贷款总额", result.totalLoan],
    ["还款总额", result.totalPayment],
    ["利息总额", result.totalInterest],
    ["公积金贷款利息", result.fundInterest],
    ["商业贷款利息", result.commercialInterest],
    ["首月还款", result.firstPayment],
    ["末月还款", result.lastPayment],
  ];
  els.overviewGrid.innerHTML = metrics
    .map(([name, value]) => `<article class="metric"><span>${name}</span><strong>${formatMoney(value)}</strong></article>`)
    .join("");
}

function renderSummary(inputs, result) {
  const text = labels(inputs);
  const items = [
    ["房屋总价", formatMoney(inputs.housePrice)],
    ["首付比例", `${(inputs.downPaymentRatio * 100).toFixed(0)}%`],
    ["首付金额", formatMoney(result.downPayment)],
    ["房屋类型", text.houseType],
    ["房屋套数", text.houseCount],
    ["公积金贷款金额", formatMoney(inputs.fundAmount)],
    ["商业贷款金额", formatMoney(result.commercialAmount)],
    ["公积金贷款利率", `${formatRate(inputs.fundRate)} · ${text.fundRateMode}`],
    ["商业贷款利率", `${formatRate(inputs.commercialRate)} · ${text.commercialRateMode}`],
    ["公积金贷款年限", inputs.houseType === "apartment" ? "不适用" : `${inputs.fundYears} 年`],
    ["商业贷款年限", `${inputs.commercialYears} 年`],
  ];
  els.summaryList.innerHTML = items
    .map(([term, value]) => `<div><dt>${term}</dt><dd>${value}</dd></div>`)
    .join("");
}

function renderRows(rows) {
  const isMobile = window.matchMedia("(max-width: 860px)").matches;
  const shouldLimit = isMobile && !state.showAllRows;
  const visibleRows = shouldLimit ? rows.slice(0, 12) : rows;
  els.toggleRowsButton.hidden = !(isMobile && rows.length > 12);
  els.toggleRowsButton.textContent = state.showAllRows ? "收起至前 12 期" : `展开全部 ${rows.length} 期`;
  els.detailRows.innerHTML = visibleRows
    .map((row) => `
      <tr>
        <td>第 ${row.period} 期</td>
        <td>${formatMoney(row.totalPayment)}</td>
        <td>${formatMoney(row.fundPayment)}</td>
        <td>${formatMoney(row.commercialPayment)}</td>
        <td>${formatMoney(row.totalInterest)}</td>
        <td>${formatMoney(row.remaining)}</td>
      </tr>
    `)
    .join("");
}

function renderResult() {
  const result = calculate(state.inputs, state.method);
  renderHeadline(result);
  renderOverview(result);
  renderSummary(state.inputs, result);
  renderRows(result.rows);
}

function updateRatePreviews() {
  const inputs = readInputs();
  const fundRateText = inputs.houseType === "apartment" ? "0%" : formatRate(inputs.fundRate);
  const commercialRateText = formatRate(inputs.commercialRate);
  els.fundRatePreview.textContent = fundRateText;
  els.commercialRatePreview.textContent = commercialRateText;
}

function updateLoanAmountPreviews() {
  const housePrice = toYuan(els.housePrice.value);
  const downPaymentRatio = Number(els.downPaymentRatio.value) / 100;
  const fundAmount = els.houseType.value === "apartment" ? 0 : toYuan(els.fundAmount.value || 0);
  const loanTotal = housePrice - housePrice * downPaymentRatio;
  const commercialLoanTotal = loanTotal - fundAmount;

  els.loanTotalPreview.value = formatWanAmount(loanTotal);
  els.commercialLoanPreview.value = formatWanAmount(commercialLoanTotal);
}

function syncHouseType(resetRates = true) {
  const isApartment = els.houseType.value === "apartment";
  if (isApartment) els.fundAmount.value = "0";
  els.fundAmount.disabled = isApartment;
  els.fundYears.disabled = isApartment;
  els.fundAmountField.hidden = isApartment;
  els.fundYearsField.hidden = isApartment;
  els.fundRateField.hidden = isApartment;
  els.apartmentNotice.hidden = !isApartment;
  populateRateSelects(resetRates);
  updateLoanAmountPreviews();
  updateRatePreviews();
}

function syncCustomRate() {
  els.customRateField.hidden = els.commercialRateSelect.value !== "custom";
  updateRatePreviews();
}

function showError(message) {
  els.errorBox.textContent = message;
  els.errorBox.hidden = !message;
}

fillOptions();
populateRateSelects(true);
syncHouseType();
syncCustomRate();
updateLoanAmountPreviews();

[els.housePrice, els.downPaymentRatio, els.houseType, els.houseCount, els.fundAmount, els.fundYears, els.fundRateSelect, els.commercialYears, els.commercialRateSelect, els.customCommercialRate]
  .forEach((control) => control.addEventListener("input", () => {
    if ([els.houseType, els.houseCount, els.fundYears, els.commercialYears].includes(control)) {
      syncHouseType(true);
    }
    if (control === els.commercialRateSelect) syncCustomRate();
    updateLoanAmountPreviews();
    updateRatePreviews();
    showError("");
  }));

els.form.addEventListener("submit", (event) => {
  event.preventDefault();
  syncHouseType(false);
  syncCustomRate();
  const inputs = readInputs();
  const error = validateInputs(inputs);
  if (error) {
    showError(error);
    return;
  }
  showError("");
  state.inputs = inputs;
  state.method = "equalInstallment";
  state.showAllRows = false;
  els.methodButtons.forEach((button) => button.classList.toggle("is-active", button.dataset.method === state.method));
  renderResult();
  els.inputPage.hidden = true;
  els.resultPage.hidden = false;
  document.body.classList.add("result-mode");
  els.backButton.classList.add("is-visible");
  window.scrollTo({ top: 0, behavior: "smooth" });
});

els.backButton.addEventListener("click", () => {
  els.resultPage.hidden = true;
  els.inputPage.hidden = false;
  document.body.classList.remove("result-mode");
  els.backButton.classList.remove("is-visible");
  window.scrollTo({ top: 0, behavior: "smooth" });
});

els.methodButtons.forEach((button) => {
  button.addEventListener("click", () => {
    state.method = button.dataset.method;
    state.showAllRows = false;
    els.methodButtons.forEach((item) => item.classList.toggle("is-active", item === button));
    renderResult();
  });
});

els.toggleRowsButton.addEventListener("click", () => {
  state.showAllRows = !state.showAllRows;
  renderResult();
});

window.addEventListener("resize", () => {
  if (state.inputs) renderResult();
});
