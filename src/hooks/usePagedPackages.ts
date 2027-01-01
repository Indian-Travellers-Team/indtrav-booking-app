import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchPackagePage } from '../api/packageTypeService';
import type {
  DurationId,
  ListingSummary,
  Package,
  SortId,
} from '../types/packageTypes';

interface State {
  /** The filter and sort these results belong to. */
  key: string;
  items: Package[];
  page: number;
  count: number;
  hasMore: boolean;
  loadingMore: boolean;
  /** The last request failed. */
  failed: boolean;
}

const EMPTY: State = {
  key: '',
  items: [],
  page: 0,
  count: 0,
  hasMore: false,
  loadingMore: false,
  failed: false,
};

/**
 * A package listing fetched one page at a time: the first page straight away,
 * each further one only when `loadMore` is called. Changing the filter or sort
 * starts again from the first page.
 */
export function usePagedPackages(
  type: string,
  duration: DurationId,
  sort: SortId,
  enabled: boolean,
) {
  const key = `${type}|${duration}|${sort}`;
  const [state, setState] = useState<State>(EMPTY);
  // Outlives filter changes, so the page header does not blank out.
  const [summary, setSummary] = useState<ListingSummary | null>(null);
  // Bumped on every restart, so late responses for old filters are dropped.
  const generation = useRef(0);
  const busy = useRef(false);

  const load = useCallback(
    (page: number) => {
      const current = generation.current;
      busy.current = true;
      fetchPackagePage(type, { page, duration, sort })
        .then((data) => {
          if (current !== generation.current) return;
          busy.current = false;
          setSummary(data.summary);
          setState((prev) => ({
            ...EMPTY,
            key,
            // The catalog can change between pages: never list a trip twice.
            items:
              page === 1
                ? data.results
                : [
                    ...prev.items,
                    ...data.results.filter(
                      (p) => !prev.items.some((seen) => seen.id === p.id),
                    ),
                  ],
            page,
            count: data.count,
            hasMore: data.has_more,
          }));
        })
        .catch((error) => {
          if (current !== generation.current) return;
          busy.current = false;
          console.error(`Error fetching ${type} packages:`, error);
          setState((prev) => ({
            ...(page === 1 ? { ...EMPTY, key } : prev),
            loadingMore: false,
            failed: true,
          }));
        });
    },
    [type, duration, sort, key],
  );

  useEffect(() => {
    if (!enabled) return;
    setState(EMPTY);
    load(1);
    return () => {
      generation.current += 1;
      busy.current = false;
    };
  }, [enabled, load]);

  const loadMore = () => {
    if (busy.current || !state.hasMore) return;
    setState((prev) => ({ ...prev, loadingMore: true, failed: false }));
    load(state.page + 1);
  };

  /** Starts over after the first page failed to load. */
  const retry = () => {
    if (busy.current) return;
    setState(EMPTY);
    load(1);
  };

  const current = state.key === key ? state : EMPTY;
  return { ...current, loading: state.key !== key, summary, loadMore, retry };
}
