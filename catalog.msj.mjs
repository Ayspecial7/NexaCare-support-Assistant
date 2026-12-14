 export function searchSupport(args = {}) {
  const query = typeof args.query === 'string'
    ? args.query.trim().toLowerCase()
    : '';

  if (!query) {
    return { error: 'Please provide a question or search term.' };
  }

  const category = typeof args.category === 'string'
    ? args.category.toLowerCase()
    : null;

  if (category && !SUPPORT_CATEGORIES.includes(category)) {
    return { error: 'The requested support category is not available.' };
  }


  const words = query.split(/\s+/).filter((word) => word.length > 1);

  const matches = SUPPORT_ARTICLES
    .filter((article) => !category || article.category === category)
    .map((article) => {
      const searchable = [
        article.title,
        article.category,
        article.content,
        ...article.keywords
      ].join(' ').toLowerCase();

      const score = words.reduce((total, word) => {
        return total + (searchable.includes(word) ? 1 : 0);
      }, 0);

      return { article, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map((item) => item.article);

  return { articles: matches };
}

export const SEARCH_SUPPORT = 'search_support_knowledge';