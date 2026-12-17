import {
  inquiryMessage,
  localToday,
  validateInquiry,
  whatsappUrl,
  type Inquiry,
  type InquiryField,
} from '../../lib/inquiry';

function initInquiry(form: HTMLFormElement) {
  const find = <T extends HTMLElement>(id: string) => form.querySelector<T>('#' + id)!;
  const service = find<HTMLSelectElement>('service');
  const occasion = find<HTMLSelectElement>('occasion');
  const custom = find<HTMLInputElement>('custom');
  const mood = find<HTMLSelectElement>('mood');
  const date = find<HTMLInputElement>('date');
  const requirements = find<HTMLTextAreaElement>('requirements');
  const coverage = find<HTMLTextAreaElement>('coverage');
  const status = find('form-status');
  const draft = find<HTMLTextAreaElement>('draft');
  const params = new URLSearchParams(location.search);

  function allowedValue(select: HTMLSelectElement, value: string) {
    return Array.from(select.options).some((option) => option.value === value) ? value : '';
  }

  // Keep only the chosen category and mood in this tab. Browser privacy settings
  // might disable storage, so URL handoffs always work independently.
  function restore(select: HTMLSelectElement) {
    let saved = '';
    try {
      saved = sessionStorage.getItem('genzora-' + select.name) || '';
    } catch {
      /* URL only */
    }
    select.value = allowedValue(select, params.get(select.name) ?? saved);
  }

  function remember(select: HTMLSelectElement) {
    const key = 'genzora-' + select.name;
    try {
      if (!select.value || select.value === 'undecided') sessionStorage.removeItem(key);
      else sessionStorage.setItem(key, select.value);
    } catch {
      /* optional */
    }
  }

  function showCustom() {
    const show = service.value === 'custom' || occasion.value === 'other';
    find('custom-field').hidden = !show;
    custom.disabled = !show;
    custom.required = show;
    clearError(custom);
  }

  function updateService() {
    const option = service.selectedOptions[0];
    const template = Array.from(
      form.querySelectorAll<HTMLTemplateElement>('template[data-occasions]'),
    ).find((item) => item.dataset.occasions === service.value);
    occasion.replaceChildren();
    if (template) occasion.append(template.content.cloneNode(true));
    const show = !!template && service.value !== 'custom';
    occasion.disabled = !show;
    find('occasion-field').hidden = !show;
    requirements.disabled = option?.dataset.requirements !== 'true';
    find('requirements-field').hidden = requirements.disabled;
    coverage.placeholder = option?.dataset.prompt || 'Which moments are important to you?';
    showCustom();
  }

  function clearError(field: HTMLElement) {
    field.removeAttribute('aria-invalid');
    const error = find(field.id + '-error');
    if (error) error.textContent = '';
  }

  function clearResult() {
    status.textContent = '';
    draft.value = '';
    find('draft-field').hidden = true;
  }

  restore(service);
  restore(mood);
  updateService();
  occasion.value = allowedValue(occasion, params.get('occasion') ?? '');
  showCustom();
  for (const select of [service, mood]) {
    remember(select);
    select.addEventListener('change', () => remember(select));
  }
  service.addEventListener('change', updateService);
  occasion.addEventListener('change', showCustom);
  date.min = localToday();
  date.addEventListener('focus', () => {
    date.min = localToday();
  });
  form.addEventListener('input', (event) => {
    clearResult();
    if (event.target instanceof HTMLElement) clearError(event.target);
  });

  function readInquiry(): Inquiry {
    const values = new FormData(form);
    const value = (name: InquiryField) => String(values.get(name) || '').trim();
    const label = (select: HTMLSelectElement) =>
      select.value ? select.selectedOptions[0]?.text || '' : '';
    return {
      name: value('name'),
      service: label(service),
      occasion: label(occasion),
      needsDescription: custom.required,
      custom: value('custom'),
      date: value('date'),
      location: value('location'),
      mood: label(mood),
      coverage: value('coverage'),
      budget: value('budget'),
      requirements: value('requirements'),
      notes: value('notes'),
    };
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearResult();
    form.querySelectorAll<HTMLElement>('[aria-invalid]').forEach(clearError);
    const input = readInquiry();
    const errors = validateInquiry(input);
    if (date.validity.badInput) errors.date = 'Enter a complete date or leave it open.';
    for (const [id, error] of Object.entries(errors)) {
      const field = find(id);
      field.closest('details')?.setAttribute('open', '');
      field.setAttribute('aria-invalid', 'true');
      find(id + '-error').textContent = error;
    }
    const invalid = form.querySelector<HTMLElement>('[aria-invalid]');
    if (invalid) {
      status.textContent = 'Please check the highlighted fields.';
      invalid.focus();
      return;
    }
    const message = inquiryMessage(input);
    const destination = whatsappUrl(form.dataset.whatsapp || '', message);
    if (
      event.submitter instanceof HTMLButtonElement &&
      event.submitter.value === 'whatsapp' &&
      destination
    ) {
      window.open(destination, '_blank', 'noopener,noreferrer');
      status.textContent =
        'Review your message in WhatsApp before sending. If it didn’t open, copy your inquiry instead.';
      return;
    }
    draft.value = message;
    try {
      await navigator.clipboard.writeText(message);
      if (draft.value === message)
        status.textContent = 'Inquiry copied. Paste it into your preferred messaging app.';
    } catch {
      if (draft.value !== message) return;
      find('draft-field').hidden = false;
      status.textContent = 'Automatic copy is unavailable. Select and copy your message below.';
      draft.focus();
      draft.select();
    }
  });
  form.noValidate = true;
  form.hidden = false;
}

const inquiry = document.querySelector<HTMLFormElement>('#inquiry');
if (inquiry) initInquiry(inquiry);
