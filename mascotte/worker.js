let mem, fb, ctl, tail = 0; const sl = new Int32Array(new SharedArrayBuffer(4)); const t0 = performance.now();
onmessage = async (e) => {
  fb = new Uint16Array(e.data.fb); ctl = new Int32Array(e.data.ctl);
  const imports = { env: {
    eadk_display_push_rect(r, p) {
      const d = new DataView(mem.buffer), x = d.getUint16(r, true), y = d.getUint16(r + 2, true), w = d.getUint16(r + 4, true), h = d.getUint16(r + 6, true);
      const src = new Uint16Array(mem.buffer, p, w * h);
      for (let j = 0; j < h; j++) fb.set(src.subarray(j * w, j * w + w), (y + j) * 320 + x);
    },
    eadk_display_wait_for_vblank() { Atomics.add(ctl, 1, 1); Atomics.wait(sl, 0, 0, 14); return 1; },
    eadk_random() { return (Math.random() * 4294967296) >>> 0; },
    eadk_keyboard_scan() { return BigInt(Atomics.load(ctl,2)>>>0) | (BigInt(Atomics.load(ctl,3)>>>0)<<32n); },
    eadk_timing_millis() { return BigInt(Math.floor(performance.now() - t0)); },
    eadk_event_get(tp) {
      const to = new Int32Array(mem.buffer, tp, 1)[0];
      if (Atomics.load(ctl, 0) === tail) Atomics.wait(ctl, 0, tail, to > 0 ? to : 0);
      if (Atomics.load(ctl, 0) === tail) return 0xFFFF;
      const k = ctl[4 + (tail % 64)]; tail++; return k;
    },
  } };
  const { instance } = await WebAssembly.instantiateStreaming(fetch('pipette.wasm'), imports);
  mem = instance.exports.memory;
  for (;;) { instance.exports.main(); postMessage('exit'); }
};
