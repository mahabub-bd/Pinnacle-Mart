export const ADMIN_PAGE_SIZE = 10;

export type AdminListQuery = {
  page?: string;
  search?: string;
  category?: string;
};

export type PaginatedResult<T> = {
  items: T[];
  total: number;
  page: number;
  limit: number;
  pageCount: number;
};

function getPageInfo(total: number, pageValue: string) {
  const pageCount = Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE));
  const requestedPage = Number(pageValue);
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0
    ? Math.min(requestedPage, pageCount)
    : 1;
  return { total, page, limit: ADMIN_PAGE_SIZE, pageCount };
}

export function paginateArray<T>(
  items: T[],
  pageValue: string | undefined,
): T[] | PaginatedResult<T> {
  if (pageValue === undefined) return items;

  const pageInfo = getPageInfo(items.length, pageValue);
  const start = (pageInfo.page - 1) * pageInfo.limit;

  return {
    items: items.slice(start, start + ADMIN_PAGE_SIZE),
    ...pageInfo,
  };
}

export async function listWithPagination<T>(
  pageValue: string | undefined,
  count: () => Promise<number>,
  find: (skip?: number, take?: number) => Promise<T[]>,
): Promise<T[] | PaginatedResult<T>> {
  if (pageValue === undefined) return find();

  const total = await count();
  const pageInfo = getPageInfo(total, pageValue);
  const skip = (pageInfo.page - 1) * pageInfo.limit;
  return {
    items: await find(skip, pageInfo.limit),
    ...pageInfo,
  };
}
