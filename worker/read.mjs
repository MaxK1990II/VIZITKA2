import { load } from 'cheerio'
import { tags } from '../sources/registry.mjs'
import { fingerprint } from '../lib/db.mjs'
const clean = (s) => (s || '').replace(/\s+/g, ' ').trim()
const ruMonths = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
]
export function isoDate(s = '') {
  const text = String(s || '')
  let m = text.match(/\b(20\d\d|19\d\d)-(\d\d)-(\d\d)(?!\d)/)
  if (m) return m[0]
  m = text.match(/\b(\d{1,2})[./](\d{1,2})[./]((?:19|20)\d\d)\b/)
  if (m) return m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0')
  m = text.match(/(\d{1,2})\s+([а-яё]+)\s+(20\d\d)/i)
  if (m && ruMonths.includes(m[2].toLowerCase()))
    return (
      m[3] +
      '-' +
      String(1 + ruMonths.indexOf(m[2].toLowerCase())).padStart(2, '0') +
      '-' +
      m[1].padStart(2, '0')
    )
  const n = /[A-Za-z]{3}.*\d{4}/.test(text) && Date.parse(text)
  return n ? new Date(n).toISOString().slice(0, 10) : ''
}
function supported(raw, src) {
  try {
    const u = new URL(raw, src.url)
    if (
      u.protocol !== 'https:' ||
      ![new URL(src.url).hostname, ...(src.hosts || [])].includes(u.hostname)
    )
      return null
    u.hash = ''
    for (const k of [...u.searchParams.keys()])
      if (k.startsWith('utm_')) u.searchParams.delete(k)
    return u.href
  } catch {
    return null
  }
}
async function downloadOnce(url, src, binary = false) {
  let target = supported(url, src)
  for (let i = 0; i < 4 && target; i++) {
    const res = await fetch(target, {
      redirect: 'manual',
      signal: AbortSignal.timeout(16000),
      headers: {
        'User-Agent': 'SrezProekta/1.0 (public engineering news reader)',
        Accept:
          'text/html, application/rss+xml, application/xml, application/pdf',
      },
    })
    if ([301, 302, 303, 307, 308].includes(res.status)) {
      target = supported(
        new URL(res.headers.get('location') || '', target).href,
        src,
      )
      continue
    }
    if (!res.ok) throw Error('HTTP ' + res.status)
    const chunks = []
    let bytes = 0
    for await (const chunk of res.body) {
      bytes += chunk.length
      if (bytes > 6_000_000) throw Error('Документ больше 6 МБ')
      chunks.push(chunk)
    }
    const data = Buffer.concat(chunks)
    if (binary) {
      if (!data.subarray(0, 5).equals(Buffer.from('%PDF-')))
        throw Error('Ожидался PDF')
      return fingerprint(data)
    }
    const charset =
      (res.headers.get('content-type') || '').match(
        /charset=["']?([\w-]+)/i,
      )?.[1] ||
      data
        .subarray(0, 4000)
        .toString('latin1')
        .match(/charset\s*=\s*["']?([\w-]+)/i)?.[1] ||
      'utf-8'
    return new TextDecoder(charset).decode(data)
  }
  throw Error('Адрес вне списка источника')
}
export async function download(url, src, binary = false) {
  try {
    return await downloadOnce(url, src, binary)
  } catch (error) {
    if (
      !error.cause?.code &&
      !/Timeout|HTTP 50[234]/.test(error.name + ' ' + error.message)
    )
      throw error
    await new Promise((resolve) => setTimeout(resolve, 700))
    try {
      return await downloadOnce(url, src, binary)
    } catch (second) {
      throw Error(second.cause?.code || second.message)
    }
  }
}
export function discover(html, src) {
  if (src.type === 'law') {
    const payload = JSON.parse(html)
    const records = Array.isArray(payload)
      ? payload
      : payload.items || payload.documents || []
    return records
      .filter((r) => /^0001\d{12,}$/.test(r.eoNumber || ''))
      .map((r) => ({
        url: 'https://publication.pravo.gov.ru/document/' + r.eoNumber,
        label: clean(r.complexName || r.name || r.title),
        date: isoDate(r.publishDateShort || r.publishDate),
        approved: isoDate(r.documentDate),
        doc: r.number || r.documentNumber || '',
        eo: r.eoNumber,
      }))
      .filter((i) => tags(i.label).length)
  }
  const $ = load(html, { xml: src.type === 'feed' }),
    items = new Map()
  function add(raw, extra) {
    const url = supported(raw, src)
    if (url && !items.has(url)) items.set(url, { url, ...extra })
  }
  if (src.type === 'feed') {
    $('item').each((_, node) => {
      const item = $(node)
      add(item.find('link').text(), {
        label: clean(item.find('title').text()),
        date: isoDate(item.find('pubDate').text()),
      })
    })
  } else if (src.type === 'regional') {
    $('a[href*=".pdf"]').each((_, node) => {
      let box = $(node).parent()
      for (
        let i = 0;
        i < 9 && box.length && !/Дата публикации/i.test(box.text());
        i++
      )
        box = box.parent()
      if (box.find('a[href*=".pdf"]').length !== 1) return
      while (
        box.parent().length &&
        box.parent().find('a[href*=".pdf"]').length === 1 &&
        !box.is('article,section')
      )
        box = box.parent()
      const spaced = box.clone()
      spaced.find('p,div,span,br,h2,h3,h4,a,dt,dd').append(' ')
      const body = clean(spaced.text()),
        label =
          clean(box.find('h2,h3,h4,.title').first().text()) ||
          clean(body.split(/Вид документа/i)[0]).replace(
            /^.*?(?=(?:Об |О |Приказ |Постановление ))/,
            '',
          )
      const number = body.match(/Номер документа\s*:?\s*([^\s]+)/i)?.[1]
      add($(node).attr('href'), {
        label,
        date: isoDate(body.split(/Дата публикации/i)[1]),
        approved: isoDate(body.split(/Дата принятия/i)[1]),
        doc: number ? '№ ' + number : '',
        excerpt: body,
      })
    })
  } else {
    $('a[href]').each((_, node) => {
      const raw = $(node).attr('href'),
        url = supported(raw, src)
      if (url && src.pattern.test(url))
        add(url, { label: clean($(node).text()) })
    })
  }
  return [...items.values()]
}
function field(body, key) {
  return clean(body.split(key)[1] || '').slice(0, 55)
}
export async function readItem(item, src, get = download) {
  if (src.type === 'law') {
    const data = await get(
      'https://publication.pravo.gov.ru/api/Document?eoNumber=' + item.eo,
      src,
    )
    const d = JSON.parse(data)
    if (d.eoNumber !== item.eo || !item.date)
      throw Error('Реквизиты официальной карточки не совпали')
    const title = clean(d.complexName || d.name || item.label)
    const fileDigest = await get(
      'https://publication.pravo.gov.ru/File/Pdf?eoNumber=' + item.eo,
      src,
      true,
    )
    return {
      ...item,
      title,
      excerpt: title,
      doc: d.number || d.documentNumber || item.doc,
      region: 'Россия',
      status: 'Опубликован',
      digest: fingerprint(
        [title, item.date, d.documentDate, d.number, fileDigest].join('|'),
      ),
    }
  }
  if (src.type === 'regional') {
    if (!tags(item.label).length) return null
    const digest = await get(item.url, src, true)
    return {
      ...item,
      title: item.label,
      excerpt: item.label,
      region: 'Нижегородская область',
      status: 'Опубликован',
      digest,
    }
  }
  const html = await get(item.url, src),
    $ = load(html)
  $(
    'script,style,header,footer,nav,aside,form,iframe,.advertisement,.breadcrumb',
  ).remove()
  const h1 = clean($('h1').first().text())
  const title =
    src.id === 'abok'
      ? clean($('.b-news__title').first().text()) ||
        clean($('title').text()).split('|')[0].trim()
      : h1 || item.label || clean($('title').text()).split('|')[0]
  const scoped = $('.b-news__item__description,.b-news__text.p-simple').first()
  const content =
    src.id === 'abok' && scoped.length
      ? scoped
      : $('article,.article-detail,.news-detail,main').first()
  const context = content.length ? content : $.root()
  const all = clean(context.text()),
    start = all.indexOf(title),
    body = start >= 0 ? all.slice(start) : all
  const paragraphs = context
    .find('p')
    .toArray()
    .map((p) => clean($(p).text()))
    .filter((s) => s.length >= 60 && !/реклама|cookies|подписк/i.test(s))
  const meta = clean(
    $('meta[property="og:description"],meta[name="description"]')
      .first()
      .attr('content'),
  )
  const standardTitle = clean(
    body.match(/Заглавие на русском(?: языке)?\s*(.*?)\s*Вид изменения/i)?.[1],
  )
  const changeType = clean(
    body.match(/Вид изменения\s*(.*?)\s*Номер изменения/i)?.[1],
  )
  const excerpt =
    src.type === 'standard'
      ? clean(
          standardTitle +
            ' ' +
            changeType +
            ' ' +
            (body.split(/Содержание изменения к НД/i)[1] || '').split(
              /Прежнее значение|Издательские характеристики/i,
            )[0],
        ).slice(0, 1900)
      : paragraphs.slice(0, 7).join(' ').slice(0, 2600) ||
        meta ||
        body.slice(0, 700)
  const approved =
    src.type === 'standard'
      ? isoDate(field(body, 'Дата утверждения изменения'))
      : ''
  const registered =
    src.type === 'standard'
      ? isoDate(field(body, 'Дата регистрации изменения'))
      : ''
  const effective =
    src.type === 'standard'
      ? isoDate(field(body, 'Дата введения изменения в действие'))
      : ''
  const official = src.type === 'standard' || src.type === 'law'
  const date =
    item.date ||
    isoDate($('.b-news__data').first().text()) ||
    isoDate($('meta[property="article:published_time"]').attr('content')) ||
    isoDate($('time').first().attr('datetime')) ||
    approved ||
    registered ||
    isoDate(body.slice(0, 520))
  const doc =
    src.type === 'standard'
      ? title.match(/(?:СП|ГОСТ(?: Р)?)\s*[\d.а-яА-Я-]+/i)?.[0]
      : src.type === 'law'
        ? title.match(/№\s*[\wА-Яа-я/-]+/)?.[0]
        : ''
  return {
    url: item.url,
    title,
    excerpt,
    date,
    approved,
    registered,
    effective,
    doc: doc || '',
    region: src.id === 'bsi' ? 'Мир' : 'Россия',
    status: official ? changeType || 'Изменение зарегистрировано' : '',
    digest: fingerprint(
      [title, excerpt, date, approved, registered, effective].join('\n'),
    ),
  }
}
