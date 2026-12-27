const scope = new URL(self.registration.scope);
const entryUrl = new URL("index.html", scope);
const adventureDir = new URL("sky/", scope);
const adventureEntry = new URL("index.html", adventureDir);
const manifestUrl = new URL("offline-assets.json", scope);
const stateUrl = new URL("__soundframe_offline__/current", scope);
const stateCacheName = "soundframe-offline-state:" + scope.pathname;
const snapshotPrefix = "soundframe-offline-assets:" + scope.pathname + ":";
const fetchOptions = {
  cache: "no-store",
  credentials: "same-origin",
  redirect: "error"
};

let cachingTask = null;
let latestProgress = null;
const listeners = new Set();

self.addEventListener("install", event => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", event => {
  event.waitUntil(self.clients.claim());
});

function belongsToScope(url) {
  return url.origin === scope.origin && url.pathname.startsWith(scope.pathname);
}

async function snapshotState() {
  const response = await caches.match(stateUrl.href, { cacheName: stateCacheName });
  if (!response) return null;

  try {
    const state = await response.json();
    if (typeof state?.version !== "string" ||
        typeof state.cacheName !== "string" ||
        !state.cacheName.startsWith(snapshotPrefix) ||
        !Number.isSafeInteger(state.total) ||
        state.total < 1) return null;
    return state;
  } catch {
    return null;
  }
}

function hasAppMarker(html) {
  const meta = html.match(/<meta\b[^>]*>/gi) || [];
  return meta.some(tag => /\sname\s*=\s*(?:"soundframe-app"|'soundframe-app'|soundframe-app(?=[\s/>]))/i.test(tag));
}

async function matchedApp(cacheName) {
  const response = await caches.match(entryUrl.href, { cacheName });
  if (!response || !hasAppMarker(await response.clone().text())) return null;
  return response;
}

async function completeSnapshot(state) {
  if (!state || !await caches.has(state.cacheName)) return false;
  const cache = await caches.open(state.cacheName);
  const keys = await cache.keys();
  return keys.length === state.total && Boolean(await matchedApp(state.cacheName));
}

async function readManifest() {
  const response = await fetch(manifestUrl.href, fetchOptions);
  if (response.status !== 200) throw new Error("Offline asset list unavailable");

  const { version, assets } = await response.json();
  if (typeof version !== "string" || !version.trim() || version.length > 128 || !Array.isArray(assets)) {
    throw new Error("Invalid offline asset list");
  }

  const urls = new Set();
  for (const asset of assets) {
    if (typeof asset !== "string" || !asset.trim()) throw new Error("Invalid offline asset");
    const url = new URL(asset, scope);
    if (!belongsToScope(url) || url.hash || url.username || url.password ||
        url.pathname === stateUrl.pathname || url.href === scope.href) {
      throw new Error("Invalid offline asset origin or path");
    }
    urls.add(url.href);
  }
  if (!urls.has(entryUrl.href)) throw new Error("Offline application missing");
  urls.delete(entryUrl.href);
  return { version, assets: [entryUrl.href, ...urls] };
}

async function fetchAsset(url) {
  const isEntry = url === entryUrl.href;
  // The root URL is canonical on hosts that redirect /index.html.
  const canonical = url === adventureEntry.href ? adventureDir.href : url;
  const response = await fetch(isEntry ? scope.href : canonical, fetchOptions);
  if (response.status !== 200 || response.type === "opaque") throw new Error("Offline asset unavailable");

  const html = /^text\/html(?:\s*;|$)/i.test(response.headers.get("Content-Type") || "");
  if (isEntry) {
    if (!html || !hasAppMarker(await response.clone().text())) throw new Error("Offline application missing marker");
  } else if (url === adventureEntry.href) {
    if (!html || !(await response.clone().text()).includes('id="playfield"')) throw new Error("Sky scene unavailable");
  } else if (html) {
    throw new Error("Received a page in place of an offline asset");
  }
  return response;
}

function announce(port, message) {
  try {
    port.postMessage(message);
  } catch {
    listeners.delete(port);
  }
}

function progress(loaded, total) {
  latestProgress = { status: "progress", loaded, total };
  for (const port of listeners) announce(port, latestProgress);
}

async function populate(cache, assets) {
  let next = 0;
  let loaded = 0;
  let failure;

  const shell = assets[0];
  await cache.put(shell, await fetchAsset(shell));
  progress(++loaded, assets.length);
  next = 1;

  const workers = Array.from({ length: Math.min(6, assets.length - 1) }, async () => {
    while (!failure && next < assets.length) {
      const url = assets[next++];
      try {
        await cache.put(url, await fetchAsset(url));
        progress(++loaded, assets.length);
      } catch (error) {
        failure ||= error;
      }
    }
  });
  // Finish in-flight puts before the caller can discard a failed snapshot.
  await Promise.all(workers);
  if (failure) throw failure;
}

async function discardObsoleteSnapshots(keep) {
  const expired = Date.now() - 2 * 60 * 60 * 1000;
  for (const name of await caches.keys()) {
    if (name === keep.cacheName || !name.startsWith(snapshotPrefix)) continue;
    const recordedAt = Number(name.slice(snapshotPrefix.length).split(":")[0]);
    if (recordedAt > 0 && recordedAt < expired) await caches.delete(name);
  }
}

async function installOffline() {
  const manifest = await readManifest();
  const previous = await snapshotState();
  if (previous?.version === manifest.version && previous.total === manifest.assets.length &&
      await completeSnapshot(previous)) return;

  // A unique staging cache stays invisible to fetch handlers until the state changes.
  const cacheName = snapshotPrefix + Date.now() + ":" + Math.random().toString(36).slice(2);
  const state = { cacheName, version: manifest.version, total: manifest.assets.length };
  progress(0, state.total);
  try {
    const cache = await caches.open(cacheName);
    await populate(cache, manifest.assets);
    const latest = await readManifest();
    if (latest.version !== manifest.version || latest.assets.length !== manifest.assets.length ||
        latest.assets.some((url, index) => url !== manifest.assets[index])) {
      throw new Error("Offline asset list changed during download");
    }
    const stateCache = await caches.open(stateCacheName);
    await stateCache.put(stateUrl.href, new Response(JSON.stringify(state), {
      headers: { "Content-Type": "application/json" }
    }));
  } catch (error) {
    await caches.delete(cacheName).catch(() => {});
    throw error;
  }

  await discardObsoleteSnapshots(state).catch(() => {});
}

function startOffline(port) {
  listeners.add(port);
  if (cachingTask) {
    if (latestProgress) announce(port, latestProgress);
    return cachingTask;
  }

  cachingTask = installOffline().then(
    () => ({ status: "ready" }),
    () => ({ status: "error" })
  ).then(message => {
    for (const listener of listeners) announce(listener, message);
    listeners.clear();
    latestProgress = null;
    cachingTask = null;
  });
  return cachingTask;
}

self.addEventListener("message", event => {
  const port = event.ports[0];
  if (!port) return;
  const command = typeof event.data === "string" ? event.data : event.data?.type;
  if (command === "SOUNDFRAME_CACHE_OFFLINE") {
    event.waitUntil(startOffline(port));
  } else if (command === "SOUNDFRAME_OFFLINE_STATUS") {
    event.waitUntil((async () => {
      const state = await snapshotState();
      if (!await completeSnapshot(state)) return announce(port, {status: "empty"});
      const manifest = await readManifest().catch(() => null);
      announce(port, {status: manifest && manifest.version !== state.version ? "update" : "ready"});
    })().catch(() => announce(port, {status: "empty"})));
  }
});

function audioRange(request) {
  return new URL(request.url).pathname.toLowerCase().endsWith(".mp3") && request.headers.get("Range");
}

async function rangedAudio(response, range) {
  const bytes = await response.arrayBuffer();
  const total = bytes.byteLength;
  const headers = new Headers(response.headers);
  headers.delete("Content-Encoding");
  headers.delete("Content-Range");
  headers.delete("Transfer-Encoding");
  headers.set("Accept-Ranges", "bytes");
  headers.set("Content-Type", "audio/mpeg");

  const match = /^bytes\s*=\s*(\d*)-(\d*)$/i.exec(range.trim());
  let start;
  let end;
  if (match?.[1]) {
    start = Number(match[1]);
    end = match[2] ? Math.min(Number(match[2]), total - 1) : total - 1;
  } else if (match?.[2] && Number(match[2]) > 0) {
    start = Math.max(total - Number(match[2]), 0);
    end = total - 1;
  }

  if (start === undefined || start >= total || start > end) {
    headers.set("Content-Range", "bytes */" + total);
    headers.set("Content-Length", "0");
    return new Response(null, { status: 416, headers });
  }

  headers.set("Content-Range", "bytes " + start + "-" + end + "/" + total);
  headers.set("Content-Length", String(end - start + 1));
  return new Response(bytes.slice(start, end + 1), { status: 206, headers });
}

async function preferNetwork(request, isEntry) {
  try {
    // Navigation's manual redirect mode preserves real sign-in redirects.
    // Keep all real HTTP responses, including 401, 403, and redirects.
    return await fetch(request);
  } catch (error) {
    const state = await snapshotState();
    if (!state) throw error;
    if (isEntry) {
      const shell = await matchedApp(state.cacheName);
      if (shell) return shell;
    } else {
      const target = request.url === adventureDir.href ? adventureEntry.href : request.url;
      const response = await caches.match(target, { cacheName: state.cacheName });
      if (response) {
        const range = audioRange(request);
        return range ? rangedAudio(response, range) : response;
      }
    }
    throw error;
  }
}

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (!belongsToScope(url)) return;

  const isEntry = request.mode === "navigate" &&
    (url.pathname === scope.pathname || url.pathname === entryUrl.pathname);
  if (request.mode === "navigate" && !isEntry && ![adventureEntry.pathname, adventureDir.pathname].includes(url.pathname)) return;

  event.respondWith(preferNetwork(request, isEntry));
});
