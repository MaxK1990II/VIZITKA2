import {
  Box,
  Building2,
  CalendarClock,
  Coins,
  Droplets,
  Fan,
  FileText,
  Flame,
  HardHat,
  Map,
  ScrollText,
  Stamp,
  Zap,
} from 'lucide-react'

const marks: Record<string, typeof FileText> = {
  ОВиК: Fan,
  Нормы: ScrollText,
  Архитектура: Building2,
  Градостроительство: Map,
  Согласования: Stamp,
  ТИМ: Box,
  Электрика: Zap,
  Стоимость: Coins,
  Строительство: HardHat,
  Сроки: CalendarClock,
  Водоснабжение: Droplets,
  'Пожарная безопасность': Flame,
}

export function TopicMark({ topic, size = 18 }: { topic?: string; size?: number }) {
  const Icon = (topic && marks[topic]) || FileText
  return <Icon className="topic-mark" size={size} aria-hidden="true" />
}
