window.site_ = {
  init() {
    const form = document.getElementById('signupForm');
    const section = document.getElementById('sec_formulario');
    for (const button of document.querySelectorAll('.btn_llamamos')) {
      button.addEventListener('click', () => {
        const offset = matchMedia('(max-width: 1024px)').matches ? 0 : 115;
        const top = section.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
      });
    }
    const messages = {
      nombre: '*Nombre obligatorio',
      telefono: '*Este campo es obligatorio',
      email: '*Introduzca un E-mail válido',
      agree: '*Debes aceptar este campo'
    };
    const fields = Object.keys(messages).map(id => form.elements.namedItem(id));
    form.elements.telefono.pattern = '[0-9]+';
    form.elements.telefono.inputMode = 'tel';
    function validate(field) {
      const badName = field.name === 'nombre' && (!field.value.trim() || field.value === field.placeholder);
      const invalid = badName || !field.validity.valid;
      const key = field.id + '-error';
      let error = document.getElementById(key);
      if (invalid && !error) {
        error = document.createElement('span');
        error.id = key;
        error.className = 'error';
        error.setAttribute('role', 'alert');
        error.textContent = messages[field.name];
        if (field.type === 'checkbox') field.closest('label').append(error);
        else field.after(error);
        field.setAttribute('aria-describedby', key);
      } else if (!invalid && error) {
        error.remove();
        field.removeAttribute('aria-describedby');
      }
      field.setAttribute('aria-invalid', String(invalid));
      field.classList.toggle('error', invalid);
      return !invalid;
    }
    for (const field of fields) {
      field.required = true;
      field.addEventListener('input', () => {
        if (field.hasAttribute('aria-invalid')) validate(field);
      });
    }
    form.addEventListener('submit', event => {
      const invalid = fields.filter(field => !validate(field));
      if (invalid.length) {
        event.preventDefault();
        invalid[0].focus();
      }
    });
    form.noValidate = true;
  }
};
