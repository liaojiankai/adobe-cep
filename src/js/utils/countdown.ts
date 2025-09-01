// Easing functions 类型
type EasingFunction = (t: number) => number;

const EasingFns: Record<string, EasingFunction> = {
  linear: t => t,
  easeOutExpo: t => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  easeInOutSine: t => -(Math.cos(Math.PI * t) - 1) / 2,
};

interface FakeProgressOptions {
  max?: number; // 模拟阶段最大值 (默认 0.99)
  duration?: number; // 模拟到 max 的时间 (ms)
  easing?: string | EasingFunction; // 缓动函数或名称
  jitter?: number; // 抖动幅度 (0~0.05)
  onUpdate?: (progress: number) => void; // 每次进度更新回调
  onComplete?: () => void; // 真正完成到 1.0 时回调
  stepLimit?: number; // 每帧最大步进 (默认 0.03)
}

export class FakeProgress {
  private max: number;
  private duration: number;
  private easing: EasingFunction;
  private jitter: number;
  private onUpdate: (p: number) => void;
  private onComplete: () => void;
  private stepLimit: number;

  private progress = 0;
  private startTime = 0;
  private rafId: number | null = null;
  private running = false;
  private doneCalled = false;

  constructor({
    max = 0.99,
    duration = 8000,
    easing = 'easeOutExpo',
    jitter = 0.006,
    onUpdate = () => {},
    onComplete = () => {},
    stepLimit = 0.03,
  }: FakeProgressOptions = {}) {
    this.max = Math.min(Math.max(max, 0), 0.9999);
    this.duration = Math.max(100, duration);
    this.easing =
      typeof easing === 'function'
        ? easing
        : EasingFns[easing] || EasingFns.easeOutExpo;
    this.jitter = Math.max(0, Math.min(jitter, 0.05));
    this.onUpdate = onUpdate;
    this.onComplete = onComplete;
    this.stepLimit = Math.max(0.001, Math.min(stepLimit, 1));
  }

  private tickSim = (now: number) => {
    if (!this.running) return;
    const elapsed = now - this.startTime;
    const t = Math.min(1, elapsed / this.duration);
    const targetBase = this.easing(t) * this.max;
    const jitter = (Math.random() - 0.5) * this.jitter;
    const target = Math.max(0, Math.min(this.max, targetBase + jitter));

    const delta = Math.max(0, Math.min(this.stepLimit, target - this.progress));
    this.progress = Math.min(this.progress + delta, this.max);

    this.onUpdate(this.progress);

    if (t < 1 && this.progress < this.max) {
      this.rafId = requestAnimationFrame(this.tickSim);
    } else {
      this.heartbeat();
    }
  };

  private heartbeat() {
    if (!this.running) return;
    const nextDelay = 200 + Math.random() * 800;
    this.rafId = window.setTimeout(() => {
      if (!this.running) return;
      const bump = Math.random() * 0.01 * (1 - this.progress);
      this.progress = Math.min(this.max, this.progress + bump);
      this.onUpdate(this.progress);
      if (!this.doneCalled) this.heartbeat();
    }, nextDelay);
  }

  public start() {
    if (this.running) return this;
    this.running = true;
    this.doneCalled = false;
    this.startTime = performance.now();
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    this.rafId = requestAnimationFrame(this.tickSim);
    return this;
  }

  public pause() {
    if (!this.running) return this;
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      clearTimeout(this.rafId);
    }
    this.rafId = null;
    return this;
  }

  public resume() {
    if (this.running) return this;
    this.running = true;
    this.startTime = performance.now();
    this.rafId = requestAnimationFrame(this.tickSim);
    return this;
  }

  public set(progress: number) {
    this.progress = Math.max(0, Math.min(1, progress));
    this.onUpdate(this.progress);
    return this;
  }

  public done() {
    if (this.doneCalled) return this;
    this.doneCalled = true;
    this.running = false;

    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      clearTimeout(this.rafId);
    }
    this.rafId = null;

    const start = this.progress;
    const remain = 1 - start;
    const animateMs = Math.max(120, 600 * remain);
    const t0 = performance.now();

    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / animateMs);
      const eased = EasingFns.easeOutExpo(t);
      this.progress = Math.min(1, start + eased * remain);
      this.onUpdate(this.progress);
      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        this.onComplete();
      }
    };
    requestAnimationFrame(step);
    return this;
  }

  public reset() {
    this.pause();
    this.progress = 0;
    this.doneCalled = false;
    this.onUpdate(this.progress);
    return this;
  }

  public getProgress() {
    return this.progress;
  }
}
