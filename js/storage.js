window.ArmazenamentoTCG = (function () {
  const CHAVE_AJUSTES = "agathas_tcg_ajustes_v1";
  const CHAVE_CARTAS_CRIADAS = "agathas_tcg_criadas_v1";
  const NOME_BANCO = "AgathasTCGBanco";
  const NOME_TABELA_FOTOS = "fotos";
  const VERSAO_BANCO = 1;

  function lerJsonSeguro(chave, padrao) {
    try {
      const bruto = localStorage.getItem(chave);
      if (!bruto) {
        return padrao;
      }
      return JSON.parse(bruto);
    } catch (erro) {
      return padrao;
    }
  }

  function salvarJsonSeguro(chave, valor) {
    try {
      localStorage.setItem(chave, JSON.stringify(valor));
      return true;
    } catch (erro) {
      return false;
    }
  }

  function abrirBancoFotos() {
    return new Promise(function (resolver, rejeitar) {
      if (!("indexedDB" in window)) {
        rejeitar(new Error("IndexedDB não suportado neste navegador."));
        return;
      }
      const pedido = indexedDB.open(NOME_BANCO, VERSAO_BANCO);
      pedido.onupgradeneeded = function (evento) {
        const banco = evento.target.result;
        if (!banco.objectStoreNames.contains(NOME_TABELA_FOTOS)) {
          banco.createObjectStore(NOME_TABELA_FOTOS);
        }
      };
      pedido.onsuccess = function (evento) {
        resolver(evento.target.result);
      };
      pedido.onerror = function () {
        rejeitar(pedido.error);
      };
    });
  }

  function carregarAjustes() {
    return lerJsonSeguro(CHAVE_AJUSTES, {});
  }

  function obterAjusteCarta(idCarta) {
    const todos = carregarAjustes();
    return todos[idCarta] || null;
  }

  function salvarAjusteCarta(idCarta, ajuste) {
    const todos = carregarAjustes();
    todos[idCarta] = {
      focoX: Number(ajuste.focoX),
      focoY: Number(ajuste.focoY),
      zoom: Number(ajuste.zoom),
      gradiente: ajuste.gradiente
    };
    return salvarJsonSeguro(CHAVE_AJUSTES, todos);
  }

  function removerAjusteCarta(idCarta) {
    const todos = carregarAjustes();
    delete todos[idCarta];
    return salvarJsonSeguro(CHAVE_AJUSTES, todos);
  }

  function carregarCartasCriadas() {
    const lista = lerJsonSeguro(CHAVE_CARTAS_CRIADAS, []);
    return Array.isArray(lista) ? lista : [];
  }

  function salvarListaCartasCriadas(lista) {
    return salvarJsonSeguro(CHAVE_CARTAS_CRIADAS, lista);
  }

  function salvarImagemBlob(idCarta, blob) {
    return abrirBancoFotos().then(function (banco) {
      return new Promise(function (resolver, rejeitar) {
        const transacao = banco.transaction(NOME_TABELA_FOTOS, "readwrite");
        transacao.objectStore(NOME_TABELA_FOTOS).put(blob, idCarta);
        transacao.oncomplete = function () {
          banco.close();
          resolver(true);
        };
        transacao.onerror = function () {
          banco.close();
          rejeitar(transacao.error);
        };
      });
    });
  }

  function obterImagemBlob(idCarta) {
    return abrirBancoFotos().then(function (banco) {
      return new Promise(function (resolver, rejeitar) {
        const transacao = banco.transaction(NOME_TABELA_FOTOS, "readonly");
        const pedido = transacao.objectStore(NOME_TABELA_FOTOS).get(idCarta);
        pedido.onsuccess = function () {
          banco.close();
          resolver(pedido.result || null);
        };
        pedido.onerror = function () {
          banco.close();
          rejeitar(pedido.error);
        };
      });
    });
  }

  function excluirImagemBlob(idCarta) {
    return abrirBancoFotos().then(function (banco) {
      return new Promise(function (resolver, rejeitar) {
        const transacao = banco.transaction(NOME_TABELA_FOTOS, "readwrite");
        transacao.objectStore(NOME_TABELA_FOTOS).delete(idCarta);
        transacao.oncomplete = function () {
          banco.close();
          resolver(true);
        };
        transacao.onerror = function () {
          banco.close();
          rejeitar(transacao.error);
        };
      });
    });
  }

  return {
    carregarAjustes: carregarAjustes,
    obterAjusteCarta: obterAjusteCarta,
    salvarAjusteCarta: salvarAjusteCarta,
    removerAjusteCarta: removerAjusteCarta,
    carregarCartasCriadas: carregarCartasCriadas,
    salvarListaCartasCriadas: salvarListaCartasCriadas,
    salvarImagemBlob: salvarImagemBlob,
    obterImagemBlob: obterImagemBlob,
    excluirImagemBlob: excluirImagemBlob
  };
})();
