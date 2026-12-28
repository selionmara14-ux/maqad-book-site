const form = document.getElementById('contact-form');

if (form) {
  const successPanel = document.getElementById('form-success');
  const againButton = document.getElementById('send-again');

  const entries = [
    { key: 'name', input: form.querySelector('#name'), error: form.querySelector('#name-error') },
    { key: 'email', input: form.querySelector('#email'), error: form.querySelector('#email-error') },
    { key: 'topic', input: form.querySelector('#topic'), error: form.querySelector('#topic-error') },
    { key: 'message', input: form.querySelector('#message'), error: form.querySelector('#message-error') },
    { key: 'consent', input: form.querySelector('#consent'), error: form.querySelector('#consent-error') }
  ].filter((entry) => entry.input && entry.error);

  const validators = {
    name(value) {
      const text = value.trim();
      if (!text) return 'اكتبي اسمك أولًا.';
      if (text.length < 3) return 'الاسم يحتاج ثلاثة أحرف على الأقل.';
      if (text.length > 60) return 'الاسم أطول من اللازم.';
      return '';
    },
    email(value) {
      const text = value.trim();
      if (!text) return 'البريد الإلكتروني مطلوب.';
      if (!/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(text)) return 'اكتبي بريدًا صحيحًا مثل name@example.com.';
      return '';
    },
    topic(value) {
      if (!value) return 'اختاري نوع الرسالة.';
      return '';
    },
    message(value) {
      const text = value.trim();
      if (!text) return 'اكتبي رسالتك.';
      if (text.length < 20) return 'اكتبي ٢٠ حرفًا على الأقل حتى تصل الفكرة.';
      if (text.length > 1500) return 'الرسالة طويلة، اختصريها قليلًا.';
      return '';
    },
    consent(value, input) {
      if (!input.checked) return 'يجب الموافقة قبل الإرسال.';
      return '';
    }
  };

  function validateEntry(entry) {
    const message = validators[entry.key](entry.input.value, entry.input);
    entry.error.textContent = message;

    const container = entry.input.closest('.field');

    if (container) container.classList.toggle('has-error', Boolean(message));

    if (message) {
      entry.input.setAttribute('aria-invalid', 'true');
    } else {
      entry.input.removeAttribute('aria-invalid');
    }

    return !message;
  }

  function clearEntry(entry) {
    entry.error.textContent = '';
    entry.input.removeAttribute('aria-invalid');
    const container = entry.input.closest('.field');
    if (container) container.classList.remove('has-error');
  }

  function findEntry(target) {
    return entries.find((entry) => entry.input === target);
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    form.dataset.touched = 'true';

    let firstInvalid = null;

    entries.forEach((entry) => {
      const valid = validateEntry(entry);
      if (!valid && !firstInvalid) firstInvalid = entry.input;
    });

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    form.reset();
    entries.forEach(clearEntry);
    form.classList.add('is-sent');

    if (successPanel) {
      successPanel.classList.add('is-visible');
      successPanel.setAttribute('tabindex', '-1');
      successPanel.focus();
    }
  });

  form.addEventListener('input', (event) => {
    if (form.dataset.touched !== 'true') return;
    const entry = findEntry(event.target);
    if (entry) validateEntry(entry);
  });

  form.addEventListener('change', (event) => {
    if (form.dataset.touched !== 'true') return;
    const entry = findEntry(event.target);
    if (entry) validateEntry(entry);
  });

  if (againButton) {
    againButton.addEventListener('click', () => {
      if (successPanel) successPanel.classList.remove('is-visible');
      form.classList.remove('is-sent');
      form.dataset.touched = 'false';
      entries.forEach(clearEntry);
      const first = form.querySelector('#name');
      if (first) first.focus();
    });
  }
}
