// Gerenciamento de tema claro/escuro
(function() {
  const STORAGE_KEY = 'focus-stt-theme';
  const THEME_ATTR = 'data-theme';
  
  function getSistemaPreferido() {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
      return 'light';
    }
    return 'dark';
  }
  
  function getTemaSalvo() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      return null;
    }
  }
  
  function salvarTema(tema) {
    try {
      localStorage.setItem(STORAGE_KEY, tema);
    } catch (e) {
    }
  }
  
  function aplicarTema(tema) {
    document.documentElement.setAttribute(THEME_ATTR, tema);
  }
  
  function atualizarBotaoTema(tema) {
    const btnTema = document.getElementById('btnTema');
    if (!btnTema) return;
    
    if (tema === 'light') {
      btnTema.innerHTML = '🌙';
      btnTema.setAttribute('aria-label', 'Alternar para modo escuro');
      btnTema.title = 'Modo escuro';
    } else {
      btnTema.innerHTML = '☀️';
      btnTema.setAttribute('aria-label', 'Alternar para modo claro');
      btnTema.title = 'Modo claro';
    }
  }
  
  function alternarTema() {
    const temaAtual = document.documentElement.getAttribute(THEME_ATTR) || getSistemaPreferido();
    const novoTema = temaAtual === 'dark' ? 'light' : 'dark';
    aplicarTema(novoTema);
    salvarTema(novoTema);
    atualizarBotaoTema(novoTema);
  }
  
  function criarBotaoTema() {
    if (document.getElementById('btnTema')) {
      const temaAtual = document.documentElement.getAttribute(THEME_ATTR) || getSistemaPreferido();
      atualizarBotaoTema(temaAtual);
      return;
    }
    
    const btnTema = document.createElement('button');
    btnTema.id = 'btnTema';
    btnTema.type = 'button';
    btnTema.className = 'btn-tema';
    btnTema.setAttribute('aria-label', 'Alternar tema');
    btnTema.innerHTML = '🌙';
    btnTema.addEventListener('click', alternarTema);
    
    // Tentar colocar no header
    const header = document.querySelector('.form-header, .admin-header');
    if (header) {
      if (header.classList.contains('form-header')) {
        header.style.position = 'relative';
        btnTema.style.position = 'absolute';
        btnTema.style.top = '0';
        btnTema.style.right = '0';
        header.appendChild(btnTema);
      } else if (header.classList.contains('admin-header')) {
        const div = header.querySelector('div');
        if (div) {
          btnTema.style.marginLeft = '10px';
          div.insertBefore(btnTema, div.firstChild);
        } else {
          header.appendChild(btnTema);
        }
      }
    } else {
      // Fallback - botão fixo
      btnTema.style.cssText = 'position:fixed;top:20px;right:20px;z-index:10000;width:40px;height:40px;border-radius:50%;border:1px solid var(--cor-borda);background:var(--cor-superficie);color:var(--texto);font-size:18px;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px var(--sombra);';
      document.body.appendChild(btnTema);
    }
    
    const temaAtual = document.documentElement.getAttribute(THEME_ATTR) || getSistemaPreferido();
    atualizarBotaoTema(temaAtual);
  }
  
  // Aplicar tema imediatamente
  const temaSalvo = getTemaSalvo();
  const tema = temaSalvo || getSistemaPreferido();
  aplicarTema(tema);
  
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', criarBotaoTema);
  } else {
    criarBotaoTema();
  }
  
  window.alternarTema = alternarTema;
})();
