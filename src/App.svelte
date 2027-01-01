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

<div class="app-frame">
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

  <footer class="app-footer no-print">
    <span>
      <strong>DocketKit</strong> · 100% client-side BYOK legal research, discovery &amp; drafting toolkit —
      <strong>NOT legal advice</strong> or an attorney–client relationship. Independently verify all citations &amp; deadlines.
    </span>
    <span class="footer-links">
      <button type="button" class="foot-btn" onclick={() => (appState.consentModalOpen = true)}>
        Legal Notice &amp; Terms
      </button>
      <span aria-hidden="true">·</span>
      <span>50-State + Federal Public-Domain Reference</span>
      <span aria-hidden="true">·</span>
      <span>Apache-2.0 License</span>
    </span>
  </footer>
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
  }

  .app-footer {
    border-top: 1px solid var(--border-subtle);
    background: var(--bg-surface);
    padding: 10px 16px;
    font-size: 0.76rem;
    color: var(--text-muted);
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px 16px;
  }

  .footer-links {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }

  .foot-btn {
    border: none;
    background: transparent;
    padding: 0;
    color: var(--brand);
    font-weight: 700;
    text-decoration: underline;
    cursor: pointer;
    font-size: inherit;
  }
</style>
