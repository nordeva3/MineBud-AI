import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateAction, KNOWN_ACTIONS } from '../../src/safety/actionGate.js';
import { loadConfig } from '../../src/config/loadConfig.js';
test('har execute action gate se pass ho', () => {
  const cfg = loadConfig();
  for (const a of ['inventory_query','task_status','quest','dance','help','follow','collect','stay']) {
    assert.ok(KNOWN_ACTIONS.has(a), a);
    assert.equal(validateAction({action:a,args:{count:1,item:'oak_log'}}, cfg).ok, true, a);
  }
});
