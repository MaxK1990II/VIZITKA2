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

export function readingOrder(heroEdition, earlierEdition, shelf = []) {
  const seen = new Set()
  const order = []
  for (const article of [
    ...editionArticles(heroEdition),
    ...dayBesideHero(heroEdition, earlierEdition),
    ...shelf,
  ]) {
    if (!article?.id || seen.has(article.id)) continue
    seen.add(article.id)
    order.push(article)
  }
  return order
}

export function articleNeighbors(order, id) {
  const index = order.findIndex((article) => article.id === id)
  if (index < 0) return { previous: null, next: null, index: -1, total: order.length }
  return {
    previous: index > 0 ? order[index - 1] : null,
    next: index < order.length - 1 ? order[index + 1] : null,
    index,
    total: order.length,
  }
}
