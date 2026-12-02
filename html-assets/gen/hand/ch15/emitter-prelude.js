// node:events の EventEmitter のうち、この章で使う所だけを、同じ決まりで書いたもの
class EventEmitter {
  #events = new Map();
  #max = 10;
  setMaxListeners(n) { this.#max = n; return this; }
  on(name, fn) {
    const list = this.#events.get(name) ?? [];
    list.push(fn);
    this.#events.set(name, list);
    if (this.#max > 0 && list.length > this.#max && !list.warned) {
      list.warned = true;
      // Node.js も、警告は今の処理が終わった後に表示する
      const msg = `(node:4242) MaxListenersExceededWarning: Possible EventEmitter memory leak detected. ${list.length} ${String(name)} listeners added to [${this.constructor.name}]. MaxListeners is ${this.#max}. Use emitter.setMaxListeners() to increase limit`;
      queueMicrotask(() => console.error(msg));
    }
    return this;
  }
  addListener(name, fn) { return this.on(name, fn); }
  once(name, fn) {
    const wrapper = (...args) => { this.off(name, wrapper); fn.apply(this, args); };
    wrapper.listener = fn;
    return this.on(name, wrapper);
  }
  off(name, fn) {
    const list = this.#events.get(name);
    if (!list) return this;
    const i = list.findLastIndex((f) => f === fn || f.listener === fn);
    if (i !== -1) list.splice(i, 1);
    if (list.length === 0) this.#events.delete(name);
    return this;
  }
  removeListener(name, fn) { return this.off(name, fn); }
  listenerCount(name) { return this.#events.get(name)?.length ?? 0; }
  emit(name, ...args) {
    const list = this.#events.get(name);
    if (!list || list.length === 0) {
      if (name === 'error') {
        const err = args[0];
        if (err instanceof Error) throw err;
        throw new Error(`Unhandled error. (${JsLab.inspect(err)})`);
      }
      return false;
    }
    for (const fn of [...list]) fn.apply(this, args);
    return true;
  }
}
