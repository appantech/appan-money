// Sends form submissions to the Appan leadgen API.
const DEFAULT_URL = 'https://leadgen.appantech.com/api/v1/leads';
const TIMEOUT_MS = 10000;

// Validated numbers may contain spaces or dashes: "9820012345" -> "+91 98200 12345"
function formatPhone(phone) {
  const digits = phone.replace(/\D/g, '').slice(-10);
  return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
}

// Resolves to true when the lead was accepted, or when no API key is configured
// (so the form keeps working). Logs never include the key or the person's details.
async function sendLead(lead) {
  const key = process.env.LEADGEN_API_KEY;
  if (!key) {
    console.error('LEADGEN_API_KEY is not set; lead was not sent to leadgen.');
    return true;
  }
  try {
    const res = await fetch(process.env.LEADGEN_API_URL || DEFAULT_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(lead),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (res.ok) return true;
    console.error(`leadgen rejected a lead: HTTP ${res.status}`);
  } catch (err) {
    console.error(`leadgen request failed: ${(err.cause && err.cause.code) || err.name}`);
  }
  return false;
}

module.exports = { sendLead, formatPhone };
