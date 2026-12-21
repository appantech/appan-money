(function () {
  'use strict';

  // ---------- Mobile navigation ----------
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.nav-toggle');
  if (toggle && header) {
    toggle.addEventListener('click', function () {
      var open = header.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    header.querySelectorAll('.site-nav a').forEach(function (a) {
      a.addEventListener('click', function () { header.classList.remove('nav-open'); });
    });
  }

  // ---------- Accordion ----------
  document.querySelectorAll('.acc-trigger').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.acc-item');
      var open = item.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  // ---------- Calculators ----------
  var inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
  var fmt = function (n) { return isFinite(n) ? inr.format(Math.round(n)) : '—'; };
  var num = function (form, name) { var v = parseFloat(form.elements[name].value); return isNaN(v) ? 0 : v; };

  // Future value of a monthly SIP (payments at the start of each month)
  function sipFutureValue(monthly, annualRate, years) {
    var n = Math.round(years * 12);
    var i = annualRate / 100 / 12;
    if (i === 0) return monthly * n;
    return monthly * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
  }

  var categories = {
    equity: { name: 'Equity Funds', objective: 'Long-term capital appreciation by investing mainly in company shares.', risk: 'Moderately high to very high', expense: 'Varies by scheme; generally higher than debt funds.', performance: 'Market-linked; can fluctuate significantly in the short term.', benchmark: 'Equity indices such as Nifty 50, Nifty 500 or BSE Sensex.' },
    debt: { name: 'Debt Funds', objective: 'Income and stability by investing in bonds, government securities and money market instruments.', risk: 'Low to moderate (interest-rate and credit risk).', expense: 'Varies by scheme; generally lower than equity funds.', performance: 'Depends on interest rates, credit quality and portfolio duration.', benchmark: 'Debt indices such as CRISIL bond indices.' },
    hybrid: { name: 'Hybrid Funds', objective: 'Balance growth and stability through a mix of equity and debt.', risk: 'Moderate to high, depending on asset allocation.', expense: 'Varies by scheme.', performance: 'Depends on the equity/debt mix and market conditions.', benchmark: 'Composite indices combining equity and debt benchmarks.' },
    index: { name: 'Index Funds', objective: 'Track the returns of a specific market index.', risk: 'Same as the underlying index.', expense: 'Varies by scheme; typically low due to passive management.', performance: 'Closely follows the underlying index, minus tracking error.', benchmark: 'The index the fund tracks.' },
  };
  var compareRows = [['Investment objective', 'objective'], ['Risk level', 'risk'], ['Expense ratio', 'expense'], ['Historical performance', 'performance'], ['Fund benchmark', 'benchmark']];

  var calculators = {
    sip: function (f, out) {
      var amount = num(f, 'amount'), rate = num(f, 'rate'), years = num(f, 'years');
      var invested = amount * Math.round(years * 12);
      var value = sipFutureValue(amount, rate, years);
      out('invested', fmt(invested)); out('returns', fmt(value - invested)); out('value', fmt(value));
    },
    lumpsum: function (f, out) {
      var amount = num(f, 'amount'), rate = num(f, 'rate'), years = num(f, 'years');
      var value = amount * Math.pow(1 + rate / 100, years);
      out('invested', fmt(amount)); out('returns', fmt(value - amount)); out('value', fmt(value));
    },
    goal: function (f, out) {
      var target = num(f, 'target'), rate = num(f, 'rate'), years = num(f, 'years');
      var perRupee = sipFutureValue(1, rate, years);
      var sip = perRupee > 0 ? target / perRupee : NaN;
      var lumpsum = target / Math.pow(1 + rate / 100, years);
      out('sip', fmt(sip)); out('lumpsum', fmt(lumpsum)); out('value', fmt(target));
    },
    compare: function (f, out, form) {
      var a = categories[f.elements.a.value], b = categories[f.elements.b.value];
      out('headA', a.name, true); out('headB', b.name, true);
      var tbody = form.querySelector('[data-out="rows"]');
      tbody.replaceChildren();
      compareRows.forEach(function (r) {
        var tr = document.createElement('tr');
        [r[0], a[r[1]], b[r[1]]].forEach(function (text, idx) {
          var cell = document.createElement(idx === 0 ? 'th' : 'td');
          cell.textContent = text;
          tr.appendChild(cell);
        });
        tbody.appendChild(tr);
      });
    },
  };

  document.querySelectorAll('form[data-calc]').forEach(function (form) {
    var run = calculators[form.dataset.calc];
    var out = function (key, text) {
      var el = form.querySelector('[data-out="' + key + '"]');
      if (el) el.textContent = text;
    };
    var update = function () { run(form, out, form); };
    form.addEventListener('input', update);
    form.addEventListener('change', update);
    form.addEventListener('submit', function (e) { e.preventDefault(); update(); });
    update();
  });

  function openCalc(id, scroll) {
    var panel = document.getElementById(id);
    var btn = document.querySelector('[data-calc-toggle="' + id + '"]');
    if (!panel || !btn) return;
    panel.classList.add('is-open');
    btn.setAttribute('aria-expanded', 'true');
    if (scroll) panel.closest('.tool-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  document.querySelectorAll('[data-calc-toggle]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var id = btn.getAttribute('data-calc-toggle');
      var panel = document.getElementById(id);
      var open = panel.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(open));
      if (open) { var first = panel.querySelector('input, select'); if (first) first.focus({ preventScroll: true }); }
    });
  });

  // ---------- Live estimate on the Start SIP / Lumpsum forms ----------
  var est = document.querySelector('[data-estimate]');
  if (est) {
    var form = document.querySelector('.invest-grid form');
    var rate = parseFloat(est.dataset.rate) || 12;
    var setEst = function (k, v) { est.querySelector('[data-est="' + k + '"]').textContent = v; };
    var updateEst = function () {
      if (!form) return;
      var amount = num(form, 'amount');
      var years = num(form, 'years') || 10;
      var invested, value;
      if (est.dataset.estimate === 'sip') {
        var quarterly = form.elements.frequency && form.elements.frequency.value === 'quarterly';
        var monthly = quarterly ? amount / 3 : amount;
        invested = amount * Math.round(years * (quarterly ? 4 : 12));
        value = sipFutureValue(monthly, rate, years);
      } else {
        invested = amount;
        value = amount * Math.pow(1 + rate / 100, years);
      }
      setEst('invested', fmt(invested));
      setEst('returns', fmt(value - invested));
      setEst('value', fmt(value));
      est.querySelector('.estimate-label').textContent = 'Estimated value after ' + years + ' years at ' + rate + '% p.a.';
    };
    if (form) { form.addEventListener('input', updateEst); form.addEventListener('change', updateEst); }
    updateEst();
  }

  // ---------- Auto-submit filter and status dropdowns ----------
  document.querySelectorAll('select[data-auto-submit]').forEach(function (select) {
    select.addEventListener('change', function () {
      if (select.form) select.form.submit();
    });
  });

  // Opening /tools#sip etc. expands that calculator straight away
  function fromHash() {
    var id = location.hash.slice(1);
    if (id && document.getElementById('calc-' + id)) openCalc('calc-' + id, false);
  }
  fromHash();
  window.addEventListener('hashchange', fromHash);
})();
