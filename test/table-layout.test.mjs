import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { JSDOM } from 'jsdom';
import * as React from 'react';

const bundle = readFileSync(new URL('../lib/client.js', import.meta.url), 'utf8');

// Wide tables follow the layout of the host release named by the boot graph.
function tableCss(boot) {
  const dom = new JSDOM('<!doctype html><html><head></head><body></body></html>', { url: 'https://qa.test/' });
  const cleanups = [];
  try {
    if (boot !== undefined) dom.window.__DSH_BOOT__ = boot;
    let plugin;
    dom.window.__ModuleLoader__ = { load({ factory }) { plugin = factory(name => name === 'react' ? React : {}); } };
    runInNewContext(bundle, { window: dom.window, document: dom.window.document, console, setTimeout, clearTimeout, setInterval, clearInterval });
    plugin.apply({
      get: name => name === 'slots' ? { inject(_name, register) { cleanups.push(register()); }, register: () => () => {} } : undefined,
      effect(fn) { cleanups.push(fn()); },
      interval() { return () => {}; },
    });
    const tags = dom.window.document.querySelectorAll('style[data-plugin="dsh-plugin-smooth-stream"]');
    assert.equal(tags.length, 1);
    return tags[0].textContent;
  } finally {
    for (const cleanup of cleanups.reverse()) if (typeof cleanup === 'function') cleanup();
    dom.window.close();
  }
}

test('wide tables break out on 0.2 hosts and stay in the reply column from 0.3', () => {
  const column = '.dss-body>:where(:not(.dss-nr-root)) .md-table-wide{overflow-x:auto;padding-bottom:0}';
  const breakout = '.dss-body .md-table-wide{--dsh-table-spare:';
  for (const version of ['0.3.0-alpha.1', '0.3.0-rc.1', '0.3.0', '0.4.0', '1.0.0']) {
    const css = tableCss({ release: { version } });
    assert.ok(css.includes(column), version);
    assert.ok(css.includes('.dss-body>:where(:not(.dss-nr-root)) .md-table-wide>table{width:auto;max-width:none}'), version);
    assert.ok(!css.includes('cqw'), version);
  }
  for (const boot of [{ release: { version: '0.2.3-alpha.4' } }, { release: { version: '0.2.2-rc.5' } }, { entries: [] }, { release: {} }, undefined]) {
    const css = tableCss(boot);
    assert.ok(css.includes(breakout), JSON.stringify(boot));
    assert.ok(!css.includes(column), JSON.stringify(boot));
  }
});
