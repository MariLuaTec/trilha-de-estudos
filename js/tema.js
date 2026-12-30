/* Claro ou escuro. Roda antes de a tela aparecer, para não piscar na cor errada. */
function aplicarTema(t) {
  const escuro = t ? t === "escuro" : matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.dataset.tema = escuro ? "escuro" : "claro";
  document.querySelector("meta[name=theme-color]").content = escuro ? "#151413" : "#f5f4f2";
}
try { aplicarTema(localStorage.getItem("trilha:tema")); } catch { aplicarTema(); }
