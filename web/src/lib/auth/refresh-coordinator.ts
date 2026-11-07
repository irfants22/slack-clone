import "server-only";

export interface RefreshResult {
  accessToken: string;
  refreshToken: string;
}

const pendingRefreshes = new Map<string, Promise<RefreshResult>>();

export function coordinateRefresh(
  key: string,
  refresh: () => Promise<RefreshResult>,
): Promise<RefreshResult> {
  const pending = pendingRefreshes.get(key);

  if (pending) {
    return pending;
  }

  const promise = Promise.resolve().then(refresh);

  pendingRefreshes.set(key, promise);

  void promise
    .finally(() => {
      if (pendingRefreshes.get(key) === promise) {
        pendingRefreshes.delete(key);
      }
    })
    .catch(() => {
      // Rejection already propagates to callers.
    });

  return promise;
}
