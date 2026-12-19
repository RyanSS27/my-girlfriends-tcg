(function () {
  const estado = {
    abaAtiva: "album",
    filtroRaridade: "todas",
    filtroCategoria: "todas",
    autoBrilho: false,
    urlsCriadas: {}
  };

  let temporizadorAviso = null;

  function mostrarAviso(mensagem) {
    const aviso = document.getElementById("aviso-flutuante");
    aviso.textContent = mensagem;
    aviso.classList.add("visivel");
    clearTimeout(temporizadorAviso);
    temporizadorAviso = setTimeout(function () {
      aviso.classList.remove("visivel");
    }, 3200);
  }

  function svgMolduraOrnamental(raridade) {
    if (raridade === "ultra-rara") {
      return (
        '<svg class="moldura-ornamental" viewBox="0 0 250 350" preserveAspectRatio="none" aria-hidden="true">' +
        '<rect x="7" y="7" width="236" height="336" rx="14" fill="none" stroke="rgba(233,213,255,0.58)" stroke-width="1.2"/>' +
        '<path d="M12 34 L12 18 Q12 12 18 12 L34 12 M216 12 L232 12 Q238 12 238 18 L238 34 M12 316 L12 332 Q12 338 18 338 L34 338 M216 338 L232 338 Q238 338 238 332 L238 316" fill="none" stroke="#f3e8ff" stroke-width="2" stroke-linecap="round"/>' +
        '<polygon points="125,3 130,8 125,13 120,8" fill="#f3e8ff"/>' +
        '<polygon points="125,337 130,342 125,347 120,342" fill="#f3e8ff"/>' +
        "</svg>"
      );
    }
    if (raridade === "lendaria") {
      return (
        '<svg class="moldura-ornamental" viewBox="0 0 250 350" preserveAspectRatio="none" aria-hidden="true">' +
        '<rect x="6" y="6" width="238" height="338" rx="14" fill="none" stroke="rgba(254,240,138,0.82)" stroke-width="1.5"/>' +
        '<rect x="10" y="10" width="230" height="330" rx="11" fill="none" stroke="rgba(250,204,21,0.45)" stroke-width="0.9"/>' +
        '<path d="M14 40 L14 19 Q14 14 19 14 L40 14 M210 14 L231 14 Q236 14 236 19 L236 40 M14 310 L14 331 Q14 336 19 336 L40 336 M210 336 L231 336 Q236 336 236 331 L236 310" fill="none" stroke="#fef08a" stroke-width="2.2" stroke-linecap="round"/>' +
        '<polygon points="125,2 132,9 125,16 118,9" fill="#fef08a"/>' +
        '<polygon points="125,334 132,341 125,348 118,341" fill="#fef08a"/>' +
        "</svg>"
      );
    }
    return (
      '<svg class="moldura-ornamental" viewBox="0 0 250 350" preserveAspectRatio="none" aria-hidden="true">' +
      '<rect x="7" y="7" width="236" height="336" rx="14" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="1"/>' +
      "</svg>"
    );
  }

  function configurarImagemComReserva(elementoImg, carta, urlInicial) {
    elementoImg.addEventListener("error", function () {
      if (elementoImg.dataset.usandoReserva === "1") {
        return;
      }
      elementoImg.dataset.usandoReserva = "1";
      elementoImg.src = window.ExportadorPng.gerarArteTemporaria(carta);
    });
    if (urlInicial) {
      elementoImg.src = urlInicial;
    } else {
      elementoImg.dataset.usandoReserva = "1";
      elementoImg.src = window.ExportadorPng.gerarArteTemporaria(carta);
    }
  }

  function montarElementoCarta(carta, opcoes) {
    const cfgOpcoes = opcoes || {};
    const infoRaridade = window.TCG_RARIDADES[carta.raridade] || window.TCG_RARIDADES.comum;
    const infoCategoria = window.TCG_CATEGORIAS[carta.categoria] || { rotulo: carta.categoria };
    const urlFinal = cfgOpcoes.urlSobrescrita !== undefined ? cfgOpcoes.urlSobrescrita : carta.imagem;

    const item = document.createElement("article");
    item.className = "item-carta";

    const elementoCarta = document.createElement("div");
    elementoCarta.className = "carta";
    elementoCarta.dataset.id = carta.id;
    elementoCarta.dataset.raridade = carta.raridade;
    elementoCarta.dataset.gradiente = carta.gradiente || "equilibrado";
    elementoCarta.style.setProperty("--foco-x", (carta.focoX !== undefined ? carta.focoX : 50) + "%");
    elementoCarta.style.setProperty("--foco-y", (carta.focoY !== undefined ? carta.focoY : 25) + "%");
    elementoCarta.style.setProperty("--zoom", String(carta.zoom !== undefined ? carta.zoom : 1));

    if (carta.criada && !cfgOpcoes.semAcoes) {
      const selo = document.createElement("span");
      selo.className = "selo-criada";
      selo.textContent = "Criada por você";
      elementoCarta.appendChild(selo);
    }

    const palco = document.createElement("div");
    palco.className = "carta-palco";

    if (carta.raridade === "bloqueada") {
      palco.innerHTML =
        '<div class="face-carta frente-carta">' +
        '<div class="camada-foil"></div>' +
        '<div class="camada-reflexo"></div>' +
        '<div class="miolo-bloqueada">' +
        '<span class="topo-bloqueada">Pacote futuro</span>' +
        '<div class="emblema-interrogacao">?</div>' +
        '<div class="texto-bloqueada">' +
        "<h3>" + carta.nome + "</h3>" +
        "<p>" + carta.descricao + "</p>" +
        "</div>" +
        '<div class="rodape-carta" style="width:100%">' +
        '<span class="data-carta">' + carta.data + "</span>" +
        '<div class="bloco-numero-selo">' +
        '<span class="numero-carta">' + carta.numero + "</span>" +
        '<div class="selo-a"><span>A</span></div>' +
        "</div></div></div></div>";
      elementoCarta.appendChild(palco);
      window.InteracoesCartas.vincularCarta(elementoCarta);
      item.appendChild(elementoCarta);
      return item;
    }

    const textoTipo =
      carta.tipo === "efeito-buff"
        ? "Efeito • Buff"
        : carta.tipo === "efeito-debuff"
          ? "Efeito • Debuff"
          : "Batalha";

    const htmlStatus =
      carta.tipo === "batalha"
        ? '<span class="status-batalha">ATK ' + carta.ataque + "  DEF " + carta.defesa + "</span>"
        : '<span class="status-efeito">' + (carta.etiquetaEfeito || "Efeito especial") + "</span>";

    const estrelas = "★".repeat(Math.max(0, Number(carta.estrelas) || 0));

    palco.innerHTML =
      '<div class="face-carta frente-carta">' +
      '<img class="foto-fundo-frente" alt="' + carta.nome + '">' +
      '<div class="camada-gradiente-fullart"></div>' +
      '<div class="camada-textura"></div>' +
      '<div class="camada-foil"></div>' +
      svgMolduraOrnamental(carta.raridade) +
      '<div class="conteudo-frente">' +
      '<div class="topo-frente">' +
      '<div class="barra-titulo">' +
      '<span class="nome-carta">' + carta.nome + "</span>" +
      '<span class="estrelas-carta">' + estrelas + "</span>" +
      "</div>" +
      '<div class="linha-etiquetas">' +
      '<span class="etiqueta-categoria">' + infoCategoria.rotulo + "</span>" +
      '<span class="etiqueta-tipo">' + textoTipo + "</span>" +
      "</div>" +
      "</div>" +
      '<div class="base-frente">' +
      '<div class="painel-inferior">' +
      '<p class="descricao-carta">' + carta.descricao + "</p>" +
      '<div class="linha-status">' +
      htmlStatus +
      '<span class="selo-raridade">' + infoRaridade.selo + "</span>" +
      "</div>" +
      "</div>" +
      '<div class="rodape-carta">' +
      '<span class="data-carta">' + carta.data + "</span>" +
      '<div class="bloco-numero-selo">' +
      '<span class="numero-carta">' + carta.numero + "</span>" +
      '<div class="selo-a"><span>A</span></div>' +
      "</div></div></div></div>" +
      '<div class="camada-reflexo"></div>' +
      "</div>" +
      '<div class="face-carta verso-carta">' +
      '<img class="verso-fundo-desfocado" alt="">' +
      '<img class="verso-foto-inteira" alt="Foto completa de ' + carta.nome + '">' +
      '<div class="rodape-verso">' +
      "<strong>" + carta.nome + "</strong>" +
      "<span>" + carta.data + "</span>" +
      "</div></div>";

    const imgFrente = palco.querySelector(".foto-fundo-frente");
    const imgFundoVerso = palco.querySelector(".verso-fundo-desfocado");
    const imgInteiraVerso = palco.querySelector(".verso-foto-inteira");

    configurarImagemComReserva(imgFrente, carta, urlFinal);
    configurarImagemComReserva(imgFundoVerso, carta, urlFinal);
    configurarImagemComReserva(imgInteiraVerso, carta, urlFinal);

    elementoCarta.appendChild(palco);
    window.InteracoesCartas.vincularCarta(elementoCarta);
    item.appendChild(elementoCarta);

    if (!cfgOpcoes.semAcoes) {
      const barraAcoes = document.createElement("div");
      barraAcoes.className = "acoes-carta";

      if (!carta.criada) {
        const botaoAjustar = document.createElement("button");
        botaoAjustar.type = "button";
        botaoAjustar.textContent = "Ajustar / Baixar";
        botaoAjustar.addEventListener("click", function () {
          const ajusteAtual = window.ArmazenamentoTCG.obterAjusteCarta(carta.id);
          window.ModalAjuste.abrir(carta, ajusteAtual, carta.imagem, montarElementoCarta);
        });
        barraAcoes.appendChild(botaoAjustar);
      } else {
        const botaoEditar = document.createElement("button");
        botaoEditar.type = "button";
        botaoEditar.textContent = "Editar";
        botaoEditar.addEventListener("click", function () {
          alternarAba("estudio");
          window.EstudioCriacao.carregarParaEdicao(carta, estado.urlsCriadas[carta.id] || "");
          window.scrollTo({ top: 0, behavior: "smooth" });
        });

        const botaoBaixar = document.createElement("button");
        botaoBaixar.type = "button";
        botaoBaixar.textContent = "PNG";
        botaoBaixar.addEventListener("click", function () {
          window.ExportadorPng.baixarCartaPng(carta, estado.urlsCriadas[carta.id] || "").then(function (res) {
            mostrarAviso(res.sucesso ? "Carta baixada em PNG!" : res.mensagem);
          });
        });

        const botaoExcluir = document.createElement("button");
        botaoExcluir.type = "button";
        botaoExcluir.className = "acao-excluir";
        botaoExcluir.textContent = "Excluir";
        botaoExcluir.addEventListener("click", function () {
          excluirCartaCriada(carta.id);
        });

        barraAcoes.appendChild(botaoEditar);
        barraAcoes.appendChild(botaoBaixar);
        barraAcoes.appendChild(botaoExcluir);
      }

      item.appendChild(barraAcoes);
    }

    return item;
  }

  function carregarUrlsFotosCriadas(cartasCriadas) {
    const promessas = cartasCriadas.map(function (carta) {
      if (estado.urlsCriadas[carta.id]) {
        return Promise.resolve();
      }
      return window.ArmazenamentoTCG.obterImagemBlob(carta.id)
        .then(function (blob) {
          if (blob) {
            estado.urlsCriadas[carta.id] = URL.createObjectURL(blob);
          }
        })
        .catch(function () {});
    });
    return Promise.all(promessas);
  }

  function excluirCartaCriada(idCarta) {
    const lista = window.ArmazenamentoTCG.carregarCartasCriadas().filter(function (c) {
      return c.id !== idCarta;
    });
    window.ArmazenamentoTCG.salvarListaCartasCriadas(lista);

    if (estado.urlsCriadas[idCarta]) {
      URL.revokeObjectURL(estado.urlsCriadas[idCarta]);
      delete estado.urlsCriadas[idCarta];
    }

    window.ArmazenamentoTCG.excluirImagemBlob(idCarta).catch(function () {}).finally(function () {
      mostrarAviso("Carta removida.");
      atualizarTudo();
    });
  }

  function preencherFiltroCategorias() {
    const seletor = document.getElementById("filtro-categoria");
    const chaves = Object.keys(window.TCG_CATEGORIAS);
    for (let i = 0; i < chaves.length; i++) {
      const chave = chaves[i];
      const opcao = document.createElement("option");
      opcao.value = chave;
      opcao.textContent = window.TCG_CATEGORIAS[chave].rotulo;
      seletor.appendChild(opcao);
    }
  }

  function renderizarAlbum(cartasCriadas) {
    const grade = document.getElementById("grade-cartas");
    const contador = document.getElementById("contador-cartas");
    const ajustes = window.ArmazenamentoTCG.carregarAjustes();

    const cartasFixas = window.TCG_CARTAS_FIXAS.map(function (carta) {
      const ajuste = ajustes[carta.id];
      return ajuste ? Object.assign({}, carta, ajuste) : carta;
    });

    const todas = cartasCriadas.concat(cartasFixas);

    const filtradas = todas.filter(function (carta) {
      if (estado.filtroRaridade === "criadas" && !carta.criada) {
        return false;
      }
      if (
        estado.filtroRaridade !== "todas" &&
        estado.filtroRaridade !== "criadas" &&
        carta.raridade !== estado.filtroRaridade
      ) {
        return false;
      }
      if (estado.filtroCategoria !== "todas" && carta.categoria !== estado.filtroCategoria) {
        return false;
      }
      return true;
    });

    grade.innerHTML = "";
    contador.textContent = filtradas.length + (filtradas.length === 1 ? " carta" : " cartas");

    if (filtradas.length === 0) {
      grade.innerHTML = '<div class="estado-vazio">Nenhuma carta encontrada para esses filtros.</div>';
      return;
    }

    for (let i = 0; i < filtradas.length; i++) {
      const carta = filtradas[i];
      const urlExtra = carta.criada ? estado.urlsCriadas[carta.id] || "" : undefined;
      grade.appendChild(montarElementoCarta(carta, { urlSobrescrita: urlExtra }));
    }
  }

  function renderizarListaCriadasNoEstudio(cartasCriadas) {
    const conteiner = document.getElementById("lista-criadas");
    conteiner.innerHTML = "";

    if (cartasCriadas.length === 0) {
      conteiner.innerHTML = '<div class="estado-vazio">Você ainda não salvou nenhuma carta personalizada.</div>';
      return;
    }

    for (let i = 0; i < cartasCriadas.length; i++) {
      const carta = cartasCriadas[i];
      conteiner.appendChild(
        montarElementoCarta(carta, { urlSobrescrita: estado.urlsCriadas[carta.id] || "" })
      );
    }
  }

  function atualizarTudo() {
    const cartasCriadas = window.ArmazenamentoTCG.carregarCartasCriadas();
    carregarUrlsFotosCriadas(cartasCriadas).then(function () {
      renderizarAlbum(cartasCriadas);
      renderizarListaCriadasNoEstudio(cartasCriadas);
    });
  }

  function alternarAba(nomeAba) {
    estado.abaAtiva = nomeAba;
    const botoes = document.querySelectorAll(".botao-aba");
    for (let i = 0; i < botoes.length; i++) {
      botoes[i].classList.toggle("ativa", botoes[i].dataset.aba === nomeAba);
    }
    document.getElementById("secao-album").classList.toggle("ativa", nomeAba === "album");
    document.getElementById("secao-estudio").classList.toggle("ativa", nomeAba === "estudio");
  }

  function iniciar() {
    preencherFiltroCategorias();

    const botoesAba = document.querySelectorAll(".botao-aba");
    for (let i = 0; i < botoesAba.length; i++) {
      botoesAba[i].addEventListener("click", function () {
        alternarAba(this.dataset.aba);
      });
    }

    const botaoBrilho = document.getElementById("botao-auto-brilho");
    botaoBrilho.addEventListener("click", function () {
      estado.autoBrilho = !estado.autoBrilho;
      window.InteracoesCartas.alternarAutoBrilho(estado.autoBrilho);
      botaoBrilho.classList.toggle("ativo", estado.autoBrilho);
      botaoBrilho.setAttribute("aria-pressed", String(estado.autoBrilho));
      botaoBrilho.textContent = estado.autoBrilho ? "Auto-Brilho: Ligado" : "Auto-Brilho: Desligado";
    });

    document.getElementById("filtro-raridade").addEventListener("change", function () {
      estado.filtroRaridade = this.value;
      atualizarTudo();
    });

    document.getElementById("filtro-categoria").addEventListener("change", function () {
      estado.filtroCategoria = this.value;
      atualizarTudo();
    });

    window.ModalAjuste.inicializar({
      aoSalvar: function () {
        atualizarTudo();
      },
      aoNotificar: mostrarAviso
    });

    window.EstudioCriacao.inicializar({
      montarCarta: montarElementoCarta,
      aoAtualizarLista: atualizarTudo,
      aoNotificar: mostrarAviso
    });

    atualizarTudo();
  }

  document.addEventListener("DOMContentLoaded", iniciar);
})();
