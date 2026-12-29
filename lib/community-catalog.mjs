import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { sha256 } from './common.mjs';
import { readAsar } from './asar-reader.mjs';
import { parseCatalog, saveCatalog } from './catalogs.mjs';
import { runtimeSpec } from './runtime-localization.mjs';

const url = 'https://raw.githubusercontent.com/javaht/claude-desktop-zh-cn/b57e76e692bf255ec2356dfd018f521e9a6c1d1e/resources/frontend-zh-CN.json';
const digest = '6a8e41ad7543eefdc746b6aaebc5a6715ddab5eafb6c212f65c1b3e55c89b9a4';
const custom={'5nUga8tagy':'大型编程任务。Claude 负责规划并执行工作流程。','V79eYmgxZF':'思考强度越高，回答越全面，但耗时更长、消耗的 token 更多。','eADSJD3H85':'适用于高难度网络安全和生命科学研究','h3SeopimZQ':'非 Claude 模型'};

// Explicit opt-in only. Never import executable code or send app data.
export async function communityCatalog(app, directory, locale, request = fetch) {
  if (locale !== 'zh-Hans') throw new Error('社区词库仅支持简体中文。');
  const response = await request(url, { redirect: 'error', credentials: 'omit', signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error('GitHub 词库下载失败 HTTP ' + response.status);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (sha256(bytes) !== digest) throw new Error('社区词库 SHA-256 不匹配，未导入。');
  const zh = parseCatalog(bytes);
  const files = readAsar(path.join(app, 'Contents/Resources/ion-dist.asar'));
  const sources = {base: files.get('i18n/en-US.json') ?? files.get('i18n/ja-JP.json'), dynamic: files.get('i18n/dynamic/en-US.json')};
  const catalogs = Object.entries(sources).map(([kind, raw]) => {
    if (!raw) throw new Error('Unsupported archived frontend.');
    const entries = Object.keys(parseCatalog(raw)).filter(k => Object.hasOwn(zh,k) || Object.hasOwn(custom,k));
    return [kind, Buffer.from(JSON.stringify(Object.fromEntries(entries.map(k => [k, custom[k] ?? zh[k]]))))];
  });
  const save = target => catalogs.map(([kind, data]) => saveCatalog(target, locale, kind, data, {source: 'community + local dynamic labels', url, digest}));
  const stage = fs.mkdtempSync(path.join(os.tmpdir(), 'claude-zh-check-'));
  try {
    save(stage);
    runtimeSpec(app, stage, locale);
    return { imported: save(directory) };
  } finally { fs.rmSync(stage, {recursive:true, force:true}); }
}
