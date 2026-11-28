export function editionArticles(edition) {
  if (!edition) return []
  return [...edition.articles, ...(edition.lesson ? [edition.lesson] : [])].filter(
    Boolean,
  )
}

export function dayBesideHero(heroEdition, earlierEdition) {
  const seen = new Set(editionArticles(heroEdition).map((article) => article.id))
  return editionArticles(earlierEdition).filter((article) => !seen.has(article.id))
}
