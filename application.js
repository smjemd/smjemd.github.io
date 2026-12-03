(() => {
  'use strict';
  const form = document.getElementById('application-form');
  if (!form) return;
  const button = form.querySelector('button[type="submit"]');
  const status = document.getElementById('application-status');
  const channel = form.elements.channel;
  const references = form.elements.references;
  const fields = [...form.querySelectorAll('input, textarea')];
  let sending = false;
  let attempt = null;
  const isHttpLink = value => {
    try { return ['https:', 'http:'].includes(new URL(value).protocol); } catch { return false; }
  };
  const profileIsValid = value => {
    try {
      const url = new URL(value);
      return isHttpLink(value) && /^(www\.|m\.)?(youtube\.com|instagram\.com|youtu\.be)$/i.test(url.hostname) && url.pathname.length > 1 && !url.username && !url.password;
    } catch { return false; }
  };
  [channel, references].forEach(field => field.addEventListener('input', () => field.setCustomValidity('')));
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending) return;
    channel.setCustomValidity(profileIsValid(channel.value.trim()) ? '' : 'Please enter a YouTube or Instagram profile link.');
    const links = references.value.trim().split(/\s+/).filter(Boolean);
    references.setCustomValidity(links.length >= 1 && links.length <= 5 && links.every(isHttpLink) ? '' : 'Add 1–5 video links, with one link per line.');
    if (!form.reportValidity()) return;
    const values = Object.fromEntries(new FormData(form));
    for (const key of Object.keys(values)) values[key] = values[key].trim();
    const fingerprint = JSON.stringify(values);
    // Keep the same key when retrying an unchanged application after a network error.
    if (!attempt || attempt.fingerprint !== fingerprint) attempt = { fingerprint, id: crypto.randomUUID() };
    const payload = { ...values, submissionId: attempt.id };
    sending = true;
    fields.forEach(field => { field.disabled = true; });
    button.disabled = true;
    button.textContent = 'Sending…';
    form.setAttribute('aria-busy', 'true');
    status.dataset.state = 'sending';
    status.textContent = 'Sending your application…';
    try {
      const response = await fetch(form.action, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload), signal: AbortSignal.timeout(22000)
      });
      const result = await response.json();
      if (!response.ok || result.ok !== true) throw new Error(result.message || 'Your application could not be sent. Please try again or email javadcreate@gmail.com.');
      status.dataset.state = 'success';
      status.textContent = 'Application sent. Thank you! I’ll review your project and reply to the email address you provided.';
      form.reset();
      attempt = null;
    } catch (error) {
      status.dataset.state = 'error';
      status.textContent = ['TimeoutError', 'AbortError', 'TypeError', 'SyntaxError'].includes(error.name)
        ? 'We couldn’t confirm delivery. Your details are still here—please try again, or email javadcreate@gmail.com.'
        : error.message;
    } finally {
      sending = false;
      fields.forEach(field => { field.disabled = false; });
      button.disabled = false;
      button.textContent = 'Send application';
      form.removeAttribute('aria-busy');
      status.focus({ preventScroll: true });
    }
  });
})();
