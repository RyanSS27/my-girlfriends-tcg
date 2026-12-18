window.InteracoesCartas = (function () {
  const temPonteiroFino = window.matchMedia("(pointer: fine)").matches;

  function vincularCarta(elementoCarta) {
    if (!elementoCarta || elementoCarta.dataset.vinculada === "1") {
      return;
    }
    elementoCarta.dataset.vinculada = "1";

    elementoCarta.addEventListener("click", function (evento) {
      if (evento.target.closest("button")) {
        return;
      }
      if (elementoCarta.dataset.raridade === "bloqueada") {
        return;
      }
      elementoCarta.classList.toggle("virada");
    });

    if (temPonteiroFino) {
      elementoCarta.addEventListener("pointermove", function (evento) {
        if (elementoCarta.classList.contains("virada")) {
          return;
        }
        const ret = elementoCarta.getBoundingClientRect();
        const px = (evento.clientX - ret.left) / ret.width;
        const py = (evento.clientY - ret.top) / ret.height;
        const rotY = (px - 0.5) * 16;
        const rotX = (0.5 - py) * 16;

        elementoCarta.classList.add("em-inclinacao");
        elementoCarta.style.setProperty("--gx", (px * 100).toFixed(1) + "%");
        elementoCarta.style.setProperty("--gy", (py * 100).toFixed(1) + "%");
        elementoCarta.style.setProperty("--rot-x", rotX.toFixed(2) + "deg");
        elementoCarta.style.setProperty("--rot-y", rotY.toFixed(2) + "deg");
      });

      elementoCarta.addEventListener("pointerleave", function () {
        elementoCarta.classList.remove("em-inclinacao");
        elementoCarta.style.setProperty("--rot-x", "0deg");
        elementoCarta.style.setProperty("--rot-y", "0deg");
      });
    }
  }

  function alternarAutoBrilho(ativo) {
    if (ativo) {
      document.body.classList.add("auto-brilho-ativo");
    } else {
      document.body.classList.remove("auto-brilho-ativo");
    }
  }

  return {
    vincularCarta: vincularCarta,
    alternarAutoBrilho: alternarAutoBrilho
  };
})();
