(() => {
  const form = document.getElementById('loginForm');
  const errorDiv = document.getElementById('error');
  const btnSubmit = document.getElementById('btnSubmit');
  const config = window.APP_CONFIG || {};

  function mostrarErro(mensagem) {
    errorDiv.textContent = mensagem;
    errorDiv.style.display = 'block';
  }

  function concluirLogin(data) {
    localStorage.setItem('focus_stt_token', data.token);
    localStorage.setItem('focus_stt_user', JSON.stringify(data.user));
    window.location.href = '/admin/dashboard';
  }

  function restaurarFormulario() {
    btnSubmit.disabled = false;
    btnSubmit.textContent = 'Entrar';
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorDiv.style.display = 'none';
    btnSubmit.disabled = true;
    btnSubmit.textContent = 'Entrando...';

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    try {
      const data = await API.post('/auth/login', { email, password });
      concluirLogin(data);
    } catch (err) {
      mostrarErro(err.mensagem || 'Credenciais inválidas.');
      btnSubmit.disabled = false;
      btnSubmit.textContent = 'Entrar';
    }
  });
})();
