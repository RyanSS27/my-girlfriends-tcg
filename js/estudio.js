window.EstudioCriacao = (function () {
  let arquivoFotoAtual = null;
  let urlPreviaAtual = "";
  let montarCartaFn = null;
  let aoAtualizarListaFn = null;
  let aoNotificarFn = null;

  const campos = {};

  function capturarCampos() {
    campos.formulario = document.getElementById("formulario-carta");
    campos.tituloFormulario = document.getElementById("titulo-formulario");
    campos.idEdicao = document.getElementById("campo-id-edicao");
    campos.foto = document.getElementById("campo-foto");
    campos.nome = document.getElementById("campo-nome");
    campos.data = document.getElementById("campo-data");
    campos.raridade = document.getElementById("campo-raridade");
    campos.categoria = document.getElementById("campo-categoria");
    campos.tipo = document.getElementById("campo-tipo");
    campos.estrelas = document.getElementById("campo-estrelas");
    campos.ataque = document.getElementById("campo-ataque");
    campos.defesa = document.getElementById("campo-defesa");
    campos.etiquetaEfeito = document.getElementById("campo-etiqueta-efeito");
    campos.descricao = document.getElementById("campo-descricao");
    campos.focoX = document.getElementById("estudio-foco-x");
    campos.focoY = document.getElementById("estudio-foco-y");
    campos.zoom = document.getElementById("estudio-zoom");
    campos.gradiente = document.getElementById("estudio-gradiente");
    campos.valorFocoX = document.getElementById("valor-estudio-foco-x");
    campos.valorFocoY = document.getElementById("valor-estudio-foco-y");
    campos.valorZoom = document.getElementById("valor-estudio-zoom");
    campos.blocoBatalha = document.getElementById("bloco-atributos-batalha");
    campos.blocoEfeito = document.getElementById("bloco-etiqueta-efeito");
    campos.areaPrevia = document.getElementById("area-previa-estudio");
    campos.botaoBaixar = document.getElementById("botao-baixar-previa");
    campos.botaoLimpar = document.getElementById("botao-limpar-estudio");
    campos.botaoSalvar = document.getElementById("botao-salvar-carta");
  }

  function preencherSelectCategorias() {
    campos.categoria.innerHTML = "";
    const chaves = Object.keys(window.TCG_CATEGORIAS);
    for (let i = 0; i < chaves.length; i++) {
      const chave = chaves[i];
      if (chave === "proxima-expansao") {
        continue;
      }
      const opcao = document.createElement("option");
      opcao.value = chave;
      opcao.textContent = window.TCG_CATEGORIAS[chave].rotulo;
      campos.categoria.appendChild(opcao);
    }
    campos.categoria.value = "exploradora";
  }

  function alternarBlocosTipo() {
    const ehBatalha = campos.tipo.value === "batalha";
    if (ehBatalha) {
      campos.blocoBatalha.classList.remove("oculto");
      campos.blocoEfeito.classList.add("oculto");
    } else {
      campos.blocoBatalha.classList.add("oculto");
      campos.blocoEfeito.classList.remove("oculto");
    }
  }

  function lerObjetoPrevia() {
    const dataAtual = new Date();
    const dia = String(dataAtual.getDate()).padStart(2, "0");
    const mes = String(dataAtual.getMonth() + 1).padStart(2, "0");
    const ano = dataAtual.getFullYear();

    return {
      id: campos.idEdicao.value || "previa-estudio",
      numero: "EXTRA",
      nome: campos.nome.value.trim() || "Agatha — Nova Versão",
      categoria: campos.categoria.value,
      raridade: campos.raridade.value,
      tipo: campos.tipo.value,
      estrelas: Number(campos.estrelas.value) || 3,
      ataque: Number(campos.ataque.value) || 0,
      defesa: Number(campos.defesa.value) || 0,
      etiquetaEfeito: campos.etiquetaEfeito.value.trim() || "EFEITO ESPECIAL",
      descricao:
        campos.descricao.value.trim() ||
        "Suba uma foto da galeria e escreva a descrição que mais combina com esse momento.",
      data: campos.data.value.trim() || dia + "/" + mes + "/" + ano,
      imagem: urlPreviaAtual,
      focoX: Number(campos.focoX.value),
      focoY: Number(campos.focoY.value),
      zoom: Number(campos.zoom.value),
      gradiente: campos.gradiente.value,
      criada: true
    };
  }

  function atualizarPrevia() {
    campos.valorFocoX.textContent = campos.focoX.value + "%";
    campos.valorFocoY.textContent = campos.focoY.value + "%";
    campos.valorZoom.textContent = Number(campos.zoom.value).toFixed(2) + "x";

    const cartaPrevia = lerObjetoPrevia();
    campos.areaPrevia.innerHTML = "";
    const elemento = montarCartaFn(cartaPrevia, {
      semAcoes: true,
      urlSobrescrita: urlPreviaAtual
    });
    campos.areaPrevia.appendChild(elemento);
  }

  function limparFormulario() {
    campos.formulario.reset();
    campos.idEdicao.value = "";
    campos.tituloFormulario.textContent = "Transformar foto em carta";
    campos.botaoSalvar.textContent = "Salvar no Álbum";
    campos.raridade.value = "rara";
    campos.categoria.value = "exploradora";
    campos.tipo.value = "batalha";
    campos.estrelas.value = 3;
    campos.ataque.value = 1800;
    campos.defesa.value = 1600;
    campos.focoX.value = 50;
    campos.focoY.value = 25;
    campos.zoom.value = 1;
    campos.gradiente.value = "equilibrado";
    arquivoFotoAtual = null;
    if (urlPreviaAtual && urlPreviaAtual.indexOf("blob:") === 0) {
      URL.revokeObjectURL(urlPreviaAtual);
    }
    urlPreviaAtual = "";
    alternarBlocosTipo();
    atualizarPrevia();
  }

  function carregarParaEdicao(carta, urlBlob) {
    campos.idEdicao.value = carta.id;
    campos.tituloFormulario.textContent = "Editando carta criada";
    campos.botaoSalvar.textContent = "Salvar alterações";
    campos.nome.value = carta.nome;
    campos.data.value = carta.data;
    campos.raridade.value = carta.raridade;
    campos.categoria.value = carta.categoria;
    campos.tipo.value = carta.tipo;
    campos.estrelas.value = carta.estrelas;
    campos.ataque.value = carta.ataque;
    campos.defesa.value = carta.defesa;
    campos.etiquetaEfeito.value = carta.etiquetaEfeito || "";
    campos.descricao.value = carta.descricao;
    campos.focoX.value = carta.focoX;
    campos.focoY.value = carta.focoY;
    campos.zoom.value = carta.zoom;
    campos.gradiente.value = carta.gradiente;
    arquivoFotoAtual = null;
    urlPreviaAtual = urlBlob || "";
    alternarBlocosTipo();
    atualizarPrevia();
  }

  function inicializar(callbacks) {
    capturarCampos();
    montarCartaFn = callbacks.montarCarta;
    aoAtualizarListaFn = callbacks.aoAtualizarLista;
    aoNotificarFn = callbacks.aoNotificar;

    preencherSelectCategorias();
    alternarBlocosTipo();

    const listaInputs = [
      campos.nome,
      campos.data,
      campos.raridade,
      campos.categoria,
      campos.tipo,
      campos.estrelas,
      campos.ataque,
      campos.defesa,
      campos.etiquetaEfeito,
      campos.descricao,
      campos.focoX,
      campos.focoY,
      campos.zoom,
      campos.gradiente
    ];

    for (let i = 0; i < listaInputs.length; i++) {
      listaInputs[i].addEventListener("input", function () {
        if (this === campos.tipo) {
          alternarBlocosTipo();
        }
        atualizarPrevia();
      });
      listaInputs[i].addEventListener("change", function () {
        if (this === campos.tipo) {
          alternarBlocosTipo();
        }
        atualizarPrevia();
      });
    }

    campos.foto.addEventListener("change", function () {
      const arquivo = campos.foto.files && campos.foto.files[0];
      if (!arquivo) {
        return;
      }
      arquivoFotoAtual = arquivo;
      if (urlPreviaAtual && urlPreviaAtual.indexOf("blob:") === 0) {
        URL.revokeObjectURL(urlPreviaAtual);
      }
      urlPreviaAtual = URL.createObjectURL(arquivo);
      atualizarPrevia();
    });

    campos.botaoBaixar.addEventListener("click", function () {
      const carta = lerObjetoPrevia();
      window.ExportadorPng.baixarCartaPng(carta, urlPreviaAtual).then(function (resultado) {
        aoNotificarFn(resultado.sucesso ? "Carta baixada em PNG!" : resultado.mensagem);
      });
    });

    campos.botaoLimpar.addEventListener("click", limparFormulario);

    campos.formulario.addEventListener("submit", function (evento) {
      evento.preventDefault();
      const idExistente = campos.idEdicao.value;
      const ehEdicao = Boolean(idExistente);
      const idFinal = ehEdicao ? idExistente : "criada-" + Date.now();
      const dadosCarta = lerObjetoPrevia();
      dadosCarta.id = idFinal;
      dadosCarta.imagem = "";
      dadosCarta.criada = true;

      const listaAtual = window.ArmazenamentoTCG.carregarCartasCriadas();
      const indice = listaAtual.findIndex(function (item) {
        return item.id === idFinal;
      });
      if (indice >= 0) {
        listaAtual[indice] = dadosCarta;
      } else {
        listaAtual.unshift(dadosCarta);
      }
      window.ArmazenamentoTCG.salvarListaCartasCriadas(listaAtual);

      const salvarFoto = arquivoFotoAtual
        ? window.ArmazenamentoTCG.salvarImagemBlob(idFinal, arquivoFotoAtual)
        : Promise.resolve(true);

      salvarFoto
        .then(function () {
          aoNotificarFn(ehEdicao ? "Carta atualizada no álbum!" : "Carta criada e salva no álbum!");
          limparFormulario();
          aoAtualizarListaFn();
        })
        .catch(function () {
          aoNotificarFn("Dados salvos, mas não foi possível gravar a foto neste navegador.");
          aoAtualizarListaFn();
        });
    });

    atualizarPrevia();
  }

  return {
    inicializar: inicializar,
    carregarParaEdicao: carregarParaEdicao,
    limparFormulario: limparFormulario
  };
})();
