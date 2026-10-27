window.APP_CONFIG = Object.assign({
  API_BASE_URL: '/api',
  API_TIMEOUT_MS: 15000,
  CSRF_HEADER_NAME: 'X-CSRF-Token',
}, window.APP_CONFIG || {});
