/* FitLife — navigation, query-based form preselection, and client-side validation. */
'use strict';
document.documentElement.classList.add('js');

const menuButton = document.querySelector('.menu-toggle');
const menu = document.getElementById('main-navigation');
if (menuButton && menu) {
  function setMenu(open) {
    menu.classList.toggle('is-open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  }
  menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', event => {
    if (event.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menuButton.focus();
    }
  });
  window.matchMedia('(max-width: 880px)').addEventListener('change', () => setMenu(false));
}

// Only accept URL values that match options in the appropriate dropdown.
const form = document.getElementById('registration-form');
if (form) {
  const fields = Array.from(form.querySelectorAll('input, select, textarea'));
  const params = new URLSearchParams(window.location.search);
  for (const key of ['service', 'membership']) {
    const select = document.getElementById(key);
    const value = params.get(key);
    if (value && Array.from(select.options).some(option => !option.disabled && option.value === value)) {
      select.value = value;
    }
  }

  const confirmation = document.getElementById('confirmation');
  const summary = document.getElementById('confirmation-details');

  // In addition to native constraints, reject whitespace-only data and check
  // trimmed content. Unicode letters allow names from different languages.
  function updateCustomValidity(field) {
    field.setCustomValidity('');
    const value = field.value.trim();
    if (field.id === 'full-name' && field.value && (!/^\p{L}+(?: +\p{L}+)*$/u.test(value) || value.replace(/ /g, '').length < 3)) {
      field.setCustomValidity('Enter at least 3 letters using letters and spaces only.');
    }
    if (field.id === 'message' && field.value && value.length < 10) {
      field.setCustomValidity('Please enter at least 10 characters about your inquiry or goals.');
    }
  }

  const labels = {
    'full-name': 'Full name', email: 'Email address', phone: 'Phone number',
    service: 'Service / programme', membership: 'Membership package', message: 'Message / fitness goals'
  };

  function messageFor(field) {
    const validity = field.validity;
    if (validity.valid) return '';
    if (validity.customError) return field.validationMessage;
    if (validity.valueMissing) {
      return field.tagName === 'SELECT' ? 'Please choose an option.' : 'Please enter your ' + labels[field.id].toLowerCase() + '.';
    }
    if (field.id === 'email' && validity.typeMismatch) return 'Enter a valid email address, for example name@example.com.';
    if (field.id === 'phone') return 'Enter exactly 10 digits without spaces or symbols (e.g. 0771234567).';
    if (field.id === 'full-name') return 'Enter at least 3 letters using letters and spaces only.';
    if (field.id === 'message') return 'Please enter at least 10 characters.';
    return field.validationMessage;
  }

  function showFeedback(field) {
    const message = messageFor(field);
    const error = document.getElementById(field.id + '-error');
    error.textContent = message;
    if (message) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
  }

  for (const field of fields) {
    const refresh = () => {
      updateCustomValidity(field);
      if (field.hasAttribute('aria-invalid')) showFeedback(field);
      if (!confirmation.hidden) confirmation.hidden = true;
    };
    field.addEventListener('input', refresh);
    field.addEventListener('change', refresh);
    field.addEventListener('blur', () => {
      updateCustomValidity(field);
      if (field.value || field.hasAttribute('aria-invalid')) showFeedback(field);
    });
  }

  // Native HTML5 validation is intentionally active: invalid events bubble
  // through this capturing listener before the browser shows its own feedback.
  form.addEventListener('invalid', event => {
    updateCustomValidity(event.target);
    showFeedback(event.target);
    confirmation.hidden = true;
  }, true);

  form.addEventListener('submit', event => {
    event.preventDefault(); // Static assignment demo — no personal data transmitted.
    fields.forEach(updateCustomValidity);
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    fields.forEach(showFeedback);
    summary.replaceChildren();
    for (const field of fields) {
      const term = document.createElement('dt');
      term.textContent = labels[field.id];
      const value = document.createElement('dd');
      value.textContent = field.tagName === 'SELECT'
        ? field.options[field.selectedIndex].text
        : field.value.trim();
      summary.append(term, value);
    }
    confirmation.hidden = false;
    confirmation.focus();
    confirmation.scrollIntoView({block: 'nearest'});
  });
  // Enable the submit control only after the demo handler is ready.
  form.querySelector('button[type=submit]').disabled = false;
}

// Keep the screenshot-style local map preview visible until the visitor
// requests the live Google map. The iframe is the only online resource.
const mapToggle = document.getElementById('map-toggle');
const mapPanel = document.getElementById('map-panel');
if (mapToggle && mapPanel) {
  const mapFrame = mapPanel.querySelector('iframe');
  mapToggle.addEventListener('click', () => {
    const open = mapToggle.getAttribute('aria-expanded') !== 'true';
    mapToggle.setAttribute('aria-expanded', String(open));
    mapPanel.hidden = !open;
    if (open && !mapFrame.hasAttribute('src')) mapFrame.src = mapFrame.dataset.src;
  });
}
