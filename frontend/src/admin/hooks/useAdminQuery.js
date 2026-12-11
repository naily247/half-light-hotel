import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  adminApi,
} from "../api/adminApi.js";

export function useAdminQuery(
  path,
  query = {},
  enabled = true
) {
  const queryKey = JSON.stringify(query);

  const [revision, setRevision] =
    useState(0);

  const requestKey = JSON.stringify([
    path,
    queryKey,
    enabled,
    revision,
  ]);

  const [result, setResult] = useState({
    key: null,
    data: null,
    pagination: null,
    loading: true,
    error: "",
  });

  // -------------------------------------------------------
  // MANUAL REFRESH
  // -------------------------------------------------------

const refresh = useCallback(() => {
  setRevision(
    (previous) => previous + 1
  );
}, [setRevision]);

  // -------------------------------------------------------
  // DATA RETRIEVAL
  // -------------------------------------------------------

  useEffect(() => {
    if (!enabled || !path) return;

    const controller =
      new AbortController();

    adminApi
      .get(
        path,
        JSON.parse(queryKey),
        {
          signal: controller.signal,
        }
      )
      .then((response) => {
        if (controller.signal.aborted) {
          return;
        }

        setResult({
          key: requestKey,

          data:
            response.data ?? null,

          pagination:
            response.pagination ?? null,

          loading: false,

          error: "",
        });
      })
      .catch((error) => {
        if (
          controller.signal.aborted ||
          error.name === "AbortError"
        ) {
          return;
        }

        setResult({
          key: requestKey,

          data: null,

          pagination: null,

          loading: false,

          error: error.message,
        });
      });

    return () => controller.abort();

  }, [
    path,
    queryKey,
    requestKey,
    enabled,
  ]);

  // -------------------------------------------------------
  // CURRENT REQUEST STATE
  // -------------------------------------------------------

  const isCurrent =
    result.key === requestKey;

  return {
    data:
      isCurrent && enabled
        ? result.data
        : null,

    pagination:
      isCurrent && enabled
        ? result.pagination
        : null,

    loading:
      enabled &&
      Boolean(path) &&
      (
        !isCurrent ||
        result.loading
      ),

    error:
      isCurrent && enabled
        ? result.error
        : "",

    refresh,
  };
}