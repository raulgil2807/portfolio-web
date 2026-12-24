/** Shows the reprint button and replays the CSS printing animation. */
export function initPrinter(): void {
  const output = document.querySelector<HTMLElement>('.salida');
  const button = document.querySelector<HTMLButtonElement>('#reimprimir');
  if (!output || !button) return;

  button.hidden = false;
  button.addEventListener('click', () => {
    output.classList.remove('imprime');
    void output.offsetWidth; // restart the animation
    output.classList.add('imprime');
  });
}
