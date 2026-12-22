export class Dialogs {
  private readonly element = document.getElementById('globo') as HTMLDivElement;
  private timer = 0;
  private frame = 0;
  private quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;

  say(text: string) {
    clearInterval(this.timer);
    let i = 0;
    if (this.quiet) { this.element.textContent = text; return; }
    this.timer = window.setInterval(() => {
      this.element.textContent = text.slice(0, ++i);
      this.frame = (i % 4 < 2 && i < text.length) ? 1 : 0;
      if (i >= text.length) clearInterval(this.timer);
    }, 45);
  }

  get sprite() { return this.frame; }
  startBlink() {
    window.setInterval(() => {
      if (!this.frame && !this.quiet) {
        this.frame = 2;
        window.setTimeout(() => { if (this.frame === 2) this.frame = 0; }, 130);
      }
    }, 3800);
  }
}
