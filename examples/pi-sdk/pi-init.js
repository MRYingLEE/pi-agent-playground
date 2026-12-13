import * as bundle from '../pi-coding-agent/dist/index.js';

const cwd = '/drive/pi-sdk';
const providerId = 'Agnes';
const modelId = 'agnes-3.0-flash';

let pendingText = '';
const process = {
  cwd: () => cwd,
  env: {},
  stdout: {
    write(text) {
      pendingText += String(text);
      const lines = pendingText.split('\n');
      pendingText = lines.pop() ?? '';
      for (const line of lines) {
        console.log(line);
      }
      return true;
    }
  }
};

const modelRuntime = await bundle.ModelRuntime.create({
  credentials: new bundle.InMemoryCredentialStore(),
  modelsPath: null
});

modelRuntime.registerProvider(providerId, {
  name: providerId,
  api: 'openai-completions',
  baseUrl: 'https://apihub.agnes-ai.com/v1',
  headers: {},
  models: [
    {
      id: modelId,
      name: modelId,
      input: ['text'],
      cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
      reasoning: false,
      contextWindow: 128000,
      maxTokens: 16384,
      samplingParams: { temperature: 0.7 }
    }
  ]
});

const model = modelRuntime.getModel(providerId, modelId);
if (!model) {
  throw new Error(`Could not load the Agnes model ${modelId}.`);
}

async function configureAgnes(apiKey) {
  if (typeof apiKey !== 'string' || !apiKey.trim()) {
    throw new Error(
      'An Agnes API key is required to configure model requests.'
    );
  }
  await modelRuntime.setRuntimeApiKey(providerId, apiKey.trim());
  return model;
}

async function configureAgnesFromPrompt() {
  if (modelRuntime.hasConfiguredAuth(providerId)) {
    return model;
  }
  if (typeof globalThis.prompt !== 'function') {
    throw new Error(
      'This browser cannot show a prompt. Call configureAgnes(apiKey) with a runtime-only value instead.'
    );
  }
  const apiKey = globalThis.prompt(
    'Agnes API key (kept in memory only; never saved to the notebook)'
  );
  return configureAgnes(apiKey ?? '');
}

async function createAgentSession(options = {}) {
  return bundle.createAgentSession({
    cwd,
    modelRuntime,
    ...(model ? { model } : {}),
    ...options
  });
}

export default {
  ...bundle,
  modelRuntime,
  configureAgnes,
  configureAgnesFromPrompt,
  createAgentSession,
  process,
  get model() {
    return model;
  }
};
