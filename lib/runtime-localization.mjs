// Runtime localization: build an in-memory contract that registers official
// catalogs with the original frontend. These functions never write the app.
import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { sha256, localeValue } from './common.mjs';
import { discoverPatchTargets } from './patch.mjs';
import { plan } from './install.mjs';
import { readAsar } from './asar-reader.mjs';
import { bestCatalog, parseCatalog, mergeCatalog } from './catalogs.mjs';
import { localNamedExport } from './module-exports.mjs';

// Serialized into generated snippets and executed in the Claude renderer. Keep
// this function self-contained; the macOS integration sends its source to the
// page instead of evaluating anything from disk.
export async function activateRuntimeCatalog(spec, expectedOrigin = 'app://localhost') {
  const origin = location.protocol + '//' + location.host;
  if (origin !== expectedOrigin) throw new Error('Run this only in the original Claude app://localhost frontend.');
  if (globalThis.claudeChineseRuntime) throw new Error('Restore the active experiment before applying another language.');
  const originalFetch = globalThis.fetch;
  const response = await originalFetch(spec.runtimeUrl, { cache: 'no-store' });
  if (!response.ok) throw new Error('Cannot verify the installed language runtime.');
  const bytes = await response.arrayBuffer();
  const digest = [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map(x => x.toString(16).padStart(2, '0')).join('');
  if (digest !== spec.runtimeSha256) throw new Error('Claude changed since this snippet was built. Build it again.');
  const module = await import(spec.runtimeUrl);
  const store = module[spec.storeExport];
  if (typeof store?.getState !== 'function' || typeof store?.setState !== 'function' || typeof store.getState().setLocaleOverride !== 'function') throw new Error('Unsupported language store.');
  const before = store.getState();
  const previous = { localeOverride: before.localeOverride, localeChoice: before.localeChoice };
  let meta = document.querySelector('meta[name="i18n-catalogs"]');
  const created = !meta;
  if (!meta) { meta = document.createElement('meta'); meta.name = 'i18n-catalogs'; document.head.append(meta); }
  const oldCatalogs = meta.getAttribute('data-i18n-catalogs');
  const oldCut = meta.getAttribute('data-i18n-cut');
  // The existing normalizer accepts locales present in this manifest.
  const marker = spec.locale + ':runtime3pzh.runtime3pzh';
  const entries = (oldCatalogs || '').split(',').filter(Boolean);
  if (entries.some(x => x.split(':')[0] === spec.locale)) {
    if (created) meta.remove();
    throw new Error('This page already declares the selected locale. Use its normal language picker.');
  }
  const newCatalogs = [...entries, marker].join(',');
  const cut = oldCut || '';
  const routes = new Map([
    ['/i18n/' + cut + spec.locale + '.json', spec.base],
    ['/i18n/dynamic/' + spec.locale + '.json', spec.dynamic],
  ]);
  let served = 0, restored = false;
  const wrappedFetch = function(input, init) {
    const url = new URL(typeof input === 'string' || input instanceof URL ? input : input.url, location.href);
    const method = (init?.method || (typeof input === 'object' && input?.method) || 'GET').toUpperCase();
    const body = origin === url.protocol + '//' + url.host && method === 'GET' ? routes.get(url.pathname) : undefined;
    if (body !== undefined) {
      served++;
      return Promise.resolve(new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json; charset=utf-8' } }));
    }
    return Reflect.apply(originalFetch, globalThis, [input, init]);
  };
  const restoreAttribute = (name, value) => value === null ? meta.removeAttribute(name) : meta.setAttribute(name, value);
  // Translate only already-present labels with an exact ID and original text.
  // Never change gates, user content, or other languages.
  const labels = {
  "secret:f6dc44": [
    "Show or hide the project overview",
    "显示或隐藏项目概览"
  ],
  "secret:n9rbum": [
    "Thread messages",
    "线程消息"
  ],
  "secret:nhxyv3": [
    "Reply in thread",
    "在线程中回复"
  ],
  "secret:v72nzk": [
    "Open Context",
    "打开上下文"
  ],
  "secret:19ss3ry": [
    "Project coordinator",
    "项目协调者"
  ],
  "secret:d4vfsb": [
    "Make a plan",
    "制定计划"
  ],
  "secret:17gi0f1": [
    "Write a doc",
    "撰写文档"
  ],
  "secret:12v9u3t": [
    "Coordinator and threads",
    "协调者和线程"
  ],
  "secret:18tvbgu": [
    "Coordinator only",
    "仅协调者"
  ],
  "secret:zmqfpm": [
    "Projects",
    "项目"
  ],
  "secret:nwmz3p": [
    "Project activity",
    "项目动态"
  ],
  "secret:11nuc2b": [
    "Resolved",
    "已解决"
  ],
  "secret:gp7zdw": [
    "Starting a thread",
    "正在启动线程"
  ],
  "secret:1kwjb34": [
    "Try again",
    "重试"
  ],
  "secret:9v23xd": [
    "Try again",
    "重试"
  ],
  "secret:1unkfwf": [
    "Allow for this thread",
    "允许此线程"
  ],
  "secret:17lw33w": [
    "Allow thread",
    "允许线程"
  ],
  "secret:12dsoea": [
    "Threads",
    "线程"
  ],
  "secret:e3u2i": [
    "Threads",
    "线程"
  ],
  "secret:wvavok": [
    "Search Context",
    "搜索上下文"
  ],
  "secret:1yznwl4": [
    "Search threads",
    "搜索线程"
  ],
  "secret:1bp23a4": [
    "Search Context",
    "搜索上下文"
  ],
  "secret:wjz3nd": [
    "View thread",
    "查看线程"
  ],
  "secret:1f9k5zj": [
    "Untitled thread",
    "未命名线程"
  ],
  "secret:195wzn1": [
    "Resolved",
    "已解决"
  ],
  "secret:1aocaze": [
    "Threads",
    "线程"
  ],
  "secret:1aobyap": [
    "All threads",
    "全部线程"
  ],
  "secret:qc91g3": [
    "Your threads",
    "你的线程"
  ],
  "secret:6knwtv": [
    "Selected threads",
    "已选线程"
  ],
  "secret:57dla0": [
    "No threads yet",
    "暂无线程"
  ],
  "secret:9bkn7h": [
    "Thread actions",
    "线程操作"
  ],
  "secret:utc96i": [
    "Resolved",
    "已解决"
  ],
  "secret:1e2u4tl": [
    "Open",
    "打开"
  ],
  "secret:p4yu50": [
    "Open Context",
    "打开上下文"
  ],
  "secret:1nzvj7u": [
    "Working in the project",
    "正在项目中工作"
  ],
  "secret:13httqb": [
    "Work locally",
    "在本机工作"
  ],
  "secret:2u3y8l": [
    "Untitled thread",
    "未命名线程"
  ],
  "secret:1djq1le": [
    "No threads yet. Ask for some work and it will show up here.",
    "还没有线程。交给 Claude 一项任务，线程就会在这里显示。"
  ],
  "secret:3r63x2": [
    "No threads yet.",
    "暂无线程。"
  ],
  "secret:15g9rl8": [
    "Untitled thread",
    "未命名线程"
  ],
  "secret:1c1gx4r": [
    "Untitled thread",
    "未命名线程"
  ],
  "secret:1yyg7w1": [
    "View thread",
    "查看线程"
  ],
  "secret:bl396q": [
    "Context",
    "上下文"
  ],
  "secret:1ps6tyd": [
    "View options",
    "查看选项"
  ],
  "secret:1ps6a1w": [
    "List",
    "列表"
  ],
  "secret:1psavdw": [
    "Sort by",
    "排序方式"
  ],
  "secret:gkiqk8": [
    "Name",
    "名称"
  ],
  "secret:gkccuz": [
    "Date modified",
    "修改日期"
  ],
  "secret:aeutr7": [
    "Files",
    "文件"
  ],
  "secret:1ubse2t": [
    "Add files",
    "添加文件"
  ],
  "secret:75wgvt": [
    "Instructions",
    "指令"
  ],
  "secret:15x8fdh": [
    "Memory",
    "记忆"
  ],
  "secret:1pguedw": [
    "Project instructions",
    "项目指令"
  ],
  "secret:1mp6eim": [
    "None yet",
    "暂无"
  ],
  "secret:1fo2w7w": [
    "Open in project settings",
    "在项目设置中打开"
  ],
  "secret:1vacssr": [
    "Drop files here to add them.",
    "拖放文件到这里即可添加。"
  ],
  "secret:q17u29": [
    "Nothing yet.",
    "暂无内容。"
  ],
  "secret:716i17": [
    "Resolved",
    "已解决"
  ],
  "secret:i7ev9n": [
    "Rename",
    "重命名"
  ],
  "secret:wh4e2d": [
    "New",
    "新建"
  ],
  "secret:16rl5qc": [
    "Tell Claude how to work in this project.",
    "告诉 Claude 如何在这个项目中工作。"
  ],
  "secret:1jdec50": [
    "Search context",
    "搜索上下文"
  ],
  "secret:7z7j1u": [
    "Drag files in",
    "拖入文件"
  ],
  "secret:7zdv06": [
    "No files yet",
    "暂无文件"
  ],
  "secret:7z66xs": [
    "Claude uses what’s here in every thread.",
    "Claude 会在每个线程中使用这里的内容。"
  ],
  "secret:3kovb3": [
    "Upload files",
    "上传文件"
  ],
  "secret:136drt4": [
    "Projects",
    "项目"
  ],
  "secret:1fo3bpl": [
    "Default model for coordinator",
    "协调者默认模型"
  ],
  "secret:2hok7t": [
    "Default model for threads",
    "线程默认模型"
  ],
  "secret:2qunvt": [
    "Reset active threads to default",
    "将活跃线程重置为默认模型"
  ],
  "secret:17m2pk9": [
    "Switch between coordinator and threads",
    "在协调者和线程之间切换"
  ],
  "secret:71esql": [
    "Move through the thread list",
    "浏览线程列表"
  ],
  "secret:1upog1r": [
    "Open thread from the list",
    "从列表打开线程"
  ],
  "secret:85xqw2": [
    "Leave thread",
    "离开线程"
  ],
  "secret:mdqm71": [
    "Thinking…",
    "思考中…"
  ]
};
  let unsubscribe;
  function refreshLabels(state) {
    if (restored || spec.locale !== 'zh-Hans' || state.messagesLocale !== spec.locale) return;
    let changed;
    for (const [id, [original, translation]] of Object.entries(labels)) {
      if (state.messages[id] === original) (changed ??= {})[id] = translation;
    }
    if (changed) store.setState({messages: {...state.messages, ...changed}});
  }
  const control = {
    locale: spec.locale,
    nextLaunchAutomatic: false,
    status() { const s = store.getState(); return { locale: spec.locale, messagesLocale: s.messagesLocale, catalogSha256: spec.catalogSha256, catalogRequestsServed: served, restored, nextLaunchAutomatic: false }; },
    restore() {
      if (restored) return;
      restored = true;
      unsubscribe?.();
      if (globalThis.fetch === wrappedFetch) globalThis.fetch = originalFetch;
      if (meta.getAttribute('data-i18n-catalogs') === newCatalogs) {
        if (created) meta.remove();
        else { restoreAttribute('data-i18n-catalogs', oldCatalogs); restoreAttribute('data-i18n-cut', oldCut); }
      }
      store.getState().setLocaleOverride(previous.localeOverride);
      store.setState({ localeChoice: previous.localeChoice });
      if (globalThis.claudeChineseRuntime === control) delete globalThis.claudeChineseRuntime;
    },
  };
  meta.setAttribute('data-i18n-catalogs', newCatalogs);
  globalThis.fetch = wrappedFetch;
  globalThis.claudeChineseRuntime = control;
  try { unsubscribe = store.subscribe?.(refreshLabels); store.getState().setLocaleOverride(spec.locale); refreshLabels(store.getState()); }
  catch (error) { control.restore(); throw error; }
  return control.status();
}

export function runtimeSpec(source, catalogDirectory, locale) {
  localeValue(locale);
  const archive = path.join(source, 'Contents', 'Resources', 'ion-dist.asar');
  if (fs.existsSync(archive)) {
    const files = readAsar(archive);
    const runtimes = [...files].filter(([name, bytes]) => name.endsWith('.js') && bytes.includes('"spa:locale"') && bytes.includes('meta[name="i18n-catalogs"]'));
    if (runtimes.length !== 1) throw new Error('Unsupported archived frontend: expected one locale runtime.');
    const [name, bytes] = runtimes[0];
    const text = bytes.toString('utf8');
    const stores = [...text.matchAll(/var ([$\w]+)=[$\w]+\(\(e,t\)=>\(\{messages:\{\},messagesLocale:null,gates:\[\]/g)];
    if (stores.length !== 1) throw new Error('Unsupported language-store export. No snippet generated.');
    // 20.x keeps English defaults inline. Use the bundled translations as
    // ID/ICU schemas only. Missing entries fall through to the UI defaults.
    const inline = !files.has('i18n/en-US.json');
    const reference = inline ? 'i18n/ja-JP.json' : 'i18n/en-US.json';
    if (!files.has(reference) || !files.has('i18n/dynamic/en-US.json') ||
        (inline && !files.has('i18n/fr-FR.json'))) throw new Error('Unsupported archived translation catalogs.');
    const english = parseCatalog(files.get(reference));
    const dynamicEnglish = parseCatalog(files.get('i18n/dynamic/en-US.json'));
    const base = bestCatalog(catalogDirectory, locale, 'base', english);
    const dynamic = bestCatalog(catalogDirectory, locale, 'dynamic', dynamicEnglish);
    if (!base || !dynamic || base.coverage < 0.95) throw new Error(`Missing compatible ${locale} base/dynamic catalogs. Import official resources first. Minimum base coverage is 95%.`);
    if (inline) {
      const other = parseCatalog(files.get('i18n/fr-FR.json'));
      if (base.total < 1000 || Object.keys(other).length !== base.total ||
          Object.keys(english).some(key => !Object.hasOwn(other, key)))
        throw new Error('Bundled translation catalogs disagree.');
      for (const key of [...base.fallback, ...base.mismatches]) delete base.messages[key];
      const checked = mergeCatalog(other, base.messages);
      if (checked.coverage < 0.95) throw new Error('Insufficient compatible translations.');
      for (const key of checked.mismatches) delete base.messages[key];
    }
    return { locale, runtimeUrl: '/' + name, runtimeSha256: sha256(bytes), storeExport: localNamedExport(text, stores[0][1]), base: base.messages, dynamic: dynamic.messages };
  }
  const prepared = plan(source, catalogDirectory, locale);
  const runtime = discoverPatchTargets(prepared.application.resources).runtime;
  if (sha256(Buffer.from(runtime.text)) !== prepared.sourceHashes[runtime.relative]) throw new Error('Language runtime changed during planning.');
  const stores = [...runtime.text.matchAll(/var ([$\w]+)=[$\w]+\(\(e,t\)=>\(\{messages:\{\},messagesLocale:null,gates:\[\]/g)];
  if (stores.length !== 1) throw new Error('Unsupported language-store export. No snippet generated.');
  const storeExport = localNamedExport(runtime.text, stores[0][1]);
  const catalogs = prepared.catalogs[locale];
  return {
    locale, runtimeUrl: '/' + runtime.relative.replaceAll('\\', '/').replace(/^ion-dist\//, ''),
    runtimeSha256: sha256(Buffer.from(runtime.text)), storeExport,
    base: catalogs.base.messages, dynamic: catalogs.dynamic.messages,
  };
}

export function buildRuntimeLocalization(source, catalogDirectory, locale, output) {
  const spec = runtimeSpec(source, catalogDirectory, locale);
  const snippet = '/* Manual runtime language experiment; no automatic next-launch installation. */\n' +
    '(' + activateRuntimeCatalog.toString() + ')(' + JSON.stringify(spec) + ').then(console.info, console.error);\n';
  const specJSON = JSON.stringify(spec);
  const specOutput = output + '.spec.json', pickerOutput = output + '.picker.js';
  // The small console script selects local data through the browser file picker.
  // It never evaluates file contents or needs a network/CSP exception.
  const picker = `(async () => {
    if (location.protocol + '//' + location.host !== 'app://localhost') throw new Error('Open Claude DevTools first.');
    const file = await new Promise((resolve, reject) => {
      const input = document.createElement('input'); input.type = 'file'; input.accept = '.json';
      input.oncancel = () => reject(new Error('Cancelled.'));
      input.onchange = () => input.files[0] ? resolve(input.files[0]) : reject(new Error('No file selected.'));
      input.click();
    });
    const bytes = await file.arrayBuffer();
    const hash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map(x => x.toString(16).padStart(2, '0')).join('');
    if (hash !== ${JSON.stringify(sha256(Buffer.from(specJSON)))}) throw new Error('Select the matching generated .spec.json file.');
    return (${activateRuntimeCatalog.toString()})(JSON.parse(new TextDecoder().decode(bytes)));
  })().then(console.info, console.error);\n`;
  const successMarker = 'CLAUDE_ZH_APPLIED_' + randomUUID().replaceAll('-', '');
  const automationOutput = output + '.automation.js', manifestOutput = output + '.automation.json';
  const catalogSha256 = sha256(Buffer.from(specJSON));
  const automation = runtimePickerAutomationSource(spec.locale, catalogSha256, successMarker);
  const manifest = { version: 2, sourceExecutable: path.resolve(source, 'Claude.exe'), locale,
    payload: path.resolve(automationOutput), payloadSha256: sha256(Buffer.from(automation)), successMarker,
    catalogFile: path.resolve(specOutput), catalogSha256 };
  const artifacts = [[output, snippet], [specOutput, specJSON], [pickerOutput, picker],
    [automationOutput, automation], [manifestOutput, JSON.stringify(manifest, null, 2)]];
  if (artifacts.some(([file]) => fs.existsSync(file))) throw new Error('Output already exists. Choose a new output filename.');
  const created = [];
  try { for (const [file, data] of artifacts) { fs.writeFileSync(file, data, { flag: 'wx' }); created.push(file); } }
  catch (error) { for (const file of created) fs.unlinkSync(file); throw error; }
  return { output: path.resolve(output), specOutput: path.resolve(specOutput), pickerOutput: path.resolve(pickerOutput),
    automationManifest: path.resolve(manifestOutput), locale, runtimeUrl: spec.runtimeUrl, runtimeSha256: spec.runtimeSha256,
    storeExport: spec.storeExport, baseMessages: Object.keys(spec.base).length, dynamicMessages: Object.keys(spec.dynamic).length,
    automaticNextLaunch: false, originalApplicationModified: false, originalProfileModifiedByBuilder: false };
}

export function runtimeAutomationSource(spec, successMarker) {
  if (!/^CLAUDE_ZH_APPLIED_[a-f0-9]{32}$/.test(successMarker)) throw new Error('Invalid automation acknowledgement marker.');
  return `(async () => {
    if (location.protocol + '//' + location.host !== 'app://localhost') throw new Error('Wrong frontend.');
    const desired = ${JSON.stringify(spec.locale)};
    if (globalThis.claudeChineseRuntime && globalThis.claudeChineseRuntime.locale !== desired) throw new Error('Restore the previous language experiment first.');
    if (!globalThis.claudeChineseRuntime) await (${activateRuntimeCatalog.toString()})(${JSON.stringify(spec)});
    const deadline = Date.now() + 15000;
    while (Date.now() < deadline) {
      const state = globalThis.claudeChineseRuntime.status();
      if (state.messagesLocale === desired && state.catalogRequestsServed >= 2 && !state.restored) {
        console.info(${JSON.stringify(successMarker)}); return;
      }
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    throw new Error('Chinese catalog application was not acknowledged.');
  })().catch(error => console.error('CLAUDE_ZH_AUTOMATION_FAILED', error.message));\n`;
}

export function runtimePickerAutomationSource(locale, catalogSha256, successMarker) {
  localeValue(locale);
  if (!/^[a-f0-9]{64}$/.test(catalogSha256) || !/^CLAUDE_ZH_APPLIED_[a-f0-9]{32}$/.test(successMarker)) throw new Error('Invalid picker payload identity.');
  // This known function contains only whole-line comments. Keep the console
  // command on one short logical line so editor virtualization cannot hide data.
  const activate = activateRuntimeCatalog.toString().split(/\r?\n/).filter(line => !/^\s*\/\//.test(line)).map(line => line.trim()).join(' ');
  const source = `(async()=>{
    if(location.protocol+'//'+location.host!=='app://localhost')throw new Error('Wrong frontend.');
    const desired=${JSON.stringify(locale)};
    if(globalThis.claudeChineseRuntime&&globalThis.claudeChineseRuntime.locale!==desired)throw new Error('Restore the previous language experiment first.');
    const file=await new Promise((resolve,reject)=>{const input=document.createElement('input');input.type='file';input.accept='.json';input.oncancel=()=>reject(new Error('Cancelled.'));input.onchange=()=>input.files[0]?resolve(input.files[0]):reject(new Error('No file selected.'));input.click();});
    const bytes=await file.arrayBuffer();
    const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');
    if(hash!==${JSON.stringify(catalogSha256)})throw new Error('Catalog file changed.');
    const spec=JSON.parse(new TextDecoder().decode(bytes));
    if(spec.locale!==desired)throw new Error('Wrong catalog locale.');
    if(!globalThis.claudeChineseRuntime)await (${activate})(spec);
    const deadline=Date.now()+15000;
    while(Date.now()<deadline){const s=globalThis.claudeChineseRuntime.status();if(s.messagesLocale===desired&&s.catalogRequestsServed>=2&&!s.restored){console.info(${JSON.stringify(successMarker)});return;}await new Promise(resolve=>setTimeout(resolve,100));}
    throw new Error('Chinese catalog application was not acknowledged.');
  })().catch(error=>console.error('CLAUDE_ZH_AUTOMATION_FAILED',error.message));`;
  return source.split('\n').map(line => line.trim()).join(' ') + '\n';
}
