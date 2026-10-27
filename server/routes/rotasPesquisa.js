const express = require('express');
const router = express.Router();
const PesquisaController = require('../controllers/pesquisaController');
const { rateLimiterPesquisa } = require('../middlewares/rateLimiter');

router.get('/pesquisa', rateLimiterPesquisa, PesquisaController.buscar);

module.exports = router;
