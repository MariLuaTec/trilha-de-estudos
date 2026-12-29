/* Claro ou escuro. Roda antes de a tela aparecer, para não piscar na cor errada. */
function aplicarTema(t) {
  const escuro = t ? t === "escuro" : matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.dataset.tema = escuro ? "escuro" : "claro";
  document.querySelector("meta[name=theme-color]").content = escuro ? "#0f1726" : "#eef2f6";
}
try { aplicarTema(localStorage.getItem("trilha:tema")); } catch { aplicarTema(); }
