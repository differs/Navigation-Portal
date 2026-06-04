import { categories, localeDisplayNames, localeOrder } from '../src/lib/data';
import {
  escapeHtml,
  htmlResponse,
  isAdminAuthorized,
  listSubmissions,
  resolveAdminToken,
  resolveTurnstileSiteKey,
  type Env,
} from './_shared/admin';

type AdminMessage = {
  kind: 'success' | 'error' | 'notice';
  text: string;
};

function parseMessage(url: URL): AdminMessage | null {
  const status = url.searchParams.get('status');
  const error = url.searchParams.get('error');
  if (error) {
    const messages: Record<string, string> = {
      invalid_token: 'Admin token is invalid.',
      turnstile_failed: 'Turnstile verification failed.',
      invalid_submission: 'Submission payload is invalid.',
      db_missing: 'D1 binding DB is not configured yet.',
      unauthorized: 'You must log in first.',
    };
    return { kind: 'error', text: messages[error] ?? 'Request failed.' };
  }
  if (status === 'logged-in') return { kind: 'success', text: 'Logged in successfully.' };
  if (status === 'logged-out') return { kind: 'notice', text: 'Logged out.' };
  if (status === 'submitted') return { kind: 'success', text: 'Submission saved as pending.' };
  return null;
}

function renderMessage(message: AdminMessage | null): string {
  if (!message) return '';
  return `<div class="message ${message.kind}">${escapeHtml(message.text)}</div>`;
}

function renderWidget(siteKey: string | null): string {
  if (!siteKey) {
    return `
      <p class="help-text">
        Turnstile is not configured yet. Add <code>TURNSTILE_SITE_KEY</code> and <code>TURNSTILE_SECRET_KEY</code> in Cloudflare or use the local testing keys.
      </p>
    `;
  }

  return `
    <script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>
    <div class="turnstile-wrap">
      <div class="cf-turnstile" data-sitekey="${escapeHtml(siteKey)}"></div>
    </div>
  `;
}

function renderLayout(title: string, body: string): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(title)}</title>
    <style>
      :root {
        color-scheme: light;
        --bg: #f4f7fb;
        --surface: rgba(255,255,255,0.9);
        --surface-strong: #ffffff;
        --border: rgba(15, 23, 42, 0.12);
        --text: #101828;
        --text-soft: #475467;
        --muted: #667085;
        --primary: #0f766e;
        --primary-strong: #115e59;
        --accent: #2563eb;
        --success: #15803d;
        --warning: #b45309;
        --danger: #b42318;
        --radius: 20px;
        font-family: "Trebuchet MS", "Segoe UI", "Avenir Next", "Noto Sans", sans-serif;
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        min-height: 100vh;
        color: var(--text);
        background:
          radial-gradient(circle at top left, rgba(37,99,235,0.12), transparent 36%),
          radial-gradient(circle at top right, rgba(15,118,110,0.12), transparent 32%),
          linear-gradient(180deg, #f8fbff 0%, #f2f6fb 38%, #eef4f8 100%);
      }
      a { color: inherit; text-decoration: none; }
      button, input, select, textarea { font: inherit; }
      .shell {
        width: min(1180px, calc(100vw - 2rem));
        margin: 0 auto;
        padding: 1.25rem 0 3rem;
      }
      .panel {
        border: 1px solid var(--border);
        background: var(--surface);
        backdrop-filter: blur(16px);
        border-radius: 28px;
        box-shadow: 0 14px 40px rgba(16, 24, 40, 0.08);
      }
      .hero {
        padding: 1.35rem;
      }
      .eyebrow {
        display: inline-flex;
        align-items: center;
        padding: 0.35rem 0.7rem;
        border-radius: 999px;
        background: rgba(15,23,42,0.04);
        color: var(--text-soft);
        font-size: 0.82rem;
        font-weight: 650;
        letter-spacing: 0.02em;
      }
      h1, h2, h3, p { margin: 0; }
      h1 {
        margin-top: 0.9rem;
        font-size: clamp(2rem, 4.5vw, 3.6rem);
        line-height: 1;
        letter-spacing: -0.04em;
        max-width: 11ch;
      }
      .intro {
        margin-top: 0.9rem;
        max-width: 70ch;
        color: var(--text-soft);
        line-height: 1.65;
      }
      .grid {
        display: grid;
        grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
        gap: 1rem;
        margin-top: 1rem;
      }
      .card {
        padding: 1rem;
        border: 1px solid var(--border);
        background: rgba(255,255,255,0.85);
        border-radius: var(--radius);
        box-shadow: 0 1px 2px rgba(16, 24, 40, 0.04);
      }
      .section-head {
        display: flex;
        justify-content: space-between;
        align-items: end;
        gap: 1rem;
        margin-bottom: 0.9rem;
      }
      .section-head p { color: var(--muted); line-height: 1.55; margin-top: 0.25rem; }
      .stack { display: grid; gap: 0.8rem; }
      label {
        display: grid;
        gap: 0.45rem;
        color: var(--text-soft);
        font-size: 0.92rem;
        font-weight: 600;
      }
      input, select, textarea {
        width: 100%;
        padding: 0.8rem 0.95rem;
        border-radius: 14px;
        border: 1px solid rgba(37, 99, 235, 0.18);
        background: rgba(255,255,255,0.92);
        color: var(--text);
      }
      textarea { min-height: 8rem; resize: vertical; }
      input:focus, select:focus, textarea:focus, button:focus {
        outline: none;
        border-color: rgba(37, 99, 235, 0.45);
        box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.12);
      }
      .actions {
        display: flex;
        gap: 0.75rem;
        flex-wrap: wrap;
        align-items: center;
      }
      .button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.45rem;
        padding: 0.78rem 1rem;
        border-radius: 999px;
        border: 1px solid transparent;
        cursor: pointer;
      }
      .button.primary {
        color: white;
        background: linear-gradient(135deg, var(--primary), var(--accent));
      }
      .button.ghost {
        color: var(--text-soft);
        background: rgba(255,255,255,0.8);
        border-color: var(--border);
      }
      .message {
        margin-top: 1rem;
        padding: 0.9rem 1rem;
        border-radius: 14px;
        border: 1px solid var(--border);
      }
      .message.success { color: var(--success); background: rgba(21,128,61,0.08); }
      .message.error { color: var(--danger); background: rgba(180,35,24,0.08); }
      .message.notice { color: var(--warning); background: rgba(180,83,9,0.08); }
      .message + .section { margin-top: 1rem; }
      .section { margin-top: 1.1rem; }
      .table-wrap {
        overflow: auto;
        border-radius: 18px;
        border: 1px solid var(--border);
      }
      table {
        width: 100%;
        border-collapse: collapse;
        min-width: 780px;
        background: rgba(255,255,255,0.9);
      }
      th, td {
        padding: 0.85rem 0.8rem;
        border-bottom: 1px solid rgba(15,23,42,0.08);
        text-align: left;
        vertical-align: top;
      }
      th {
        font-size: 0.78rem;
        color: var(--muted);
        text-transform: uppercase;
        letter-spacing: 0.08em;
      }
      td {
        color: var(--text-soft);
      }
      .pill {
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;
        padding: 0.32rem 0.55rem;
        border-radius: 999px;
        font-size: 0.76rem;
        border: 1px solid rgba(15,23,42,0.08);
        background: rgba(15,23,42,0.04);
        color: var(--text-soft);
      }
      .help-text {
        margin-top: 0.75rem;
        color: var(--muted);
        line-height: 1.55;
      }
      .turnstile-wrap { margin-top: 0.75rem; }
      .topbar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 1rem;
        padding: 0.95rem 1rem;
        margin-bottom: 1rem;
        border: 1px solid var(--border);
        background: rgba(255,255,255,0.75);
        backdrop-filter: blur(16px);
        border-radius: 999px;
      }
      .brand {
        display: grid;
        gap: 0.2rem;
      }
      .brand strong { letter-spacing: -0.02em; }
      .meta-line { color: var(--muted); font-size: 0.9rem; }
      .scope-list {
        display: flex;
        gap: 0.45rem;
        flex-wrap: wrap;
      }
      .stacked-form {
        display: grid;
        gap: 0.85rem;
      }
      .muted { color: var(--muted); }
      @media (max-width: 960px) {
        .grid { grid-template-columns: 1fr; }
        .topbar, .section-head { align-items: flex-start; flex-direction: column; }
      }
    </style>
  </head>
  <body>
    <div class="shell">
      ${body}
    </div>
  </body>
</html>`;
}

export async function renderAdminPage(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const siteKey = resolveTurnstileSiteKey(env, request);
  const adminToken = resolveAdminToken(env, request);
  const message = parseMessage(url);
  const authorized = isAdminAuthorized(env, request);

  const summaryLine = adminToken
    ? 'Protected by a cookie session, Turnstile, and D1.'
    : 'Configure ADMIN_TOKEN in Cloudflare before enabling writes.';

  const topbar = `
    <div class="topbar">
      <div class="brand">
        <strong>Navigation Portal Admin</strong>
        <span class="meta-line">${escapeHtml(summaryLine)}</span>
      </div>
      <div class="scope-list">
        <span class="pill">Cloudflare Pages Functions</span>
        <span class="pill">Turnstile</span>
        <span class="pill">D1</span>
      </div>
    </div>
  `;

  if (!authorized) {
    const body = `
      ${topbar}
      <section class="hero panel">
        <span class="eyebrow">Admin entry</span>
        <h1>Sign in to review submissions</h1>
        <p class="intro">
          This lightweight admin entry point is designed for curated submissions and review workflow.
          It uses Cloudflare Pages Functions, Turnstile, and a D1-backed submission queue.
        </p>
        ${renderMessage(message)}
        <div class="grid">
          <div class="card">
            <div class="section-head">
              <div>
                <h2>Sign in</h2>
                <p>Enter the admin token and pass Turnstile. In local development, the page uses Cloudflare's test keys.</p>
              </div>
            </div>
            <form class="stacked-form" action="/api/admin/login" method="post">
              <label>
                Admin token
                <input type="password" name="token" autocomplete="current-password" placeholder="${adminToken ? 'Enter admin token' : 'Configure ADMIN_TOKEN first'}" required />
              </label>
              ${renderWidget(siteKey)}
              <div class="actions">
                <button class="button primary" type="submit">Unlock dashboard</button>
                <span class="muted">Cookies are HttpOnly and scoped to the site.</span>
              </div>
            </form>
          </div>
          <div class="card">
            <div class="section-head">
              <div>
                <h2>What this covers</h2>
                <p>Enough surface area for a practical MVP without introducing a full CMS.</p>
              </div>
            </div>
            <div class="stack">
              <div class="pill">Pending submissions stored in D1</div>
              <div class="pill">Turnstile on sensitive POST actions</div>
              <div class="pill">Simple token-based access control</div>
              <div class="pill">Ready to swap to a richer review UI later</div>
            </div>
          </div>
        </div>
      </section>
    `;
    return htmlResponse(renderLayout('Admin - Navigation Portal', body));
  }

  const submissions = env.DB ? await listSubmissions(env.DB) : [];

  const categoryOptions = categories
    .map((category) => `<option value="${escapeHtml(category.id)}">${escapeHtml(category.locales.en.name)}</option>`)
    .join('');
  const localeOptions = localeOrder
    .map((locale) => `<option value="${locale}">${escapeHtml(localeDisplayNames[locale])}</option>`)
    .join('');
  const rows = submissions.length
    ? submissions
        .map(
          (submission) => `
            <tr>
              <td><strong>${escapeHtml(submission.name)}</strong><div class="muted">${escapeHtml(submission.status)}</div></td>
              <td><a href="${escapeHtml(submission.url)}" target="_blank" rel="noreferrer">${escapeHtml(submission.url)}</a></td>
              <td>${escapeHtml(submission.categoryId)}</td>
              <td>${escapeHtml(submission.locale)}</td>
              <td>${escapeHtml(submission.notes ?? '—')}</td>
              <td>${escapeHtml(submission.createdAt)}</td>
            </tr>
          `,
        )
        .join('')
    : `<tr><td colspan="6" class="muted">No submissions yet.</td></tr>`;

  const body = `
    ${topbar}
    <section class="hero panel">
      <span class="eyebrow">Admin dashboard</span>
      <h1>Review pending submissions</h1>
      <p class="intro">
        New submissions land here as pending records. From here you can review and later connect an approval flow
        or export process without replacing the current static site.
      </p>
      ${renderMessage(message)}
      <div class="actions" style="margin-top: 1rem;">
        <form action="/api/admin/logout" method="post">
          <button class="button ghost" type="submit">Log out</button>
        </form>
        <span class="muted">${submissions.length} pending submission${submissions.length === 1 ? '' : 's'}</span>
      </div>
      <div class="grid">
        <div class="card">
          <div class="section-head">
            <div>
              <h2>Add a submission</h2>
              <p>Store a new review candidate in D1.</p>
            </div>
          </div>
          <form class="stacked-form" action="/api/admin/submissions" method="post">
            <label>
              Site name
              <input type="text" name="name" placeholder="Example: Linear" required />
            </label>
            <label>
              URL
              <input type="url" name="url" placeholder="https://example.com" required />
            </label>
            <div class="grid" style="grid-template-columns: repeat(2, minmax(0, 1fr));">
              <label>
                Category
                <select name="categoryId" required>
                  ${categoryOptions}
                </select>
              </label>
              <label>
                Locale
                <select name="locale" required>
                  ${localeOptions}
                </select>
              </label>
            </div>
            <label>
              Notes
              <textarea name="notes" placeholder="Why should this be reviewed?"></textarea>
            </label>
            ${renderWidget(siteKey)}
            <div class="actions">
              <button class="button primary" type="submit">Save as pending</button>
              <span class="muted">All writes go through the D1 binding.</span>
            </div>
          </form>
        </div>
        <div class="card">
          <div class="section-head">
            <div>
              <h2>Submission queue</h2>
              <p>Latest D1 records surfaced in the dashboard.</p>
            </div>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>URL</th>
                  <th>Category</th>
                  <th>Locale</th>
                  <th>Notes</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                ${rows}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  `;

  return htmlResponse(renderLayout('Admin - Navigation Portal', body));
}

export const onRequest: PagesFunction<Env> = async (context) => {
  if (context.request.method !== 'GET') {
    return new Response('Method Not Allowed', {
      status: 405,
      headers: { Allow: 'GET' },
    });
  }

  return renderAdminPage(context.request, context.env);
};
