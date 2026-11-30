const CATEGORIES = ['electronique', 'document', 'vetement', 'cle', 'autre'];
const TYPES = ['perdu', 'trouve'];
const STATUSES = ['actif', 'restitue'];

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function textOk(value, min, max) {
  if (typeof value !== 'string') return false;
  const t = value.trim();
  return t.length >= min && t.length <= max;
}

function todayLocal() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function dateOk(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(value + 'T00:00:00Z');
  if (Number.isNaN(d.getTime())) return false;
  if (d.toISOString().slice(0, 10) !== value) return false;
  return value <= todayLocal();
}

function validateFields(body, fields) {
  const errors = [];
  const values = {};
  const rules = {
    title: (v) => textOk(v, 3, 100),
    description: (v) => textOk(v, 10, 500),
    location: (v) => textOk(v, 3, 100),
    category: (v) => CATEGORIES.includes(v),
    type: (v) => TYPES.includes(v),
    eventDate: dateOk,
  };
  for (const f of fields) {
    if (!(f in body)) continue;
    if (!rules[f](body[f])) errors.push(`Champ invalide : ${f}`);
    else values[f] = typeof body[f] === 'string' ? body[f].trim() : body[f];
  }
  return { errors, values };
}

module.exports = { CATEGORIES, TYPES, STATUSES, isPlainObject, validateFields };