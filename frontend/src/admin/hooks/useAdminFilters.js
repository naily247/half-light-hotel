import {
  useEffect,
  useState,
} from "react";

export function useAdminFilters({
  initialFilters = {},
  initialLimit = 15,
  delay = 350,
} = {}) {
  const [search, setSearch] =
    useState("");

  const [debouncedSearch, setDebouncedSearch] =
    useState("");

  const [filters, setFilters] =
    useState(initialFilters);

  const [page, setPage] =
    useState(1);

  const [limit, setLimit] =
    useState(initialLimit);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());

      setPage(1);
    }, delay);

    return () =>
      window.clearTimeout(timer);

  }, [search, delay]);

  function updateFilter(key, value) {
    setFilters((previous) => ({
      ...previous,
      [key]: value,
    }));

    setPage(1);
  }

  function changeLimit(value) {
    setLimit(Number(value));

    setPage(1);
  }

  function resetFilters() {
    setSearch("");

    setDebouncedSearch("");

    setFilters(initialFilters);

    setPage(1);
  }

  const query = {
    ...filters,

    search: debouncedSearch || undefined,

    page,

    limit,
  };

  return {
    search,
    setSearch,

    filters,
    updateFilter,

    page,
    setPage,

    limit,
    changeLimit,

    resetFilters,

    query,

    isSearching:
      search.trim() !== debouncedSearch,
  };
}