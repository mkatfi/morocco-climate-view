import { useCallback, useEffect, useRef, useState } from 'react';
import { describeError, fetchDaily, type Daily, type FetchOptions } from './api';
import type { City } from './cities';

export type Demo = 'slow' | 'fail' | 'timeout';

// One value describes the whole screen, so loading, error and success never overlap.
export type ClimateState =
  | { status: 'loading'; cityName: string }
  | { status: 'error'; title: string; message: string }
  | { status: 'success'; data: Daily };

// Successful answers are kept for the session, so switching back to a city is instant.
const cache = new Map<string, Daily>();

type Request = { id: number; cityId: string; demo: Demo | null };

function demoOptions(demo: Demo | null): Partial<FetchOptions> {
  if (demo === 'slow') return { delayMs: 4000 };
  if (demo === 'fail') return { brokenHost: true };
  if (demo === 'timeout') return { timeoutMs: 1 };
  return {};
}

export function useClimate(city: City) {
  const [request, setRequest] = useState<Request>({ id: 0, cityId: city.id, demo: null });
  const [state, setState] = useState<ClimateState>(() => {
    const cached = cache.get(city.id);
    return cached ? { status: 'success', data: cached } : { status: 'loading', cityName: city.name };
  });
  const usedRequestId = useRef(-1);

  useEffect(() => {
    // A demo applies once, to the request that asked for it
    const demo = request.cityId === city.id && usedRequestId.current !== request.id ? request.demo : null;
    usedRequestId.current = request.id;

    const cached = cache.get(city.id);
    if (cached && !demo) {
      setState({ status: 'success', data: cached });
      return;
    }

    const controller = new AbortController();
    setState({ status: 'loading', cityName: city.name });
    fetchDaily(city, { signal: controller.signal, ...demoOptions(demo) })
      .then(data => {
        if (controller.signal.aborted) return;
        cache.set(city.id, data);
        setState({ status: 'success', data });
      })
      .catch(err => {
        if (controller.signal.aborted) return; // the user picked another city, so show nothing
        setState({ status: 'error', ...describeError(err) });
      });
    return () => controller.abort();
  }, [city, request]);

  // Run the request again. With a demo, force a slow, failing or timed-out request.
  const reload = useCallback(
    (demo: Demo | null = null) => setRequest(r => ({ id: r.id + 1, cityId: city.id, demo })),
    [city.id]
  );

  return { state, reload };
}
