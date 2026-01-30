/**
 * Pagination Utilities
 *
 * Helpers for handling pagination for the Greenhouse API.
 */

import type { PaginatedResponse, PaginationParams } from '../types/entities.js';

/**
 * Default pagination settings
 */
export const PAGINATION_DEFAULTS = {
  perPage: 100,
  maxPerPage: 500,
} as const;

/**
 * Normalize pagination parameters
 */
export function normalizePaginationParams(
  params?: PaginationParams,
  maxPerPage = PAGINATION_DEFAULTS.maxPerPage
): Required<PaginationParams> {
  return {
    perPage: Math.min(params?.perPage || PAGINATION_DEFAULTS.perPage, maxPerPage),
    page: params?.page || 1,
  };
}

/**
 * Create an empty paginated response
 */
export function emptyPaginatedResponse<T>(): PaginatedResponse<T> {
  return {
    items: [],
    count: 0,
    hasMore: false,
  };
}

/**
 * Create a paginated response from an array
 */
export function createPaginatedResponse<T>(
  items: T[],
  options: {
    hasMore?: boolean;
    page?: number;
  } = {}
): PaginatedResponse<T> {
  return {
    items,
    count: items.length,
    hasMore: options.hasMore ?? false,
    page: options.page,
  };
}

/**
 * Calculate if there are more items based on page size
 */
export function hasMoreItems(itemCount: number, perPage: number): boolean {
  return itemCount >= perPage;
}
