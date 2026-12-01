# Начните здесь

Прочитайте README.md, затем docs/PROJECT.md. Паспорт содержит замысел, редакционные решения, текущее состояние и историю. Команды эксплуатации находятся в docs/OPERATIONS.md.

- app/ и components/ — публичное издание и личная подборка в браузере.
- components/construction/ — учебная модель корпуса, сценарий из четырёх этапов и лист планёрки. Сценарий и правила подбора публикаций находятся в stage-data.ts, геометрия — в model-geometry.ts. Отдельного адреса у корпуса нет.
- portal/v12/ — интерфейс портала V12: главная, статьи, «Мой фокус», «Практика», «Моё». Публичные файлы лежат в `portal/v12/site` и после `npm run build:stage1` заменяют страницы в `out`. Модели практики остаются отдельным документом `assets/practice-v5.html`. Числа моделей и тексты карточек не менять без сверки с `portal/v12/docs`.
- practice/v5/ — прежняя автономная сборка четырёх моделей. Публичный экран практики берётся из `portal/v12`, а не из этой папки.
- content/ — проверенные редакционные материалы запуска. sources/ — каталог первоисточников.
- lib/ — SQLite, типы и чтение выпусков. worker/ — загрузка, проверка, ограничение расходов и публикация.
- public/media/ — оптимизированные иллюстрации. deploy/ — изолированное размещение. tests/ — проверки.
- public/brand/ и public/fonts/ — знак и локальная типографика TE EN. Ориентиры по фирменному стилю и исходные эталоны приведены в разделе «Оформление и материалы» паспорта.
- var/ — локальное состояние. Оно исключено из Git. Ключи передаются через окружение.

При изменении поведения обновите профильную инструкцию и добавьте датированную запись в паспорт. Укажите, что проверено и что зависит от внешних доступов. Не меняйте факты оригинала ради выразительности заголовка.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
