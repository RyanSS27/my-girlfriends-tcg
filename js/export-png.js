window.ExportadorPng = (function () {
  const LARGURA = 750;
  const ALTURA = 1050;
  const cacheArtesTemporarias = {};

  function caminhoArredondado(ctx, x, y, largura, altura, raio) {
    const r = Math.min(raio, largura / 2, altura / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + largura, y, x + largura, y + altura, r);
    ctx.arcTo(x + largura, y + altura, x, y + altura, r);
    ctx.arcTo(x, y + altura, x, y, r);
    ctx.arcTo(x, y, x + largura, y, r);
    ctx.closePath();
  }

  function quebrarLinhas(ctx, texto, larguraMaxima) {
    const palavras = String(texto || "").split(/\s+/);
    const linhas = [];
    let linhaAtual = "";

    for (let i = 0; i < palavras.length; i++) {
      const palavra = palavras[i];
      const tentativa = linhaAtual ? linhaAtual + " " + palavra : palavra;
      if (ctx.measureText(tentativa).width > larguraMaxima && linhaAtual) {
        linhas.push(linhaAtual);
        linhaAtual = palavra;
      } else {
        linhaAtual = tentativa;
      }
    }
    if (linhaAtual) {
      linhas.push(linhaAtual);
    }
    return linhas.slice(0, 4);
  }

  function opacidadesGradiente(nivel) {
    if (nivel === "suave") {
      return { topo: 0.42, base: 0.66 };
    }
    if (nivel === "forte") {
      return { topo: 0.82, base: 0.96 };
    }
    return { topo: 0.62, base: 0.84 };
  }

  function obterConfigRaridade(chave) {
    return window.TCG_RARIDADES[chave] || window.TCG_RARIDADES.comum;
  }

  function obterNomeCategoria(chave) {
    const info = window.TCG_CATEGORIAS[chave];
    return info ? info.rotulo : String(chave || "Coleção");
  }

  function gerarArteTemporaria(carta) {
    const chaveCache = carta.id + "_" + carta.raridade + "_" + carta.categoria;
    if (cacheArtesTemporarias[chaveCache]) {
      return cacheArtesTemporarias[chaveCache];
    }

    const tela = document.createElement("canvas");
    tela.width = LARGURA;
    tela.height = ALTURA;
    const ctx = tela.getContext("2d");
    const raridade = obterConfigRaridade(carta.raridade);

    const fundo = ctx.createLinearGradient(0, 0, LARGURA, ALTURA);
    if (carta.raridade === "lendaria") {
      fundo.addColorStop(0, "#1c0e02");
      fundo.addColorStop(0.5, "#6b3e07");
      fundo.addColorStop(1, "#2a1604");
    } else if (carta.raridade === "ultra-rara") {
      fundo.addColorStop(0, "#16032a");
      fundo.addColorStop(0.5, "#4c1d95");
      fundo.addColorStop(1, "#1e0836");
    } else if (carta.raridade === "rara") {
      fundo.addColorStop(0, "#041c15");
      fundo.addColorStop(0.5, "#065f46");
      fundo.addColorStop(1, "#08291f");
    } else {
      fundo.addColorStop(0, "#061530");
      fundo.addColorStop(0.5, "#1e40af");
      fundo.addColorStop(1, "#0b1d3d");
    }
    ctx.fillStyle = fundo;
    ctx.fillRect(0, 0, LARGURA, ALTURA);

    // Raios suaves e esferas de luz para parecer uma arte real de teste
    const brilhoCentral = ctx.createRadialGradient(375, 420, 40, 375, 420, 380);
    brilhoCentral.addColorStop(0, raridade.destaque + "66");
    brilhoCentral.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = brilhoCentral;
    ctx.fillRect(0, 0, LARGURA, ALTURA);

    for (let i = 0; i < 16; i++) {
      const px = ((i * 197) % 660) + 45;
      const py = ((i * 251) % 620) + 120;
      const raio = 12 + (i % 5) * 14;
      ctx.beginPath();
      ctx.arc(px, py, raio, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255," + (0.04 + (i % 4) * 0.025) + ")";
      ctx.fill();
    }

    ctx.strokeStyle = raridade.bordaClara + "44";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(375, 420, 150, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "rgba(255,255,255,0.88)";
    ctx.textAlign = "center";
    ctx.font = '700 32px Georgia, serif';
    ctx.fillText(obterNomeCategoria(carta.categoria).toUpperCase(), 375, 412);

    ctx.fillStyle = "rgba(255,255,255,0.62)";
    ctx.font = '500 22px system-ui, sans-serif';
    ctx.fillText("Arte de teste — substitua a foto", 375, 452);

    const url = tela.toDataURL("image/png");
    cacheArtesTemporarias[chaveCache] = url;
    return url;
  }

  function desenharMolduraOrnamental(ctx, raridadeChave, config) {
    ctx.save();
    ctx.strokeStyle = config.bordaClara;
    ctx.lineWidth = raridadeChave === "lendaria" ? 3 : 2;
    ctx.globalAlpha = raridadeChave === "comum" ? 0.38 : raridadeChave === "rara" ? 0.52 : 0.78;
    caminhoArredondado(ctx, 18, 18, LARGURA - 36, ALTURA - 36, 26);
    ctx.stroke();

    if (raridadeChave === "ultra-rara" || raridadeChave === "lendaria") {
      // Cantos barrocos duplos
      ctx.lineWidth = 3;
      const cantos = [
        [28, 28, 1, 1],
        [LARGURA - 28, 28, -1, 1],
        [28, ALTURA - 28, 1, -1],
        [LARGURA - 28, ALTURA - 28, -1, -1]
      ];
      for (let i = 0; i < cantos.length; i++) {
        const cx = cantos[i][0];
        const cy = cantos[i][1];
        const sx = cantos[i][2];
        const sy = cantos[i][3];
        ctx.beginPath();
        ctx.moveTo(cx, cy + sy * 48);
        ctx.lineTo(cx, cy + sy * 14);
        ctx.quadraticCurveTo(cx, cy, cx + sx * 14, cy);
        ctx.lineTo(cx + sx * 48, cy);
        ctx.stroke();
      }
      // Losango central no topo
      ctx.fillStyle = config.bordaClara;
      ctx.beginPath();
      ctx.moveTo(LARGURA / 2, 10);
      ctx.lineTo(LARGURA / 2 + 12, 20);
      ctx.lineTo(LARGURA / 2, 30);
      ctx.lineTo(LARGURA / 2 - 12, 20);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function desenharSeloA(ctx, cx, cy, raio) {
    ctx.save();
    const aro = ctx.createLinearGradient(cx - raio, cy - raio, cx + raio, cy + raio);
    aro.addColorStop(0, "#38bdf8");
    aro.addColorStop(0.28, "#34d399");
    aro.addColorStop(0.55, "#c084fc");
    aro.addColorStop(0.8, "#fde047");
    aro.addColorStop(1, "#f472b6");

    ctx.beginPath();
    ctx.arc(cx, cy, raio, 0, Math.PI * 2);
    ctx.fillStyle = aro;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, raio - 5, 0, Math.PI * 2);
    ctx.fillStyle = "#090910";
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 30px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("A", cx, cy + 2);
    ctx.restore();
  }

  function desenharCartaNoCanvas(canvas, carta, imagem) {
    canvas.width = LARGURA;
    canvas.height = ALTURA;
    const ctx = canvas.getContext("2d");
    const raridade = obterConfigRaridade(carta.raridade);
    const opac = opacidadesGradiente(carta.gradiente);

    ctx.clearRect(0, 0, LARGURA, ALTURA);

    ctx.save();
    caminhoArredondado(ctx, 0, 0, LARGURA, ALTURA, 42);
    ctx.clip();

    // Fundo base escuro
    ctx.fillStyle = "#070812";
    ctx.fillRect(0, 0, LARGURA, ALTURA);

    if (carta.raridade === "bloqueada") {
      const gradBloq = ctx.createRadialGradient(375, 440, 20, 375, 480, 580);
      gradBloq.addColorStop(0, "#151929");
      gradBloq.addColorStop(0.6, "#06070d");
      gradBloq.addColorStop(1, "#020205");
      ctx.fillStyle = gradBloq;
      ctx.fillRect(0, 0, LARGURA, ALTURA);

      ctx.strokeStyle = "rgba(148,163,184,0.35)";
      ctx.lineWidth = 4;
      ctx.setLineDash([16, 12]);
      caminhoArredondado(ctx, 18, 18, LARGURA - 36, ALTURA - 36, 30);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = "rgba(203,213,225,0.6)";
      ctx.font = "800 130px Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("?", LARGURA / 2, 470);

      ctx.font = "700 30px Georgia, serif";
      ctx.fillStyle = "rgba(226,232,240,0.85)";
      ctx.fillText("PRÓXIMA EXPANSÃO", LARGURA / 2, 650);

      ctx.restore();
      return;
    }

    // 1. Foto Full-Art com mesma matemática do CSS (object-fit: cover + scale)
    if (imagem && imagem.naturalWidth > 0 && imagem.naturalHeight > 0) {
      const zoom = Number(carta.zoom) >= 1 ? Number(carta.zoom) : 1;
      const fx = Number(carta.focoX) / 100;
      const fy = Number(carta.focoY) / 100;
      const escalaBase = Math.max(LARGURA / imagem.naturalWidth, ALTURA / imagem.naturalHeight);
      const escalaFinal = escalaBase * zoom;
      const larguraDesenho = imagem.naturalWidth * escalaFinal;
      const alturaDesenho = imagem.naturalHeight * escalaFinal;
      const posDx = (LARGURA - larguraDesenho) * fx;
      const posDy = (ALTURA - alturaDesenho) * fy;
      ctx.drawImage(imagem, posDx, posDy, larguraDesenho, alturaDesenho);
    }

    // 2. Gradiente escuro temático preservando o centro
    const rgb = raridade.rgb.join(",");
    const grad = ctx.createLinearGradient(0, 0, 0, ALTURA);
    grad.addColorStop(0, "rgba(" + rgb + "," + opac.topo + ")");
    grad.addColorStop(0.22, "rgba(" + rgb + ",0.12)");
    grad.addColorStop(0.48, "rgba(" + rgb + ",0)");
    grad.addColorStop(0.6, "rgba(" + rgb + ",0.28)");
    grad.addColorStop(0.76, "rgba(" + rgb + "," + opac.base + ")");
    grad.addColorStop(1, "rgba(" + rgb + "," + Math.min(1, opac.base + 0.08) + ")");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, LARGURA, ALTURA);

    // 3. Reflexo foil diagonal estático para o PNG
    const brilho = ctx.createLinearGradient(0, 0, LARGURA, ALTURA);
    brilho.addColorStop(0, "rgba(255,255,255,0)");
    if (carta.raridade === "lendaria") {
      brilho.addColorStop(0.32, "rgba(253,224,71,0.18)");
      brilho.addColorStop(0.48, "rgba(255,255,255,0.26)");
      brilho.addColorStop(0.64, "rgba(56,189,248,0.16)");
    } else if (carta.raridade === "ultra-rara") {
      brilho.addColorStop(0.35, "rgba(192,132,252,0.22)");
      brilho.addColorStop(0.5, "rgba(255,255,255,0.22)");
      brilho.addColorStop(0.65, "rgba(244,114,182,0.14)");
    } else {
      brilho.addColorStop(0.45, "rgba(255,255,255,0.1)");
    }
    brilho.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = brilho;
    ctx.fillRect(0, 0, LARGURA, ALTURA);

    // 4. Moldura ornamental
    desenharMolduraOrnamental(ctx, carta.raridade, raridade);

    // 5. Cabeçalho flutuante (Título + Estrelas)
    ctx.fillStyle = "rgba(" + rgb + ",0.68)";
    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    ctx.lineWidth = 2;
    caminhoArredondado(ctx, 34, 34, LARGURA - 68, 74, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = "700 28px Georgia, serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(String(carta.nome || "Agatha"), 54, 71, 470);

    const estrelasTexto = "★".repeat(Math.max(0, Number(carta.estrelas) || 0));
    ctx.fillStyle = raridade.destaque;
    ctx.font = "700 24px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(estrelasTexto, LARGURA - 52, 71);

    // 6. Etiquetas Categoria e Tipo
    const textoCategoria = obterNomeCategoria(carta.categoria).toUpperCase();
    const textoTipo =
      carta.tipo === "efeito-buff"
        ? "EFEITO • BUFF"
        : carta.tipo === "efeito-debuff"
          ? "EFEITO • DEBUFF"
          : "BATALHA";

    ctx.font = "700 18px monospace";
    const largCat = ctx.measureText(textoCategoria).width + 30;
    ctx.fillStyle = "rgba(6,7,14,0.68)";
    ctx.strokeStyle = "rgba(255,255,255,0.24)";
    caminhoArredondado(ctx, 36, 124, largCat, 38, 19);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#f1f5f9";
    ctx.textAlign = "center";
    ctx.fillText(textoCategoria, 36 + largCat / 2, 144);

    const largTipo = ctx.measureText(textoTipo).width + 30;
    ctx.fillStyle = "rgba(" + rgb + ",0.84)";
    ctx.strokeStyle = raridade.bordaClara;
    caminhoArredondado(ctx, LARGURA - 36 - largTipo, 124, largTipo, 38, 19);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.fillText(textoTipo, LARGURA - 36 - largTipo / 2, 144);

    // 7. Painel inferior flutuante (Descrição + Status + Selo)
    const painelY = 740;
    const painelAlt = 224;
    ctx.fillStyle = "rgba(" + rgb + ",0.74)";
    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    ctx.lineWidth = 2;
    caminhoArredondado(ctx, 34, painelY, LARGURA - 68, painelAlt, 20);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#f8fafc";
    ctx.font = "400 24px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    const linhas = quebrarLinhas(ctx, carta.descricao, LARGURA - 116);
    for (let i = 0; i < linhas.length; i++) {
      ctx.fillText(linhas[i], 56, painelY + 24 + i * 32);
    }

    ctx.strokeStyle = "rgba(255,255,255,0.2)";
    ctx.beginPath();
    ctx.moveTo(56, painelY + 158);
    ctx.lineTo(LARGURA - 56, painelY + 158);
    ctx.stroke();

    ctx.textBaseline = "middle";
    if (carta.tipo === "batalha") {
      ctx.fillStyle = "#ffffff";
      ctx.font = "700 24px monospace";
      ctx.fillText("ATK " + carta.ataque + "   DEF " + carta.defesa, 56, painelY + 191);
    } else {
      ctx.fillStyle = raridade.destaque;
      ctx.font = "700 22px monospace";
      ctx.fillText(String(carta.etiquetaEfeito || "EFEITO ESPECIAL").toUpperCase(), 56, painelY + 191);
    }

    ctx.font = "700 18px monospace";
    const largSelo = ctx.measureText(raridade.selo).width + 30;
    const seloX = LARGURA - 56 - largSelo;
    ctx.fillStyle = raridade.borda;
    caminhoArredondado(ctx, seloX, painelY + 172, largSelo, 38, 10);
    ctx.fill();
    ctx.fillStyle = carta.raridade === "lendaria" ? "#261200" : "#ffffff";
    ctx.textAlign = "center";
    ctx.fillText(raridade.selo, seloX + largSelo / 2, painelY + 192);

    // 8. Rodapé com Data, Numeração e Selo A alinhados
    ctx.fillStyle = "rgba(241,245,249,0.92)";
    ctx.font = "600 20px monospace";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(String(carta.data || ""), 42, 1002);

    ctx.textAlign = "right";
    ctx.fillText(String(carta.numero || "EXTRA"), LARGURA - 102, 1002);

    desenharSeloA(ctx, LARGURA - 62, 1000, 26);

    ctx.restore();

    // Borda externa colorida da carta
    ctx.strokeStyle = raridade.borda;
    ctx.lineWidth = 10;
    caminhoArredondado(ctx, 5, 5, LARGURA - 10, ALTURA - 10, 40);
    ctx.stroke();
  }

  function gerarNomeArquivo(nome) {
    return (
      String(nome || "carta-agatha")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") + ".png"
    );
  }

  function carregarImagemParaCanvas(url, carta) {
    return new Promise(function (resolver) {
      if (!url) {
        resolver(null);
        return;
      }
      const img = new Image();
      img.onload = function () {
        resolver(img);
      };
      img.onerror = function () {
        if (carta.raridade === "bloqueada") {
          resolver(null);
          return;
        }
        const reserva = new Image();
        reserva.onload = function () {
          resolver(reserva);
        };
        reserva.src = gerarArteTemporaria(carta);
      };
      img.src = url;
    });
  }

  function baixarCartaPng(carta, urlImagem) {
    const canvas = document.createElement("canvas");
    return carregarImagemParaCanvas(urlImagem, carta).then(function (img) {
      desenharCartaNoCanvas(canvas, carta, img);
      try {
        const dataUrl = canvas.toDataURL("image/png");
        const link = document.createElement("a");
        link.download = gerarNomeArquivo(carta.nome);
        link.href = dataUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        return { sucesso: true };
      } catch (erro) {
        return {
          sucesso: false,
          mensagem: "Para baixar cartas com fotos locais, abra o projeto via servidor local (ex.: python3 -m http.server)."
        };
      }
    });
  }

  return {
    gerarArteTemporaria: gerarArteTemporaria,
    desenharCartaNoCanvas: desenharCartaNoCanvas,
    baixarCartaPng: baixarCartaPng
  };
})();
