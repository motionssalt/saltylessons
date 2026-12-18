const TOKEN_KEY = 'saltylessons_github_pat';
const $ = (id) => document.getElementById(id);
let blobUrl;

function loadToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

function saveToken(value) {
  try {
    if (value) localStorage.setItem(TOKEN_KEY, value);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {}
}

function makeSlug(content) {
  const firstLine = content.split(/\r?\n/).find((l) => l.trim()) || 'lesson';
  return (
    firstLine
      .replace(/^#+\s*/, '')
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .slice(0, 48)
      .replace(/^-+|-+$/g, '') || 'lesson'
  );
}

function setLoggedIn(ok) {
  $('login').hidden = ok;
  $('studio').hidden = !ok;
  if (ok) {
    $('github-token').value = loadToken();
  } else {
    $('result').hidden = true;
    $('output').value = '';
    if (blobUrl) {
      URL.revokeObjectURL(blobUrl);
      blobUrl = undefined;
    }
    $('download').removeAttribute('href');
  }
}

const status = (text) => {
  $('status').textContent = text;
};

async function apiGetTemplate() {
  const r = await fetch('/api/template', { method: 'GET' });
  const j = await r.json();
  if (!r.ok) {
    if (r.status === 401) setLoggedIn(false);
    throw Error(j.error || 'Could not load prompt template');
  }
  return j.template;
}

async function apiPost(action, data) {
  const r = await fetch(`/api/${action}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const j = await r.json();
  if (!r.ok) throw Error(j.error || 'Request failed');
  return j;
}

async function runForm(e, work) {
  e.preventDefault();
  const btn = e.currentTarget.querySelector('button[type="submit"], button:not([type])');
  if (btn) btn.disabled = true;
  status('');
  try {
    await work();
  } catch (err) {
    status(err.message);
  } finally {
    if (btn) btn.disabled = false;
  }
}

$('github-token').addEventListener('input', () => {
  saveToken($('github-token').value.trim());
});

$('toggle-token').addEventListener('click', () => {
  const input = $('github-token');
  const hidden = input.type === 'password';
  input.type = hidden ? 'text' : 'password';
  $('toggle-token').textContent = hidden ? 'Hide' : 'Show';
});

$('clear-token').addEventListener('click', () => {
  $('github-token').value = '';
  saveToken('');
  status('GitHub token cleared from this browser.');
});

$('unlock').addEventListener('submit', (e) =>
  runForm(e, async () => {
    try {
      await apiPost('login', { passcode: $('passcode').value });
      setLoggedIn(true);
    } finally {
      $('passcode').value = '';
    }
  }),
);

$('logout').onclick = async () => {
  try {
    await apiPost('logout', {});
    setLoggedIn(false);
    status('Studio locked.');
  } catch (e) {
    status(e.message);
  }
};

// Build the prompt entirely in the browser so the GitHub token never touches any server.
$('brief').addEventListener('submit', (e) =>
  runForm(e, async () => {
    const token = $('github-token').value.trim();
    saveToken(token);
    const content = $('content').value.trim();
    const level = $('level').value;
    const teaser = $('teaser').checked;
    if (!content) throw Error('Paste your script or breakdown first.');
    const template = await apiGetTemplate();
    const lessonJson = JSON.stringify({ content, level, teaser }, null, 2).replace(/`/g, '\\u0060');
    const prompt = template
      .replace('{{LESSON_JSON}}', () => lessonJson)
      .replace('<PASTE_GITHUB_PAT>', () => token || '<PASTE_GITHUB_PAT>');
    const filename = `saltylessons-${makeSlug(content)}.md`;
    $('output').value = prompt;
    if (blobUrl) URL.revokeObjectURL(blobUrl);
    blobUrl = URL.createObjectURL(new Blob([prompt], { type: 'text/markdown;charset=utf-8' }));
    $('download').href = blobUrl;
    $('download').download = filename;
    $('result').hidden = false;
    status(token ? 'Prompt ready (token inserted locally in browser).' : 'Prompt ready (placeholder token used).');
    $('result').scrollIntoView({ block: 'start' });
  }),
);

$('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText($('output').value);
    status('Copied to clipboard.');
  } catch {
    $('output').select();
    status('Select and copy the highlighted prompt.');
  }
};

fetch('/api/session')
  .then((r) => r.json())
  .then((r) => setLoggedIn(Boolean(r.authenticated)))
  .catch((e) => {
    setLoggedIn(false);
    status(e.message);
  });
