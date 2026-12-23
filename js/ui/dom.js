// Tiny DOM helpers. No framework: h(tag, attrs, ...children).
import { sfx } from './sfx.js';
import { isKey } from './keys.js';

export function h(tag, attrs, ...kids) {
  const [name, ...classes] = tag.split('.');
  const el = document.createElement(name || 'div');
  if (classes.length) el.className = classes.join(' ');
  if (attrs != null && attrs !== false && (typeof attrs !== 'object' || attrs instanceof Node || Array.isArray(attrs))) {
    kids.unshift(attrs);
    attrs = null;
  }
  for (const [k, v] of Object.entries(attrs && typeof attrs === 'object' ? attrs : {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className += (el.className ? ' ' : '') + v;
    else if (k === 'style' && typeof v === 'object') { for (const [sk, sv] of Object.entries(v)) { if (sk.startsWith('--')) el.style.setProperty(sk, sv); else el.style[sk] = sv; } }
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'html') el.innerHTML = v;
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, v);
  }
  append(el, kids);
  return el;
}

function append(el, kids) {
  for (const k of kids) {
    if (k == null || k === false) continue;
    if (Array.isArray(k)) append(el, k);
    else el.appendChild(k instanceof Node ? k : document.createTextNode(String(k)));
  }
}

export const $ = (sel, root = document) => root.querySelector(sel);
export function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); return el; }

// A window: bordered box with a pixel title tab.
export function win(title, kids, opts = {}) {
  return h(`section.win${opts.cls ? '.' + opts.cls : ''}`, opts.attrs || {},
    title != null && h('div.wt', title, opts.sub ? h('span.sub', opts.sub) : null),
    opts.tools ? h('div.wtr', opts.tools) : null,
    kids);
}

export function bar(frac, opts = {}) {
  const f = Math.max(0, Math.min(1, frac || 0));
  return h(`div.bar${opts.cls ? '.' + opts.cls : ''}`, { title: opts.title || null },
    h('i', { style: { width: `${(f * 100).toFixed(1)}%` } }),
    opts.mark != null ? h('b', { style: { left: `${Math.max(0, Math.min(1, opts.mark)) * 100}%` } }) : null);
}

export function textBar(frac, width = 20, fill = '█', empty = '░') {
  const n = Math.round(Math.max(0, Math.min(1, frac)) * width);
  return fill.repeat(n) + empty.repeat(width - n);
}

export function btn(label, onClick, opts = {}) {
  const b = h(`button.btn${opts.cls ? '.' + opts.cls : ''}`, { type: 'button', title: opts.title || null, disabled: opts.disabled || null }, label);
  if (onClick) b.addEventListener('click', onClick);
  return b;
}

// The inner voice doesn't sit still: each letter drifts on its own slow loop.
export function wobbly(text) {
  const what = h('span.what.wobbly');
  String(text).split(/(\s+)/).forEach((part, wi) => {
    if (!part) return;
    if (/^\s+$/.test(part)) { what.append(document.createTextNode(part)); return; }
    const word = h('span.w');
    [...part].forEach((ch, ci) => {
      const k = wi * 7 + ci;
      word.append(h('span.wob', { style: { '--d': `${(-((k * 0.37) % 3)).toFixed(2)}s`, '--t': `${(2.2 + ((k * 0.53) % 1.6)).toFixed(2)}s` } }, ch));
    });
    what.append(word);
  });
  return what;
}

// ── toasts & modals ──
export function toast(text, kind = 'info', ms = 5200) {
  const root = $('#toasts');
  if (!root) return;
  const t = h(`div.toast${kind === 'big' ? '.big' : ''}`, text);
  root.appendChild(t);
  sfx.play(kind === 'big' ? 'toastBig' : 'toast', { gap: 120 });
  while (root.children.length > 5) root.removeChild(root.firstChild);
  setTimeout(() => t.remove(), kind === 'big' ? ms * 1.6 : ms);
}

let modalDepth = 0;
export function modalOpen() { return modalDepth > 0; }

// Opens a modal; `build(close)` returns content. Resolves with whatever close(value) gets.
export function modal(build, { dismissable = true } = {}) {
  return new Promise((resolve) => {
    const root = $('#modal-root');
    modalDepth++;
    const back = h('div.modal-back');
    const close = (v) => {
      if (!back.isConnected) return;
      sfx.play('close');
      back.remove();
      modalDepth--;
      document.removeEventListener('keydown', onKey, true);
      resolve(v);
    };
    const onKey = (e) => { if (dismissable && isKey(e, 'back')) { e.preventDefault(); e.stopPropagation(); close(null); } };
    back.appendChild(h('div.modal', build(close)));
    if (dismissable) back.addEventListener('click', (e) => { if (e.target === back) close(null); });
    document.addEventListener('keydown', onKey, true);
    root.appendChild(back);
    sfx.play('open');
    const f = back.querySelector('button:not(:disabled), textarea, input');
    if (f) f.focus();
  });
}

export function confirmBox(title, text, yes = 'Yes', no = 'Cancel') {
  return modal((close) => win(title, [
    h('p', text),
    h('div.actions', btn(no, () => close(false)), btn(yes, () => close(true), { cls: 'on' })),
  ]));
}

export function alertBox(title, body, ok = 'OK') {
  return modal((close) => win(title, [
    typeof body === 'string' ? h('p', body) : body,
    h('div.actions', btn(ok, () => close(true), { cls: 'on' })),
  ]));
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
