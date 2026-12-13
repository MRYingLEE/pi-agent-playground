import { InMemoryCredentialStore } from '@earendil-works/pi-ai';
import {
  createAgentSession as createPiAgentSession,
  createExtensionRuntime,
  ModelRuntime,
  SessionManager,
  SettingsManager
} from '@earendil-works/pi-coding-agent';

export * from '@earendil-works/pi-coding-agent';
export { InMemoryCredentialStore } from '@earendil-works/pi-ai';

const DEFAULT_CWD = '/drive/pi-sdk';
const DEFAULT_AGENT_DIR = '/.pi/agent';

function emptyResourceLoader() {
  return {
    getExtensions: () => ({
      extensions: [],
      errors: [],
      runtime: createExtensionRuntime()
    }),
    getSkills: () => ({ skills: [], diagnostics: [] }),
    getPrompts: () => ({ prompts: [], diagnostics: [] }),
    getThemes: () => ({ themes: [], diagnostics: [] }),
    getAgentsFiles: () => ({ agentsFiles: [] }),
    getSystemPrompt: () => undefined,
    getSystemPromptSource: () => undefined,
    getAppendSystemPrompt: () => [],
    getAppendSystemPromptSources: () => [],
    extendResources: () => {},
    reload: async () => {}
  };
}

export async function createAgentSession(options = {}) {
  const cwd = options.cwd ?? DEFAULT_CWD;
  const selectsTools =
    options.tools !== undefined || options.noTools !== undefined;
  return createPiAgentSession({
    ...options,
    cwd,
    agentDir: options.agentDir ?? DEFAULT_AGENT_DIR,
    modelRuntime:
      options.modelRuntime ??
      (await ModelRuntime.create({
        credentials: new InMemoryCredentialStore(),
        modelsPath: null
      })),
    settingsManager: options.settingsManager ?? SettingsManager.inMemory(),
    sessionManager: options.sessionManager ?? SessionManager.inMemory(cwd),
    resourceLoader: options.resourceLoader ?? emptyResourceLoader(),
    noTools: selectsTools ? options.noTools : 'builtin'
  });
}
