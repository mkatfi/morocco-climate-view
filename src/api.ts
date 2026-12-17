import type { City } from './cities';

// One entry per day. null means the source had no value for that day.
export type Daily = {
  time: string[]; // "YYYY-MM-DD"
  mean: (number | null)[];
  max: (number | null)[];
};

export const START_YEAR = 1985;
export const END_YEAR = new Date().getFullYear() - 1; // last complete year
export const TIMEOUT_MS = 20000;

export class HttpError extends Error {
  constructor(public status: number) {
    super('HTTP ' + status);
  }
}
export class TimeoutError extends Error {}
export class DataError extends Error {}

export type FetchOptions = {
  signal: AbortSignal;
  timeoutMs?: number;
  delayMs?: number;      // demo: wait before asking, to keep the loading state visible
  brokenHost?: boolean;  // demo: ask a host that does not exist, so the request really fails
};

function sleep(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const id = setTimeout(resolve, ms);
    signal.addEventListener('abort', () => {
      clearTimeout(id);
      reject(new DOMException('Aborted', 'AbortError'));
    });
  });
}

export async function fetchDaily(city: City, opts: FetchOptions): Promise<Daily> {
  const { signal, timeoutMs = TIMEOUT_MS, delayMs = 0, brokenHost = false } = opts;

  // Our own controller lets us tell "too slow" apart from "the user moved on"
  const ctl = new AbortController();
  let timedOut = false;
  const onAbort = () => ctl.abort();
  signal.addEventListener('abort', onAbort);
  const timer = setTimeout(() => { timedOut = true; ctl.abort(); }, timeoutMs);

  try {
    if (delayMs) await sleep(delayMs, ctl.signal);

    const host = brokenHost
      ? 'https://archive-api.open-meteo.invalid'
      : 'https://archive-api.open-meteo.com';
    const params = new URLSearchParams({
      latitude: String(city.lat),
      longitude: String(city.lon),
      start_date: `${START_YEAR}-01-01`,
      end_date: `${END_YEAR}-12-31`,
      daily: 'temperature_2m_mean,temperature_2m_max',
      timezone: 'auto',
    });

    const res = await fetch(`${host}/v1/archive?${params}`, { signal: ctl.signal });
    if (!res.ok) throw new HttpError(res.status);

    let json: any;
    try {
      json = await res.json();
    } catch (e) {
      if (ctl.signal.aborted) throw e;
      throw new DataError('Response was not valid JSON');
    }

    const d = json?.daily;
    if (!d || !Array.isArray(d.time) || d.time.length === 0 ||
        !Array.isArray(d.temperature_2m_mean) || !Array.isArray(d.temperature_2m_max)) {
      throw new DataError('Response did not have the expected shape');
    }
    return { time: d.time, mean: d.temperature_2m_mean, max: d.temperature_2m_max };
  } catch (err) {
    if (timedOut) throw new TimeoutError();
    throw err;
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', onAbort);
  }
}

// Say what failed and what to do about it.
export function describeError(err: unknown): { title: string; message: string } {
  if (err instanceof TimeoutError) {
    return {
      title: 'The weather archive took too long',
      message: 'No answer arrived within 20 seconds. The service may be busy. Try again in a moment.',
    };
  }
  if (err instanceof HttpError) {
    if (err.status === 429) {
      return {
        title: 'Too many requests',
        message: 'The free weather service limits how often it can be asked. Wait about a minute, then try again.',
      };
    }
    if (err.status >= 500) {
      return {
        title: 'The weather archive is having problems',
        message: `It returned a server error (${err.status}). Try again in a few minutes.`,
      };
    }
    return {
      title: 'The weather archive refused the request',
      message: `It answered with error ${err.status}. Try another city, or try again later.`,
    };
  }
  if (err instanceof DataError) {
    return {
      title: 'The answer was not in the expected format',
      message: 'The archive replied, but the data could not be read. Try again later, and if it keeps happening the service may have changed.',
    };
  }
  return {
    title: 'Could not reach the weather archive',
    message: 'The request got no response. Check your internet connection, then try again.',
  };
}
