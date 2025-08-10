export const tasksCacheKey = (boardId: string, query: Record<string, any>) => {
  const { status, q, sort, page, limit } = query;
  return `tasks:${boardId}:status=${status || ''}:q=${(q||'').toLowerCase()}:sort=${sort||''}:page=${page||''}:limit=${limit||''}`;
};
