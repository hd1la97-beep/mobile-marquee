export class WakeLockController {
  constructor({ onUpdate, onExpire }) {
    this.onUpdate = onUpdate;
    this.onExpire = onExpire;
    this.sentinel = null;
    this.active = false;
    this.endTime = null; // null 表示持續常亮，數字表示到期時間戳
    this.durationMinutes = 0;
    this.mode = 'off'; // 'off' | 'native' | 'fallback'
    this.timerId = null;

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && this.active) {
        if (this.endTime && Date.now() >= this.endTime) {
          this.stop(true);
        } else {
          this._acquireNative();
        }
      }
    });
  }

  get isNativeSupported() {
    return typeof navigator !== 'undefined' && 'wakeLock' in navigator;
  }

  async start(minutes) {
    this.clearTimers();

    if (minutes === 0) {
      await this.stop(false);
      return { ok: true, mode: 'off' };
    }

    this.active = true;
    this.durationMinutes = minutes;
    this.endTime = minutes > 0 ? Date.now() + minutes * 60 * 1000 : null;

    const acquired = await this._acquireNative();
    this.mode = acquired ? 'native' : 'fallback';

    this.timerId = window.setInterval(() => this._tick(), 1000);
    this._emit();

    return { ok: true, mode: this.mode };
  }

  async stop(expired = false) {
    this.clearTimers();
    this.active = false;
    this.endTime = null;
    this.durationMinutes = 0;
    this.mode = 'off';

    if (this.sentinel) {
      try {
        await this.sentinel.release();
      } catch {
        // ignore release error
      }
      this.sentinel = null;
    }

    this._emit();
    if (expired && typeof this.onExpire === 'function') {
      this.onExpire();
    }
  }

  clearTimers() {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  async _acquireNative() {
    if (!this.isNativeSupported) return false;
    try {
      if (this.sentinel) {
        try {
          await this.sentinel.release();
        } catch {
          // ignore
        }
      }
      this.sentinel = await navigator.wakeLock.request('screen');
      this.sentinel.addEventListener('release', () => {
        if (this.active && document.visibilityState === 'visible') {
          this._emit();
        }
      });
      return true;
    } catch {
      return false;
    }
  }

  _tick() {
    if (!this.active) return;
    if (this.endTime !== null && Date.now() >= this.endTime) {
      this.stop(true);
      return;
    }
    this._emit();
  }

  getRemainingMs() {
    if (!this.active) return 0;
    if (this.endTime === null) return Infinity;
    return Math.max(0, this.endTime - Date.now());
  }

  formatRemaining() {
    if (!this.active) return '未啟用';
    if (this.endTime === null) return '持續常亮';
    const totalSec = Math.ceil(this.getRemainingMs() / 1000);
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    const pad = (n) => String(n).padStart(2, '0');
    return hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
  }

  _emit() {
    if (typeof this.onUpdate === 'function') {
      this.onUpdate({
        active: this.active,
        mode: this.mode,
        durationMinutes: this.durationMinutes,
        remainingText: this.formatRemaining(),
        isInfinite: this.active && this.endTime === null
      });
    }
  }
}
