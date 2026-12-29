import test from 'node:test';
import assert from 'node:assert/strict';
import {communityCatalog} from '../lib/community-catalog.mjs';
import {portForClaude} from '../lib/macos.mjs';
import {createController} from '../integrations/magpie/controller.mjs';

test('community download needs confirmation and rejects untrusted bytes', async () => {
  const controller = createController({platform:'darwin'}, () => assert.fail('unexpected process'));
  await assert.rejects(controller.execute('community-update'), /Confirm/);
  await assert.rejects(communityCatalog('', '', 'zh-Hant', () => assert.fail()), /简体/);
  await assert.rejects(communityCatalog('', '', 'zh-Hans', async () => new Response('{}')), /SHA-256/);
});
test('select debugger port by desktop version', () => {
  assert.equal(portForClaude('4.29.0'), 9229);
  assert.equal(portForClaude('20.3155.2'), 6665);
});
