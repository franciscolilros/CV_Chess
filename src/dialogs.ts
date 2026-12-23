export class Dialogs {
  private readonly element = document.getElementById('globo') as HTMLDivElement;
  private timer = 0;
  private frame = 0;
  private quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private typing = false;
  private blinkTimer = 0;
  private blinkEndTimer = 0;

  constructor(private readonly onTextBeat:()=>void = () => {}) {}

  say(text: string) {
    clearInterval(this.timer);
    this.typing = false;
    this.frame = 0;
    let i = 0;
    if (this.quiet) { this.element.textContent = text; return; }
    this.element.classList.remove('bubble-pop');
    void this.element.offsetWidth;
    this.element.classList.add('bubble-pop');
    window.setTimeout(() => this.element.classList.remove('bubble-pop'), 280);
    this.typing = true;
    this.timer = window.setInterval(() => {
      this.element.textContent = text.slice(0, ++i);
      if(i%4===1)this.onTextBeat();
      this.frame = (i % 4 < 2 && i < text.length) ? 1 : 0;
      if (i >= text.length) { clearInterval(this.timer); this.timer = 0; this.typing = false; this.frame = 0; }
    }, 45);
  }

  get sprite() { return this.frame; }
  startBlink() {
    if(this.quiet)return;
    const schedule = () => {
      this.blinkTimer = window.setTimeout(() => {
        if (!this.typing && !this.quiet) {
          this.frame = 2;
          clearTimeout(this.blinkEndTimer);
          this.blinkEndTimer = window.setTimeout(() => { if (this.frame === 2) this.frame = 0; }, 130);
        }
        schedule();
      }, 2200 + Math.random() * 4000);
    };
    clearTimeout(this.blinkTimer);
    schedule();
  }
}
