import type { Metadata } from 'next'
import './style.css'
import { Header, Footer } from '../components/Shell'
import { StageNotice } from '../components/StageNotice'
export const metadata: Metadata = {
  icons: { icon: '/icon.svg' },
  title: {
    default: 'Срез проекта · Инженерный журнал TECHNOPARK ENGINE',
    template: '%s · Срез проекта',
  },
  description:
    'Короткие выпуски для проектной команды. Нормы РФ и Нижегородской области, инженерные решения и технологии строительства.',
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>
        <a className="skip" href="#main">
          К содержанию
        </a>
        <Header />
        <StageNotice />
        {children}
        <Footer />
      </body>
    </html>
  )
}
