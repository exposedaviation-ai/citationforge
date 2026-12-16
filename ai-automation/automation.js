(() => {
  'use strict';
  const form = document.getElementById('automation-enquiry-form');
  const output = document.getElementById('automation-brief-output');
  const brief = document.getElementById('automation-brief-text');
  const copy = document.getElementById('copy-automation-brief');
  const status = document.getElementById('automation-copy-status');
  const year = document.getElementById('automation-year');
  if (year) year.textContent = String(new Date().getFullYear());
  if (!form) return;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    brief.textContent = [
      'CITEANVIL — AI AUTOMATION ENQUIRY',
      '=================================',
      'Business: ' + data.get('business'),
      'Work email: ' + data.get('email'),
      'Priority: ' + data.get('need'),
      '',
      'Current process and desired improvement:',
      data.get('details'),
      '',
      'Prepared locally. This brief has not been transmitted.'
    ].join('\n');
    output.hidden = false;
    status.textContent = '';
    output.scrollIntoView({behavior:'smooth',block:'nearest'});
  });
  if (copy) copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(brief.textContent); status.textContent = 'Brief copied.'; }
    catch { status.textContent = 'Select the brief text and copy it manually.'; }
  });
})();