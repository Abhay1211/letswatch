import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const DEFAULT_TIMEOUT_MS = 10000;
const DEFAULT_CONCURRENCY = 5;
const DEFAULT_RETRIES = 2;
const DEFAULT_RETRY_BASE_MS = 400;
const FAILURE_THRESHOLD = 2;
const USER_AGENT = "Mozilla/5.0 (compatible; LetsWatchLinkChecker/1.0)";

const INCONCLUSIVE_STATUS_CODES = new Set([401, 403, 406, 429, 503]);
const QUALIFYING_STATUS_CODES = new Set([404, 410, 500, 502, 504]);
const HEAD_FALLBACK_CODES = new Set([403, 405, 501]);

export function canonicalizeUrl(rawUrl) {
  if (typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  const hasScheme = /^[a-z][a-z0-9+.-]*:/i.test(trimmed);
  if (hasScheme && !/^https?:\/\//i.test(trimmed)) {
    return null;
  }

  try {
    const parsed = new URL(hasScheme ? trimmed : `https://${trimmed}`);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
    if (!host || !host.includes(".")) {
      return null;
    }

    const isDefaultPort =
      !parsed.port ||
      (parsed.protocol === "http:" && parsed.port === "80") ||
      (parsed.protocol === "https:" && parsed.port === "443");
    const portSuffix = isDefaultPort ? "" : `:${parsed.port}`;
    const cleanPath = parsed.pathname.replace(/\/+$/, "");

    const sortedParams = [...parsed.searchParams.entries()].sort(
      ([aKey, aVal], [bKey, bVal]) =>
        aKey === bKey ? aVal.localeCompare(bVal) : aKey.localeCompare(bVal)
    );
    const query =
      sortedParams.length > 0
        ? `?${new URLSearchParams(sortedParams).toString()}`
        : "";

    return {
      fetchUrl: parsed.toString(),
      canonicalKey: `${host}${portSuffix}${cleanPath}${query}`,
    };
  } catch {
    return null;
  }
}

export function classifyStatusCode(statusCode) {
  if (statusCode >= 200 && statusCode < 400) {
    return { outcome: "healthy", statusCode };
  }
  if (
    INCONCLUSIVE_STATUS_CODES.has(statusCode) ||
    (statusCode >= 520 && statusCode <= 526)
  ) {
    return {
      outcome: "inconclusive",
      statusCode,
      reason: `HTTP ${statusCode}`,
    };
  }
  if (QUALIFYING_STATUS_CODES.has(statusCode)) {
    return {
      outcome: "qualifying_failure",
      statusCode,
      reason: `HTTP ${statusCode}`,
    };
  }
  return {
    outcome: "inconclusive",
    statusCode,
    reason: `HTTP ${statusCode}`,
  };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function formatErrorReason(err) {
  if (!(err instanceof Error)) return "Network error";
  const causeCode =
    err.cause && typeof err.cause === "object" && "code" in err.cause
      ? String(err.cause.code)
      : null;
  if (causeCode) return causeCode;
  if (err.name === "TimeoutError" || err.name === "AbortError") {
    return "TIMEOUT";
  }
  return err.message || err.name || "Network error";
}

export async function probeUrl(
  fetchUrl,
  {
    fetchImpl = fetch,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    retries = DEFAULT_RETRIES,
    retryBaseMs = DEFAULT_RETRY_BASE_MS,
  } = {}
) {
  let lastError = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      let res = await fetchImpl(fetchUrl, {
        method: "HEAD",
        redirect: "follow",
        headers: { "User-Agent": USER_AGENT },
        signal: AbortSignal.timeout(timeoutMs),
      });
      await res.body?.cancel?.().catch(() => {});

      if (HEAD_FALLBACK_CODES.has(res.status)) {
        res = await fetchImpl(fetchUrl, {
          method: "GET",
          redirect: "follow",
          headers: { "User-Agent": USER_AGENT },
          signal: AbortSignal.timeout(timeoutMs),
        });
        await res.body?.cancel?.().catch(() => {});
      }

      const classified = classifyStatusCode(res.status);
      if (
        classified.outcome === "healthy" ||
        classified.outcome === "inconclusive"
      ) {
        return classified;
      }

      if (res.status >= 500 && attempt < retries) {
        await sleep(retryBaseMs * 2 ** attempt);
        continue;
      }

      return classified;
    } catch (err) {
      lastError = err;
      if (attempt < retries) {
        await sleep(retryBaseMs * 2 ** attempt);
        continue;
      }
    }
  }

  return {
    outcome: "qualifying_failure",
    reason: formatErrorReason(lastError),
  };
}

async function runWithConcurrency(items, concurrency, worker) {
  const results = new Array(items.length);
  let nextIndex = 0;

  async function runWorker() {
    while (nextIndex < items.length) {
      const current = nextIndex++;
      results[current] = await worker(items[current], current);
    }
  }

  const workerCount = Math.min(Math.max(1, concurrency), items.length);
  await Promise.all(Array.from({ length: workerCount }, () => runWorker()));
  return results;
}

function isPlainObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Safely reads and validates the persistent link-check state file.
 * Fails closed with a clear diagnostic error on unreadable or corrupted state
 * so accumulated failure history is never silently overwritten.
 */
export function readStateSafe(statePath) {
  if (!fs.existsSync(statePath)) {
    return { rawText: "{}\n", state: {} };
  }

  let rawText;
  try {
    rawText = fs.readFileSync(statePath, "utf8");
  } catch (err) {
    const reason = err instanceof Error ? err.message : "Read error";
    throw new Error(
      `Unable to read link-check state file (${path.basename(statePath)}): ${reason}`
    );
  }

  if (!rawText.trim()) {
    return { rawText, state: {} };
  }

  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error(
      `Corrupted link-check state file (${path.basename(statePath)}): invalid JSON. Refusing to overwrite accumulated failure history.`
    );
  }

  if (!isPlainObject(parsed)) {
    throw new Error(
      `Invalid link-check state file (${path.basename(statePath)}): root value must be a plain JSON object.`
    );
  }

  for (const [key, entry] of Object.entries(parsed)) {
    if (!isPlainObject(entry)) {
      throw new Error(
        `Invalid link-check state entry for "${key}": expected a plain object.`
      );
    }
    if (
      entry.consecutiveFailures !== undefined &&
      (!Number.isInteger(entry.consecutiveFailures) ||
        entry.consecutiveFailures < 0)
    ) {
      throw new Error(
        `Invalid consecutiveFailures for "${key}": expected a non-negative integer.`
      );
    }
  }

  return { rawText, state: parsed };
}

function sortObjectKeys(obj) {
  const sorted = {};
  for (const key of Object.keys(obj).sort()) {
    sorted[key] = obj[key];
  }
  return sorted;
}

export async function runLinkChecker({
  regionsDir = path.resolve(process.cwd(), "data", "regions"),
  statePath = path.resolve(process.cwd(), ".github", "link-check-state.json"),
  fetchImpl = fetch,
  concurrency = DEFAULT_CONCURRENCY,
  timeoutMs = DEFAULT_TIMEOUT_MS,
  retries = DEFAULT_RETRIES,
  retryBaseMs = DEFAULT_RETRY_BASE_MS,
  dryRun = false,
  summaryPath = process.env.GITHUB_STEP_SUMMARY,
} = {}) {
  // Validate persistent state before probing external hosts so corruption fails fast
  const { rawText: prevStateRaw, state } = readStateSafe(statePath);

  const regionFiles = fs
    .readdirSync(regionsDir)
    .filter((f) => f.endsWith(".json"))
    .sort();

  const loadedRegions = regionFiles.map((fileName) => {
    const filePath = path.join(regionsDir, fileName);
    const regionId = path.basename(fileName, ".json");
    const rawText = fs.readFileSync(filePath, "utf8");
    const data = JSON.parse(rawText);
    return { regionId, fileName, filePath, rawText, data };
  });

  // Deduplicate probing by canonical URL, while grouping affected sites per region
  const urlTargets = new Map();
  const activeRegionKeys = new Set();
  let skippedCount = 0;

  for (const region of loadedRegions) {
    if (!Array.isArray(region.data?.categories)) continue;
    for (const category of region.data.categories) {
      if (!Array.isArray(category?.sites)) continue;
      for (const site of category.sites) {
        if (!site || site.enabled === false) {
          skippedCount++;
          continue;
        }
        const canonical = canonicalizeUrl(site.url);
        if (!canonical) {
          skippedCount++;
          continue;
        }

        const regionKey = `${region.regionId}::${canonical.canonicalKey}`;
        activeRegionKeys.add(regionKey);

        if (!urlTargets.has(canonical.canonicalKey)) {
          urlTargets.set(canonical.canonicalKey, {
            canonicalKey: canonical.canonicalKey,
            fetchUrl: canonical.fetchUrl,
            regions: new Map(),
          });
        }

        const target = urlTargets.get(canonical.canonicalKey);
        if (!target.regions.has(region.regionId)) {
          target.regions.set(region.regionId, {
            regionId: region.regionId,
            regionKey,
            sites: [],
          });
        }
        target.regions.get(region.regionId).sites.push(site);
      }
    }
  }

  const targetList = [...urlTargets.values()];
  const probeResults = await runWithConcurrency(
    targetList,
    concurrency,
    async (target) => ({
      target,
      result: await probeUrl(target.fetchUrl, {
        fetchImpl,
        timeoutMs,
        retries,
        retryBaseMs,
      }),
    })
  );

  const stats = {
    checked: targetList.length,
    healthy: 0,
    inconclusive: 0,
    failed: 0,
    skipped: skippedCount,
    markedDown: 0,
    recovered: 0,
    updatedFiles: [],
  };

  for (const { target, result } of probeResults) {
    const legacyEntry = state[target.canonicalKey];

    if (result.outcome === "healthy") {
      stats.healthy++;
      for (const regionGroup of target.regions.values()) {
        const prevEntry = state[regionGroup.regionKey] ?? legacyEntry;
        for (const site of regionGroup.sites) {
          if (site.status === "down") {
            if (prevEntry?.previousStatus) {
              site.status = prevEntry.previousStatus;
            } else {
              delete site.status;
            }
            stats.recovered++;
          }
        }
        delete state[regionGroup.regionKey];
      }
      delete state[target.canonicalKey];
      continue;
    }

    if (result.outcome === "inconclusive") {
      stats.inconclusive++;
      for (const regionGroup of target.regions.values()) {
        const prevEntry = state[regionGroup.regionKey];
        if (prevEntry && prevEntry.consecutiveFailures < FAILURE_THRESHOLD) {
          delete state[regionGroup.regionKey];
        }
      }
      if (legacyEntry && legacyEntry.consecutiveFailures < FAILURE_THRESHOLD) {
        delete state[target.canonicalKey];
      }
      continue;
    }

    // Qualifying failure: track and transition each region independently
    stats.failed++;
    for (const regionGroup of target.regions.values()) {
      const prevEntry = state[regionGroup.regionKey] ?? legacyEntry;
      const prevFailures = prevEntry?.consecutiveFailures ?? 0;
      const nextFailures = Math.min(FAILURE_THRESHOLD, prevFailures + 1);

      const existingNonDownStatus = regionGroup.sites.find(
        (s) => typeof s.status === "string" && s.status !== "down"
      )?.status;
      const previousStatus = prevEntry?.previousStatus ?? existingNonDownStatus;

      // Preserve deterministic lastFailureReason once threshold is reached to avoid diagnostic churn
      const failureReason =
        nextFailures === prevFailures && prevEntry?.lastFailureReason
          ? prevEntry.lastFailureReason
          : result.reason;

      state[regionGroup.regionKey] = {
        consecutiveFailures: nextFailures,
        ...(previousStatus ? { previousStatus } : {}),
        lastFailureReason: failureReason,
      };

      if (nextFailures >= FAILURE_THRESHOLD) {
        for (const site of regionGroup.sites) {
          if (site.status !== "down") {
            site.status = "down";
            stats.markedDown++;
          }
        }
      }
    }

    // Remove legacy un-prefixed key after migrating into region-aware keys
    delete state[target.canonicalKey];
  }

  // Prune stale region-aware keys no longer present in any active region dataset
  for (const existingKey of Object.keys(state)) {
    if (!activeRegionKeys.has(existingKey)) {
      delete state[existingKey];
    }
  }

  for (const region of loadedRegions) {
    const nextText = JSON.stringify(region.data, null, 2) + "\n";
    if (nextText !== region.rawText) {
      stats.updatedFiles.push(`data/regions/${region.fileName}`);
      if (!dryRun) {
        fs.writeFileSync(region.filePath, nextText, "utf8");
      }
    }
  }

  const nextStateText = JSON.stringify(sortObjectKeys(state), null, 2) + "\n";
  const stateChanged = nextStateText !== prevStateRaw;
  if (stateChanged) {
    stats.updatedFiles.push(".github/link-check-state.json");
    if (!dryRun) {
      fs.mkdirSync(path.dirname(statePath), { recursive: true });
      fs.writeFileSync(statePath, nextStateText, "utf8");
    }
  }

  const summaryLines = [
    "## Let'sWatch Automated Link Checker Summary",
    "",
    `- **Unique URLs checked:** ${stats.checked}`,
    `- **Healthy:** ${stats.healthy}`,
    `- **Inconclusive / Bot-protected (preserved):** ${stats.inconclusive}`,
    `- **Qualifying failures:** ${stats.failed}`,
    `- **Skipped (disabled/invalid):** ${stats.skipped}`,
    `- **Newly marked \`down\`:** ${stats.markedDown}`,
    `- **Recovered:** ${stats.recovered}`,
    `- **Files updated:** ${stats.updatedFiles.length > 0 ? stats.updatedFiles.join(", ") : "None (no-op)"}`,
  ];

  if (summaryPath && !dryRun) {
    fs.appendFileSync(summaryPath, summaryLines.join("\n") + "\n", "utf8");
  }

  return stats;
}

const isMainModule =
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isMainModule) {
  const args = new Set(process.argv.slice(2));
  const dryRun = args.has("--dry-run");
  const stats = await runLinkChecker({ dryRun });
  console.log(JSON.stringify({ dryRun, ...stats }, null, 2));
}
