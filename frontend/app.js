const api = axios.create({ baseURL: 'http://localhost:3000/api' });
let editingId = null;

const $ = (id) => document.getElementById(id);
const FILTERS = ['search', 'type', 'category', 'status'];
const FIELDS = ['title', 'description', 'type', 'category', 'location', 'eventDate'];

function showError(err) {
  $('error').textContent = err.response?.data?.message || 'Une erreur est survenue';
}

function currentFilters() {
  const f = {};
  for (const name of FILTERS) {
    const v = $('f-' + name).value.trim();
    if (v) f[name] = v;
  }
  return f;
}

function button(label, onClick) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = label;
  b.addEventListener('click', onClick);
  return b;
}

function line(className, text) {
  const p = document.createElement('div');
  if (className) p.className = className;
  p.textContent = text;
  return p;
}

function render(items) {
  const ul = $('list');
  ul.replaceChildren();
  if (items.length === 0) {
    const li = document.createElement('li');
    li.textContent = 'Aucune annonce.';
    ul.append(li);
    return;
  }
  for (const item of items) {
    const id = item._id ?? item.id;
    const li = document.createElement('li');

    const title = document.createElement('strong');
    title.textContent = item.title;
    const badge = document.createElement('span');
    badge.className = 'badge ' + item.status;
    badge.textContent = item.status;

    li.append(title, ' ', badge,
      line('', item.description),
      line('meta', `${item.type} · ${item.category} · ${item.location} · ${item.eventDate}`));

    if (item.status === 'actif') {
      li.append(button('Modifier', () => startEdit(item)),
                button('Restituer', () => doReturn(id)));
    } else {
      li.append(button('Supprimer', () => doDelete(id)));
    }
    ul.append(li);
  }
}

async function refresh() {
  try {
    const { data } = await api.get('/items', { params: currentFilters() });
    render(data);
    $('error').textContent = '';
  } catch (e) { showError(e); }
}

async function doReturn(id) {
  try {
    await api.patch(`/items/${id}/return`);
    await refresh();
  } catch (e) { showError(e); }
}

async function doDelete(id) {
  if (!confirm('Supprimer cette annonce ?')) return;
  try {
    await api.delete(`/items/${id}`);
    await refresh();
  } catch (e) { showError(e); }
}

function startEdit(item) {
  editingId = item._id ?? item.id;
  for (const f of FIELDS) $(f).value = item[f];
  $('type').disabled = true;
  $('form-title').textContent = "Modifier l'annonce";
  $('submit-btn').textContent = 'Enregistrer';
  $('cancel-btn').hidden = false;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetForm() {
  editingId = null;
  $('form').reset();
  $('type').disabled = false;
  $('form-title').textContent = 'Nouvelle annonce';
  $('submit-btn').textContent = 'Publier';
  $('cancel-btn').hidden = true;
}

async function submitForm(e) {
  e.preventDefault();
  const body = {};
  for (const f of FIELDS) body[f] = $(f).value;
  try {
    if (editingId) {
      delete body.type;
      await api.patch(`/items/${editingId}`, body);
    } else {
      await api.post('/items', body);
    }
    resetForm();
    await refresh();
  } catch (err) { showError(err); }
}

$('form').addEventListener('submit', submitForm);
$('cancel-btn').addEventListener('click', resetForm);
for (const name of FILTERS) $('f-' + name).addEventListener('input', refresh);
refresh();