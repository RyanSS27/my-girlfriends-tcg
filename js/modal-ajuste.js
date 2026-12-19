window.ModalAjuste = (function () {
  let cartaBaseAtual = null;
  let urlImagemAtual = "";
  let aoSalvarCallback = null;
  let aoNotificarCallback = null;

  const elementos = {};

  function obterElementos() {
    elementos.modal = document.getElementById("modal-ajuste");
    elementos.areaCarta = document.getElementById("area-carta-modal");
    elementos.fechar = document.getElementById("botao-fechar-modal");
    elementos.focoX = document.getElementById("controle-foco-x");
    elementos.focoY = document.getElementById("controle-foco-y");
    elementos.zoom = document.getElementById("controle-zoom");
    elementos.gradiente = document.getElementById("seletor-gradiente");
    elementos.valorFocoX = document.getElementById("valor-foco-x");
    elementos.valorFocoY = document.getElementById("valor-foco-y");
    elementos.valorZoom = document.getElementById("valor-zoom");
    elementos.baixar = document.getElementById("botao-baixar-modal");
    elementos.copiar = document.getElementById("botao-copiar-config");
    elementos.restaurar = document.getElementById("botao-restaurar-padrao");
  }

  function lerValoresControles() {
    return {
      focoX: Number(elementos.focoX.value),
      focoY: Number(elementos.focoY.value),
      zoom: Number(elementos.zoom.value),
      gradiente: elementos.gradiente.value
    };
  }

  function atualizarRotulos(valores) {
    elementos.valorFocoX.textContent = valores.focoX + "%";
    elementos.valorFocoY.textContent = valores.focoY + "%";
    elementos.valorZoom.textContent = Number(valores.zoom).toFixed(2) + "x";
  }

  function aplicarNaPreviaESalvar() {
    if (!cartaBaseAtual) {
      return;
    }
    const valores = lerValoresControles();
    atualizarRotulos(valores);

    const cartaDom = elementos.areaCarta.querySelector(".carta");
    if (cartaDom) {
      cartaDom.style.setProperty("--foco-x", valores.focoX + "%");
      cartaDom.style.setProperty("--foco-y", valores.focoY + "%");
      cartaDom.style.setProperty("--zoom", String(valores.zoom));
      cartaDom.setAttribute("data-gradiente", valores.gradiente);
    }

    window.ArmazenamentoTCG.salvarAjusteCarta(cartaBaseAtual.id, valores);
    if (typeof aoSalvarCallback === "function") {
      aoSalvarCallback(cartaBaseAtual.id, valores);
    }
  }

  function copiarTextoSeguro(texto) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(texto).then(function () {
        return true;
      }).catch(function () {
        return copiarFallback(texto);
      });
    }
    return Promise.resolve(copiarFallback(texto));
  }

  function copiarFallback(texto) {
    const area = document.createElement("textarea");
    area.value = texto;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (erro) {
      ok = false;
    }
    document.body.removeChild(area);
    return ok;
  }

  function inicializar(callbacks) {
    obterElementos();
    aoSalvarCallback = callbacks.aoSalvar;
    aoNotificarCallback = callbacks.aoNotificar;

    elementos.fechar.addEventListener("click", fechar);
    elementos.modal.addEventListener("click", function (evento) {
      if (evento.target.dataset.fecharModal === "true") {
        fechar();
      }
    });

    document.addEventListener("keydown", function (evento) {
      if (evento.key === "Escape" && !elementos.modal.hidden) {
        fechar();
      }
    });

    elementos.focoX.addEventListener("input", aplicarNaPreviaESalvar);
    elementos.focoY.addEventListener("input", aplicarNaPreviaESalvar);
    elementos.zoom.addEventListener("input", aplicarNaPreviaESalvar);
    elementos.gradiente.addEventListener("change", aplicarNaPreviaESalvar);

    elementos.restaurar.addEventListener("click", function () {
      if (!cartaBaseAtual) {
        return;
      }
      window.ArmazenamentoTCG.removerAjusteCarta(cartaBaseAtual.id);
      elementos.focoX.value = cartaBaseAtual.focoX;
      elementos.focoY.value = cartaBaseAtual.focoY;
      elementos.zoom.value = cartaBaseAtual.zoom;
      elementos.gradiente.value = cartaBaseAtual.gradiente;
      atualizarRotulos({
        focoX: cartaBaseAtual.focoX,
        focoY: cartaBaseAtual.focoY,
        zoom: cartaBaseAtual.zoom
      });
      const cartaDom = elementos.areaCarta.querySelector(".carta");
      if (cartaDom) {
        cartaDom.style.setProperty("--foco-x", cartaBaseAtual.focoX + "%");
        cartaDom.style.setProperty("--foco-y", cartaBaseAtual.focoY + "%");
        cartaDom.style.setProperty("--zoom", String(cartaBaseAtual.zoom));
        cartaDom.setAttribute("data-gradiente", cartaBaseAtual.gradiente);
      }
      if (typeof aoSalvarCallback === "function") {
        aoSalvarCallback(cartaBaseAtual.id, null);
      }
      if (typeof aoNotificarCallback === "function") {
        aoNotificarCallback("Ajustes restaurados ao padrão.");
      }
    });

    elementos.copiar.addEventListener("click", function () {
      if (!cartaBaseAtual) {
        return;
      }
      const valores = lerValoresControles();
      const trecho = JSON.stringify(
        {
          id: cartaBaseAtual.id,
          focoX: valores.focoX,
          focoY: valores.focoY,
          zoom: valores.zoom,
          gradiente: valores.gradiente
        },
        null,
        2
      );
      copiarTextoSeguro(trecho).then(function (ok) {
        if (typeof aoNotificarCallback === "function") {
          aoNotificarCallback(ok ? "Configuração JSON copiada!" : "Não foi possível copiar automaticamente.");
        }
      });
    });

    elementos.baixar.addEventListener("click", function () {
      if (!cartaBaseAtual) {
        return;
      }
      const valores = lerValoresControles();
      const cartaCompleta = Object.assign({}, cartaBaseAtual, valores);
      window.ExportadorPng.baixarCartaPng(cartaCompleta, urlImagemAtual).then(function (resultado) {
        if (typeof aoNotificarCallback === "function") {
          aoNotificarCallback(resultado.sucesso ? "Carta baixada em PNG!" : resultado.mensagem);
        }
      });
    });
  }

  function abrir(cartaBase, ajusteAtual, urlImagem, montarElementoCarta) {
    cartaBaseAtual = cartaBase;
    urlImagemAtual = urlImagem || cartaBase.imagem;

    const focoX = ajusteAtual ? ajusteAtual.focoX : cartaBase.focoX;
    const focoY = ajusteAtual ? ajusteAtual.focoY : cartaBase.focoY;
    const zoom = ajusteAtual ? ajusteAtual.zoom : cartaBase.zoom;
    const gradiente = ajusteAtual ? ajusteAtual.gradiente : cartaBase.gradiente;

    elementos.focoX.value = focoX;
    elementos.focoY.value = focoY;
    elementos.zoom.value = zoom;
    elementos.gradiente.value = gradiente;
    atualizarRotulos({ focoX: focoX, focoY: focoY, zoom: zoom });

    const cartaMesclada = Object.assign({}, cartaBase, {
      focoX: focoX,
      focoY: focoY,
      zoom: zoom,
      gradiente: gradiente
    });

    elementos.areaCarta.innerHTML = "";
    const elementoItem = montarElementoCarta(cartaMesclada, {
      semAcoes: true,
      urlSobrescrita: urlImagemAtual
    });
    elementos.areaCarta.appendChild(elementoItem);

    elementos.modal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function fechar() {
    elementos.modal.hidden = true;
    document.body.style.overflow = "";
    cartaBaseAtual = null;
  }

  return {
    inicializar: inicializar,
    abrir: abrir,
    fechar: fechar
  };
})();
