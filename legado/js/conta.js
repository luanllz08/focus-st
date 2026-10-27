(function (global) {
    'use strict';
    var CHAVE_ATIVA = 'focusstt_conta_ativa';

    function contaAtiva() {
        try { return localStorage.getItem(CHAVE_ATIVA) || ''; }
        catch (e) { return ''; }
    }

    function chaveConta(chave) {
        var conta = contaAtiva();
        return conta ? conta + '::' + chave : chave;
    }

    global.FocusConta = {
        ativa: contaAtiva,
        chave: chaveConta,
        CHAVE_ATIVA: CHAVE_ATIVA
    };
})(window);
