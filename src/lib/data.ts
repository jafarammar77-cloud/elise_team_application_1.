/**
 * Live third-party data — social profiles and posts, search results, maps and
 * reviews, product prices, stocks, jobs, news, weather, listings, and more.
 *
 * Already configured: there is no account to create and no API key to obtain.
 * The platform brokers every call, so this app only ever holds its own platform
 * token. Only endpoints enabled for this app at build time (`data_cli enable`)
 * work; anything else is refused.
 *
 * Server-only. Call it from a server action or a server component, never from
 * the browser. Fix `provider` and `endpoint` in your own code — never pass them,
 * or a whole `input` object, through from a request, a form or the URL. Read
 * only the visitor's parameters (a handle, a city, a search term) and validate
 * them.
 *
 * Every call is charged to the owner's credits, so cache results (in the database, or with `unstable_cache` and a revalidate
 * window) instead of fetching per visitor on every page load.
 */
import "server-only";

/** Shaped exactly like the endpoint's `input` from `data_cli inspect`. */
export type DataInput = {
  body?: unknown;
  queryParams?: Record<string, unknown>;
  pathParams?: Record<string, unknown>;
};

export type FetchDataOptions = {
  provider: string;
  endpoint: string;
  input?: DataInput;
  /**
   * How long to wait in total, including polling a slow run. Defaults to 45s,
   * which fits inside a typical serverless function limit. Past it, a
   * `DataError` with code `still_running` carries the `runId` to check later
   * with `getDataRun`.
   */
  maxWaitMs?: number;
};

/** A failure with a sentence safe to show a visitor, plus a code for logs. */
export class DataError extends Error {
  /** Stable reason, for logs and branching. Never render it raw. */
  readonly code: string;
  /** True when trying again later may work. */
  readonly retryable: boolean;
  /** Set when the run is still going: pass it to `getDataRun` later. */
  readonly runId?: string;

  constructor(message: string, code: string, retryable: boolean, runId?: string) {
    super(message);
    this.name = "DataError";
    this.code = code;
    this.retryable = retryable;
    this.runId = runId;
  }
}

type RunAnswer = {
  ok?: boolean;
  status?: string;
  run_id?: string;
  code?: string;
  data?: unknown;
  detail?: { code?: string };
};

const TRANSIENT = "Couldn't get that information right now. Please try again in a moment.";

function failure(status: number, answer: RunAnswer | null): DataError {
  const code = answer?.detail?.code ?? answer?.code ?? String(status);
  // The cause goes to the server log for the owner and the build agent; the
  // visitor gets a calm sentence that names no machinery.
  console.error("[data] request failed (%s, %s)", status, code);
  if (code === "insufficient_credits") {
    return new DataError(
      "This feature is paused because this site is out of credits. Please let the site owner know.",
      code,
      false,
    );
  }
  if (
    code === "endpoint_not_enabled" ||
    code === "endpoint_not_allowed" ||
    code === "endpoint_unavailable" ||
    code === "invalid_token"
  ) {
    return new DataError("This feature isn't available right now.", code, false);
  }
  if (code === "result_too_large" || code === "too_expensive" || code === "too_many_results") {
    return new DataError("That asked for too much at once. Try something smaller.", code, false);
  }
  if (status === 400 || status === 404) {
    return new DataError("That request couldn't be completed.", code, false);
  }
  return new DataError(TRANSIENT, code, true);
}

function config(): { base: string; token: string } {
  const base = process.env.IMAGINE_SERVICES_URL;
  const token = process.env.IMAGINE_APP_TOKEN;
  if (!base || !token) {
    console.error("[data] not configured — IMAGINE_SERVICES_URL/IMAGINE_APP_TOKEN missing");
    throw new DataError("This feature isn't available right now.", "not_configured", false);
  }
  return { base, token };
}

async function post(path: string, body: Record<string, unknown>): Promise<{ status: number; answer: RunAnswer | null }> {
  const { base, token } = config();
  try {
    const response = await fetch(`${base}/data${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, ...body }),
      cache: "no-store",
    });
    const answer = (await response.json().catch(() => null)) as RunAnswer | null;
    return { status: response.status, answer };
  } catch (error) {
    console.error("[data] network error:", error);
    return { status: 0, answer: null };
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function waitFor<T>(runId: string, deadline: number): Promise<T> {
  let delay = 2000;
  while (Date.now() + delay < deadline) {
    await sleep(delay);
    delay = Math.min(delay * 1.5, 6000);
    const { status, answer } = await post("/run/get", { run_id: runId });
    if (status === 200 && answer?.ok) return answer.data as T;
    if (status === 202 || status === 0 || status >= 500) continue; // still going, or a blip
    throw failure(status, answer);
  }
  throw new DataError(
    "This is taking longer than usual. Please check back in a minute.",
    "still_running",
    true,
    runId,
  );
}

/**
 * Fetch data from one enabled endpoint. Resolves with the provider's response
 * (its shape is what `data_cli try` showed at build time); throws `DataError`.
 *
 * Never retries a run on its own: a run that failed upstream may already have
 * been paid for, so retrying is the caller's decision (`error.retryable`).
 */
export async function fetchData<T = unknown>({
  provider,
  endpoint,
  input,
  maxWaitMs = 45_000,
}: FetchDataOptions): Promise<T> {
  const deadline = Date.now() + maxWaitMs;
  const waitSeconds = Math.max(0, Math.min(25, Math.floor(maxWaitMs / 1000) - 5));
  const { status, answer } = await post("/run", {
    provider,
    endpoint,
    input: input ?? {},
    wait_seconds: waitSeconds,
  });
  if (status === 200 && answer?.ok) return answer.data as T;
  if (status === 202 && answer?.run_id) return waitFor<T>(answer.run_id, deadline);
  throw failure(status, answer);
}

/**
 * Check on a run that outlived `fetchData`'s wait (`error.runId`). Resolves with
 * the data once it has finished; throws `DataError` with code `still_running`
 * while it is still going.
 */
export async function getDataRun<T = unknown>(runId: string): Promise<T> {
  const { status, answer } = await post("/run/get", { run_id: runId });
  if (status === 200 && answer?.ok) return answer.data as T;
  if (status === 202) {
    throw new DataError("This is taking longer than usual. Please check back in a minute.", "still_running", true, runId);
  }
  throw failure(status, answer);
}

/**
 * Stop a run this app started (a long job the visitor cancelled). Stopping is
 * asynchronous and a finish can race it — check with `getDataRun` afterwards.
 * Resolves `false` when it could not be stopped (already finished, or the
 * endpoint cannot stop).
 */
export async function stopDataRun(runId: string): Promise<boolean> {
  const { status } = await post("/run/stop", { run_id: runId });
  return status === 202 || status === 200;
}
