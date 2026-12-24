let listeners = [];
let idSeq = 0;

export function subscribeToast(fn) {
  listeners.push(fn);
  return () => {
    listeners = listeners.filter((l) => l !== fn);
  };
}

function emit(type, message, duration = 3200) {
  const id = ++idSeq;
  listeners.forEach((fn) => fn({ id, type, message, duration }));
}

export const toast = {
  success: (msg, d) => emit("success", msg, d),
  error: (msg, d) => emit("error", msg, d),
  info: (msg, d) => emit("info", msg, d),
};