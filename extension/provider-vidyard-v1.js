// provider profile: vidyard-v1
// Contract: docs/reference/media-provider-profile-contract.md
// Vidyard. Player uuids are 22 characters. https://play.vidyard.com/player/<uuid>.json lists each
// chapter's MP4 renditions and HLS playlists (both URLs are signed). Access-code / email-gated
// players report login-required.
(function () {
  const root = typeof globalThis !== "undefined" ? globalThis : self;
  const R = root.SerpProviderRuntime;
  if (!R) return;

  const PATTERNS = [
    /^https?:\/\/play\.vidyard\.com\/(?:player\/|embed\/v4\?uuid=)?([A-Za-z0-9]{22})(?:\.(?:html|jpg|json|js))?(?:[/?#]|$)/i,
    /^https?:\/\/(?:share|video|[a-z0-9-]+)\.vidyard\.com\/watch\/([A-Za-z0-9]{22})(?:[/?#]|$)/i,
  ];

  R.register({
    id: "vidyard-v1",
    provider: "vidyard",
    version: 1,
    detect({ urls, pageUrl, document }) {
      const refs = [];
      const add = (uuid) => {
        if (uuid && !refs.some((ref) => ref.mediaId === uuid)) {
          refs.push({ mediaId: uuid, embedUrl: `https://play.vidyard.com/${uuid}.html`, pageUrl, data: {} });
        }
      };
      for (const url of urls) {
        for (const pattern of PATTERNS) {
          const match = url.match(pattern);
          if (match) add(match[1]);
        }
      }
      if (document && document.querySelectorAll) {
        try {
          document.querySelectorAll("img.vidyard-player-embed[data-uuid], [data-vidyard-uuid]").forEach((node) => {
            const uuid = node.getAttribute("data-uuid") || node.getAttribute("data-vidyard-uuid") || "";
            if (/^[A-Za-z0-9]{22}$/.test(uuid)) add(uuid);
          });
        } catch {}
      }
      return refs;
    },
    async resolve(ref, helpers) {
      const json = await helpers.fetchJson(`https://play.vidyard.com/player/${ref.mediaId}.json`, { referer: ref.pageUrl });
      const payload = (json && json.payload) || {};
      if (payload.hasAccessCodes) throw helpers.providerError(helpers.REASONS.login, "Vidyard player needs an access code");
      const chapters = Array.isArray(payload.chapters) ? payload.chapters : [];
      if (!chapters.length) throw helpers.providerError(helpers.REASONS.notFound, "Vidyard player has no videos");
      const assets = [];
      for (const chapter of chapters.slice(0, 1)) {
        const sources = chapter.sources || {};
        const title = chapter.name || payload.name || "";
        const durationSec = Number(chapter.seconds) || null;
        for (const source of Array.isArray(sources.mp4) ? sources.mp4 : []) {
          if (!source || !source.url) continue;
          const height = Number(String(source.profile || "").replace(/\D/g, "")) || (/full_hd/.test(source.url) ? 1080 : (/\/hd\.mp4/.test(source.url) ? 720 : (/\/sd\.mp4/.test(source.url) ? 360 : null)));
          assets.push({ url: source.url, delivery: "progressive", height, title, durationSec, mediaId: chapter.videoUuid || ref.mediaId, refererUrl: "https://play.vidyard.com/", requirements: { referer: true }, signed: true });
        }
        if (!assets.length) {
          const hls = (Array.isArray(sources.hls) ? sources.hls : []).find((source) => source && source.url);
          if (hls) assets.push({ url: hls.url, delivery: "hls", title, durationSec, mediaId: chapter.videoUuid || ref.mediaId, refererUrl: "https://play.vidyard.com/", requirements: { referer: true }, inlinePlaylist: true, signed: true });
        }
      }
      return assets;
    },
  });
})();
