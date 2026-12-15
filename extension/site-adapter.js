// site-adapter.js
// Generated media-provider site adapter for Vidyard.
// Profiles: vidyard-v1. Contract: docs/reference/media-provider-profile-contract.md
(function () {
  const Runtime = globalThis.SerpProviderRuntime;
  if (!Runtime) return;
  const SiteAdapter = Runtime.createSiteAdapter({ profiles: ["vidyard-v1"] });
  try {
    globalThis.SerpSiteAdapter = SiteAdapter;
  } catch {}
})();
