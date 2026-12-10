import ApiError from "./ApiError.js";

import {
  parseInteger,
} from "./validation.js";

export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 20;
export const MAX_LIMIT = 100;
export const MAX_SKIP = 100000;

// ---------------------------------------------------------
// PAGINATION QUERY PARAMETERS
// ---------------------------------------------------------

export const getPagination = (
  query = {},
  {
    defaultLimit = DEFAULT_LIMIT,
    maxLimit = MAX_LIMIT,
  } = {}
) => {
  const page = parseInteger(
    query.page ?? DEFAULT_PAGE,
    {
      min: 1,
    }
  );

  const limit = parseInteger(
    query.limit ?? defaultLimit,
    {
      min: 1,
      max: maxLimit,
    }
  );

  if (page === null || limit === null) {
    throw ApiError.badRequest(
      `Page must be a positive integer and limit must be between 1 and ${maxLimit}`
    );
  }

  const skip = (page - 1) * limit;

  if (
    !Number.isSafeInteger(skip) ||
    skip > MAX_SKIP
  ) {
    throw ApiError.badRequest(
      "Requested page exceeds the supported pagination range"
    );
  }

  return {
    page,
    limit,
    skip,
  };
};

// ---------------------------------------------------------
// PAGINATION RESPONSE METADATA
// ---------------------------------------------------------

export const getPaginationMeta = ({
  page,
  limit,
  total,
}) => {
  const totalPages = Math.ceil(
    total / limit
  );

  return {
    page,
    limit,
    total,
    totalPages,

    hasNextPage:
      page < totalPages,

    hasPreviousPage:
      page > 1,
  };
};

// ---------------------------------------------------------
// REUSABLE MONGOOSE PAGINATED QUERY
// ---------------------------------------------------------

export const paginateModel = async ({
  model,
  filter = {},
  sort = {
    createdAt: -1,
    _id: -1,
  },
  select,
  populate,
  pagination,
}) => {
  const {
    page,
    limit,
    skip,
  } = pagination;

  let dataQuery = model
    .find(filter)
    .sort(sort)
    .skip(skip)
    .limit(limit);

  if (select) {
    dataQuery = dataQuery.select(select);
  }

  if (populate) {
    dataQuery = dataQuery.populate(
      populate
    );
  }

  const [data, total] = await Promise.all([
    dataQuery.lean().exec(),
    model.countDocuments(filter).exec(),
  ]);

  return {
    data,
    pagination: getPaginationMeta({
      page,
      limit,
      total,
    }),
  };
};