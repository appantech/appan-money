// Small form-validation helpers shared by the routes.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^(\+91[\s-]?)?[6-9]\d{9}$/; // Indian mobile numbers

const clean = (v, max = 500) => String(v == null ? '' : v).trim().slice(0, max);

function validate(body, rules) {
  const values = {};
  const errors = {};
  for (const [field, rule] of Object.entries(rules)) {
    const v = clean(body[field], rule.max || 500);
    values[field] = v;
    if (rule.required && !v) { errors[field] = rule.label ? `${rule.label} is required.` : 'This field is required.'; continue; }
    if (!v) continue;
    if (rule.email && !EMAIL.test(v)) errors[field] = 'Enter a valid email address.';
    if (rule.phone && !PHONE.test(v.replace(/\s/g, ''))) errors[field] = 'Enter a valid 10-digit mobile number.';
    if (rule.min && v.length < rule.min) errors[field] = `Must be at least ${rule.min} characters.`;
    if (rule.oneOf && !rule.oneOf.includes(v)) errors[field] = 'Choose a valid option.';
    if (rule.number) {
      const n = Number(v);
      if (!Number.isFinite(n)) errors[field] = 'Enter a number.';
      else if (rule.minValue != null && n < rule.minValue) errors[field] = `Must be at least ${rule.minValue.toLocaleString('en-IN')}.`;
      else values[field] = n;
    }
  }
  return { values, errors, ok: Object.keys(errors).length === 0 };
}

module.exports = { validate, clean };
