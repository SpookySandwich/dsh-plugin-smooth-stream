// Loaded only by the acceptance runner in its disposable official DSH home.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

assert.match(process.env.DSH_HOME ?? '', /smooth-stream-dsh-qa-/);
const require = createRequire(join(process.env.DSH_QA_MODULES, 'package.json'));
const { LlmAdapter, createUserMessage } = await import(pathToFileURL(require.resolve('@deepseek-ai/dsh-llm')));
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const bashCallId = 'smooth-qa-bash';
const shellTool = process.platform === 'win32' ? 'pwsh' : 'bash';
let image, scenario = 'normal', cancelForQA, bashReplyObserved;
const revealTable = indent => ['| Provider | Context | Input | Output | Region | Notes |', '| --- | --- | --- | --- | --- | --- |',
  '| alpha-east-cloud | 128k tokens | $0.27 per 1M | $1.10 per 1M | us-east-2 | cache hits are billed cheaper |',
  '| beta-west-cloud | 64k tokens | $0.14 per 1M | $0.28 per 1M | eu-west-1 | batch jobs get a fifty percent discount |'].map(line => indent + line).join('\n');
const revealTexts = {
  'reveal-ready': 'SMOOTH_QA_REVEAL_READY',
  // No line break past the default batch sizes: the whole reply is one batch.
  'reveal-single': 'SMOOTH_QA_REVEAL_DONE quick comparison:\n\n' + revealTable(''),
  'reveal-list': 'Setup notes keep the reader oriented before the steps. '.repeat(10) + '\n\n1. Compare the providers.\n\n'
    + revealTable('   ') + '\n\n2. Pick one.\n\n' + 'A closing paragraph ends the reply. '.repeat(8) + '\n\nSMOOTH_QA_REVEAL_DONE',
};
class LocalReply extends LlmAdapter {
  async resolveModel(provider, model) {
    return { provider, id: model, name: 'Offline smooth stream QA', inputModalities: ['text'],
      reasoning: { efforts: [{ id: 'high', name: 'High' }] } };
  }
  async listModels(provider) { return [await this.resolveModel(provider, 'qa-model')]; }
  async *stream(options) {
    if (scenario === 'short') {
      yield { type: 'text-delta', index: 0, text: 'SMOOTH_QA_FOLLOW_READY' };
      yield { type: 'finish', reason: { kind: 'stop' } };
      return;
    }
    if (scenario === 'bash' || scenario === 'agent-shell') {
      const agentMode = scenario === 'agent-shell';
      const result = options.messages.find(message => message.role === 'tool' && message.toolCallId === bashCallId);
      if (result) {
        assert.ok(!result.isError, JSON.stringify(result.content));
        if (agentMode) assert.match(JSON.stringify(result.content), /SMOOTH_QA_BASH_STDOUT/);
        else assert.equal(result.content[0]?.text?.trim(), 'SMOOTH_QA_BASH_STDOUT');
        // Cross the default batch size before the final chunk arrives.
        yield { type: 'text-delta', index: 0, text: '# SMOOTH_QA_BASH_REPLY\n\n'
          + 'Bash printed the expected line in the workspace. The command finished successfully, and the expanded terminal card shows its output. '
          + 'Smooth Stream renders this reply below the card. The conversation keeps both the tool result and the assistant reply in order, so they can be read again when the session is reopened.\n\n'
          + 'The Bash row can be expanded to see the command, working directory, and the output it printed. The last line of this reply arrives separately so the browser can observe the first paragraphs while the turn is still streaming.\n\n' };
        const observation = bashReplyObserved;
        const timeout = setTimeout(() => observation.reject(new Error('Browser did not acknowledge the Bash reply')), 45000);
        try {
          await observation.promise;
        } finally { clearTimeout(timeout); }
        yield { type: 'text-delta', index: 0, text: 'SMOOTH_QA_BASH_DONE' };
        yield { type: 'finish', reason: { kind: 'stop' } };
      } else {
        // Split the marker so its presence in the terminal proves stdout was rendered.
        const command = shellTool === 'pwsh' ? "Write-Output ('SMOOTH_QA_BASH_' + 'STDOUT')" : "printf '%s%s\\n' SMOOTH_QA_BASH_ STDOUT";
        const name = agentMode ? 'run_code' : shellTool;
        const args = JSON.stringify(agentMode ? {
          code: `inspect(await tools.${shellTool}({ command: ${JSON.stringify(command)} }))`,
          description: 'QA native shell',
        } : { command });
        yield { type: 'block-start', index: 0, blockType: 'tool-call' };
        yield { type: 'tool-call-delta', index: 0, id: bashCallId, name, argumentsDelta: args };
        yield { type: 'block-end', index: 0, block: { type: 'tool-call', id: bashCallId, name, arguments: args } };
        yield { type: 'finish', reason: { kind: 'tool-calls' } };
      }
      return;
    }
    if (scenario === 'long') {
      for (let i = 1; i <= 30; i++) {
        yield { type: 'text-delta', index: 0, text: `SMOOTH_QA_LONG_${i}: ` + 'Scroll follow keeps the newest batch in view. '.repeat(8) + '\n\n' };
        await delay(80);
      }
      yield { type: 'text-delta', index: 0, text: 'SMOOTH_QA_LONG_DONE' };
      yield { type: 'finish', reason: { kind: 'stop' } };
      return;
    }
    if (revealTexts[scenario]) {
      const text = revealTexts[scenario];
      for (let i = 0; i < text.length; i += 6) {
        yield { type: 'text-delta', index: 0, text: text.slice(i, i + 6) };
        await delay(25);
      }
      yield { type: 'finish', reason: { kind: 'stop' } };
      return;
    }
    if (scenario !== 'normal') {
      yield { type: 'reasoning-delta', index: 0, text: `SMOOTH_QA_${scenario}_THOUGHT\n` };
      yield { type: 'text-delta', index: 1, text: `# SMOOTH_QA_${scenario}_PARTIAL\n\n` + 'Partial streaming output. '.repeat(30) + '\n\n' };
      await delay(1200);
      if (scenario === 'interrupted') {
        cancelForQA();
        options.signal?.throwIfAborted();
        return;
      }
      throw new Error('SMOOTH_QA_EXPECTED_FAILURE');
    }
    const signatures = process.env.DSH_QA_SIGNATURES === '1';
    if (signatures) {
      // Exercise a prefix, an unfinished envelope, CRLF/LF trimming, and a
      // metadata-only second block through the actual official stream pipeline.
      for (const text of ['<sign', 'ature>metadata.payload', '</signature>\r\n\n']) {
        yield { type: 'reasoning-delta', index: 0, text };
        await delay(350);
      }
    }
    const thought = process.env.DSH_QA_THOUGHT || 'SMOOTH_QA_THOUGHT: one local reasoning block.\n';
    const firstLineEnd = thought.indexOf('\n');
    yield { type: 'reasoning-delta', index: 0, text: thought.slice(0, firstLineEnd) };
    await delay(1200); // Keep the first line unfinished long enough to inspect the summary.
    yield { type: 'reasoning-delta', index: 0, text: thought.slice(firstLineEnd) };
    await delay(1200);
    if (signatures) {
      yield { type: 'reasoning-delta', index: 1, text: '<signature>metadata.only</signature>\n\n' };
      await delay(350);
    }
    const answerIndex = signatures ? 2 : 1;
    yield { type: 'text-delta', index: answerIndex, text: '# SMOOTH_QA_ANSWER\n\n' + 'Paragraph batching works with the official renderer. '.repeat(12) + '\n\n' };
    await delay(600);
    // Five columns take the host renderer's wide-table layout.
    yield { type: 'text-delta', index: answerIndex, text: '```js\nconst answer = 42;\n```\n\n'
      + '| Item | Value | Unit | Owner | Note |\n| --- | --- | --- | --- | --- |\n| QA | 42 | count | plugin | A wide table keeps the host layout |\n\nSMOOTH_QA_DONE' };
    if (process.env.DSH_QA_FILES === '1') yield { type: 'text-delta', index: answerIndex, text: '\n\nSee `smooth-qa.txt` for the saved fixture.' };
    if (process.env.DSH_QA_PATH_IMAGES === '1') yield { type: 'text-delta', index: answerIndex,
      text: `\n\n![SMOOTH_QA_PATH_IMAGE](${join(process.env.DSH_HOME, 'fixture-workspace', 'smooth-qa.png').replaceAll('\\', '/')})` };
    if (image) yield { type: 'block-end', index: answerIndex + 1, block: { type: 'image', attachment: image } };
    await delay(400);
    yield { type: 'finish', reason: { kind: 'stop' } };
  }
}
const bash = process.env.DSH_QA_BASH === '1';
export const inject = ['llm', 'agents', 'sessions', 'sessionQuery', 'sessionTitle', 'workspaceRegistry', 'webServer', 'attachments',
  ...(bash ? ['agentPresets'] : [])];
export async function apply(ctx) {
  ctx.llm.registerAdapter(['qa-local'], new LocalReply());
  if (process.env.DSH_QA_IMAGES === '1') {
    const sharp = require('sharp');
    const data = await sharp({ create: { width: 160, height: 80, channels: 3, background: '#4b8dff' } }).png().toBuffer();
    image = await ctx.attachments.saveImage({ data, mediaType: 'image/png', name: 'smooth-qa.png' });
  }
  const cwd = join(process.env.DSH_HOME, 'fixture-workspace');
  await mkdir(cwd, { recursive: true });
  if (process.env.DSH_QA_PATH_IMAGES === '1') {
    const data = await require('sharp')({ create: { width: 160, height: 80, channels: 3, background: '#4b8dff' } }).png().toBuffer();
    await writeFile(join(cwd, 'smooth-qa.png'), data);
  }
  if (process.env.DSH_QA_FILES === '1') await writeFile(join(cwd, 'smooth-qa.txt'), 'SMOOTH_QA_FILE_CONTENT\n');
  const id = 'session-smooth-qa';
  const exists = (await ctx.sessionQuery.listSessions()).some(record => record.header.id === id);
  const handle = exists
    ? await ctx.agents.resume({ resumeSessionId: id, agentOptions: { provider: 'qa-local', model: 'qa-model' } })
    : await ctx.agents.create({ sessionId: id, meta: { cwd }, agentOptions: { provider: 'qa-local', model: 'qa-model' } });
  ctx.effect(() => () => handle.dispose());
  cancelForQA = () => handle.agent.cancel({ kind: 'user' });
  const reply = async () => {
    handle.agent.followup(createUserMessage({ source: { kind: 'user' }, content: [{ type: 'text', text: 'Offline smooth stream acceptance' }] }));
    await handle.agent.whenIdle();
    if (process.env.DSH_QA_FILES === '1' && scenario === 'normal') {
      // A deterministic delivery event exercises the official Deliverables
      // projection and file-mention service without invoking a remote model.
      handle.agent.session.append('deliverables/presented', {
        turn: ctx.agents.turnBoundaryOf(handle.agent.session).lastTurn,
        callId: 'smooth-qa-present', files: [{ path: join(cwd, 'smooth-qa.txt') }],
      });
    }
    await ctx.sessions.flush(handle.agent.session);
  };
  let workspace;
  if (!exists) {
    ctx.sessionTitle.rename(handle.agent.session, 'Smooth Stream acceptance');
    workspace = await ctx.workspaceRegistry.create(cwd, 'Smooth Stream QA');
    await workspace.attachSession(id);
    await reply();
  }
  // A further session in the workspace, opened by one short turn; run() streams a scenario into it.
  const extraSession = async (sessionId, title, opening, agentPreset) => {
    const known = (await ctx.sessionQuery.listSessions()).some(record => record.header.id === sessionId);
    const agentOptions = { provider: 'qa-local', model: 'qa-model' };
    const setup = agentPreset ? async agentCtx => { await ctx.agentPresets.mount(agentCtx, agentPreset); } : undefined;
    const extra = known
      ? await ctx.agents.resume({ resumeSessionId: sessionId, agentOptions, setup })
      : await ctx.agents.create({ sessionId, meta: { cwd, agentPreset }, agentOptions, setup });
    ctx.effect(() => () => extra.dispose());
    const run = async (kind, text) => {
      scenario = kind;
      try {
        extra.agent.followup(createUserMessage({ source: { kind: 'user' }, content: [{ type: 'text', text }] }));
        await extra.agent.whenIdle();
      } finally { scenario = 'normal'; }
      await ctx.sessions.flush(extra.agent.session);
    };
    if (!known) {
      ctx.sessionTitle.rename(extra.agent.session, title);
      await workspace.attachSession(sessionId);
      await run(opening, 'Short opening turn');
    }
    return run;
  };
  if (process.env.DSH_QA_FOLLOW === '1') {
    const run = await extraSession('session-smooth-follow', 'Smooth Stream follow', 'short');
    ctx.webServer.register({ kind: 'exact', path: '/qa/long', handler: async (_req, res) => {
      await run('long', 'Long streamed reply');
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end('{}');
    } });
  }
  if (bash) {
    let session;
    ctx.webServer.register({ kind: 'exact', path: '/qa/bash', handler: async (req, res) => {
      // Mount the default Agent Mode preset when the host offers it. Older
      // hosts exercise the same shell and reply through the Legacy tool.
      const defaultPreset = ctx.agentPresets.defaultId;
      const agentMode = defaultPreset === 'ptc';
      session ??= extraSession('session-smooth-bash', 'Smooth Stream Bash', 'short', agentMode ? defaultPreset : 'cordis');
      const run = await session;
      if (req.method === 'POST') {
        if (bashReplyObserved) {
          res.writeHead(409).end();
          return;
        }
        bashReplyObserved = Promise.withResolvers();
        try {
          await run(agentMode ? 'agent-shell' : 'bash', `Run a ${shellTool === 'pwsh' ? 'PowerShell' : 'Bash'} command with no description`);
        } finally { bashReplyObserved = undefined; }
      }
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end('{}');
    } });
    ctx.webServer.register({ kind: 'exact', path: '/qa/bash/observed', handler: (req, res) => {
      if (req.method !== 'POST' || !bashReplyObserved) {
        res.writeHead(409).end();
        return;
      }
      bashReplyObserved.resolve();
      res.writeHead(204).end();
    } });
  }
  if (process.env.DSH_QA_REVEAL === '1') {
    const run = await extraSession('session-smooth-reveal', 'Smooth Stream reveal', 'reveal-ready');
    for (const kind of ['single', 'list']) ctx.webServer.register({ kind: 'exact', path: `/qa/reveal-${kind}`, handler: async (_req, res) => {
      await run(`reveal-${kind}`, `Wide table, ${kind}`);
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end('{}');
    } });
  }
  ctx.webServer.register({ kind: 'exact', path: '/qa/followup', handler: async (_req, res) => {
    await reply();
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end('{}');
  } });
  if (process.env.DSH_QA_EDGE_CASES === '1') {
    for (const kind of ['interrupted', 'error']) ctx.webServer.register({ kind: 'exact', path: `/qa/${kind}`, handler: async (_req, res) => {
      scenario = kind;
      try { await reply(); } finally { scenario = 'normal'; }
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end('{}');
    } });
  }
  console.log('Smooth Stream QA ready');
}
