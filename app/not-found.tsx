import Link from 'next/link'
export default function Missing() {
  return (
    <main id="main" className="wrap infopage">
      <h1>
        Материал не найден<span>.</span>
      </h1>
      <p>Проверьте ссылку или найдите публикацию в архиве.</p>
      <Link className="button blue" href="/archive">
        Открыть архив
      </Link>
    </main>
  )
}
