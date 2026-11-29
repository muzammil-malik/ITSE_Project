import { seed } from './seed.js';

const key = 'queueless-course-v1';
export function load() {
  const raw = localStorage.getItem(key);
  if (raw) return JSON.parse(raw);
  return save(seed());
}
export function save(state) {
  localStorage.setItem(key, JSON.stringify(state));
  return state;
}
export function reset() {
  return save(seed());
}
export function subscribe(handler) {
  addEventListener('storage', event => {
    if (event.key === key) handler();
  });
}
