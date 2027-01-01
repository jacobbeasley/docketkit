<script lang="ts">
  import { onMount } from 'svelte';
  import ConsentModal from './components/ConsentModal.svelte';
  import Header from './components/Header.svelte';
  import QuickStartModal from './components/QuickStartModal.svelte';
  import SettingsModal from './components/SettingsModal.svelte';
  import LibraryWorkspace from './components/library/LibraryWorkspace.svelte';
  import ProjectsWorkspace from './components/projects/ProjectsWorkspace.svelte';
  import LegalWorkspace from './components/workspace/LegalWorkspace.svelte';
  import { checkBrowserAiAvailability } from './lib/ai/providers/browserAi';
  import { probeWebGPUCapability } from './lib/ai/providers/webllmHardware';
  import { appState } from './lib/stores/appState.svelte';
  import { mcpStore } from './lib/stores/mcp.svelte';
  import { projectsStore } from './lib/stores/projects.svelte';
  import { sessionsStore } from './lib/stores/sessions.svelte';
  import { settingsStore } from './lib/stores/settings.svelte';

  onMount(async () => {
    const [browserStatus, webgpuCap] = await Promise.all([
      checkBrowserAiAvailability(),
      probeWebGPUCapability(),
      projectsStore.hydrateVault(),
      mcpStore.hydrateEnabledServers()
    ]);
    settingsStore.setBrowserAiStatus(browserStatus);
    settingsStore.setWebGPUCapability(webgpuCap);

    // Ensure the initial active session is bound to the active project if unassigned and empty
    const activeSess = sessionsStore.activeSession;
    if (!activeSess.projectId && activeSess.messages.length === 0 && projectsStore.activeProject) {
      sessionsStore.assignSessionProject(activeSess.id, projectsStore.activeProject.id);
    }
  });

  // Only enforce blocking Consent Gate on the AI Workspace tab (Library & Projects remain accessible)
  let needsBlockingConsent = $derived(
    appState.activeTab === 'workspace' && !appState.hasValidConsent
  );
</script>

<a href="#main-content" class="skip-link">Skip to main content</a>

<div class="sr-only" role="status" aria-live="polite" aria-atomic="true">
  {appState.statusAnnouncement}
</div>

<div class={['app-frame', appState.activeTab === 'workspace' && 'workspace-viewport']}>
  <Header />

  <main
    id="main-content"
    class={['app-main', appState.activeTab === 'workspace' && 'workspace-fullbleed']}
    tabindex="-1"
  >
    {#if appState.activeTab === 'workspace'}
      <LegalWorkspace />
    {:else if appState.activeTab === 'projects'}
      <ProjectsWorkspace />
    {:else}
      <LibraryWorkspace />
    {/if}
  </main>
</div>

{#if needsBlockingConsent}
  <ConsentModal blocking={true} />
{:else if appState.consentModalOpen}
  <ConsentModal blocking={false} onClose={() => (appState.consentModalOpen = false)} />
{/if}

{#if appState.settingsModalOpen}
  <SettingsModal
    initialTab={appState.settingsModalTab}
    onClose={() => (appState.settingsModalOpen = false)}
  />
{/if}

{#if appState.quickStartOpen && !needsBlockingConsent}
  <QuickStartModal />
{/if}

<style>
  .app-frame {
    min-height: 100dvh;
    display: flex;
    flex-direction: column;
  }

  .app-frame.workspace-viewport {
    height: 100dvh;
    overflow: hidden;
  }

  .app-main {
    flex: 1;
    width: 100%;
    max-width: 1480px;
    margin: 0 auto;
    padding: 14px 20px;
    min-width: 0;
  }

  .app-main.workspace-fullbleed {
    max-width: none;
    padding: 0;
    display: flex;
    flex-direction: column;
    min-height: 0;
    overflow: hidden;
  }
</style>
