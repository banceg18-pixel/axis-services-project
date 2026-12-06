// Kassa utilise un thème clair unique (« Warm precision »). On force data-theme="light"
// pour ignorer une éventuelle préférence système sombre.
export function syncThemeWithSystem(root: HTMLElement = document.documentElement): () => void {
  root.dataset.theme = 'light'
  root.style.colorScheme = 'light'
  return () => {}
}
