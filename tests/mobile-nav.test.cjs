const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');
const test = require('node:test');

test('toggle and anchor navigation keep the menu and its accessible state in sync', () => {
  let opened = false;
  let navMarkup;
  const attributes = new Map();
  const toggle = { addEventListener(_, fn) { this.click = fn; }, setAttribute(name, value) { attributes.set(name, value); } };
  const anchor = { addEventListener(_, fn) { this.click = fn; }, getAttribute() { return '#bookstores'; } };
  const menu = { classList: {
    toggle() { opened = !opened; return opened; },
    remove() { opened = false; },
  } };
  const document = {
    body: { dataset: { page: 'inner' }, classList: { add() {} }, appendChild() {}, insertBefore(nav) { navMarkup = nav.innerHTML; } },
    createElement() { return {}; },
    getElementById(id) { return id === 'mobileToggle' ? toggle : menu; },
    querySelectorAll(selector) { return selector.startsWith('a[') ? [anchor] : []; },
    querySelector() { return { scrollIntoView() {} }; },
  };
  runInNewContext(readFileSync(require.resolve('../site.js'), 'utf8'), { document, IntersectionObserver: class {} });
  assert.match(navMarkup, /aria-controls="navLinks" aria-expanded="false"/);
  toggle.click();
  assert.equal(opened, true);
  assert.equal(attributes.get('aria-expanded'), 'true');
  anchor.click({ preventDefault() {} });
  assert.equal(opened, false);
  assert.equal(attributes.get('aria-expanded'), 'false');
});
