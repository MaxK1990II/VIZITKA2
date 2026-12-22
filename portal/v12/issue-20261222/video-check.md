# Первичные видео выпуска 22 декабря 2026 года

Проверка 22.12.2026, 22:35–22:39 МСК. **При лимите портала 16 секунд все 12 плееров дошли до тайм-аута.** На этой сети для каждого материала нужна видимая ссылка на оригинал сразу при открытии. При увеличенном ожидании два MP4 показали первые кадры, устойчивое воспроизведение не подтверждено ни для одного ролика.

## Что увидел Chrome

В таблице приведён результат при увеличенном ожидании. В отдельном прогоне с таймером 16 с результат одинаков для каждой строки. Ссылки в последней колонке ведут на страницы источников по редакционным данным. Их воспроизведение вне портала отдельно не проверялось. Все даты в таблице относятся к 2026 году.

| Раздел и материал | Контекст и дата | Проверенный адрес | При долгом ожидании | Ссылка для читателя |
|---|---|---|---|---|
| nn · `nn-evdokia` | ННТВ, 17.12 | [RUTUBE](https://rutube.ru/play/embed/a35fa026ee6869b186f89c9354d6a89a) | Нет кнопки | [Оригинал](https://rutube.ru/video/a35fa026ee6869b186f89c9354d6a89a/) |
| nn · `nn-sormovo` | Судно, архив 28.09. Сюжет о строительстве, не о декабрьском ПО | [RUTUBE](https://rutube.ru/play/embed/2458b84fb70f088fa24f344e1778c47f) | Нет кнопки | [Оригинал](https://rutube.ru/video/2458b84fb70f088fa24f344e1778c47f/) |
| ru · `poronaysk-water` | Поронайск, стройка 03.08, до открытия | [RUTUBE](https://rutube.ru/play/embed/4e3d108f82e05b2b1a677a0e6a13453d) | Нет кнопки | [Оригинал](https://rutube.ru/video/4e3d108f82e05b2b1a677a0e6a13453d/) |
| ru · `komi-ant` | АНТ-1000ПМ, показ модели 05.08, до поставки | [RUTUBE](https://rutube.ru/play/embed/5b05081aadf7366d9fc4bf8a1ecba1f1) | Нет кнопки | [Оригинал](https://rutube.ru/video/5b05081aadf7366d9fc4bf8a1ecba1f1/) |
| world · `qingdao-sitc-depot` | Циндао, QTV 15.12, материал SITC 18.12 | [MP4](https://staticmeta.qtv.com.cn/mcmvista-outer/media/smqvzzgq6ihi9njtw8e/mcp/transcode/fixedResolution/RESOLUTION_720P.mp4) | 1,13 с, 28 кадров | [QTV](https://www.qtv.com.cn/qingdao/system/2026/12/15/016193042.shtml) |
| world · `jintang-yongan` | Чанша, статья 18.12, каталог MP4 датирован 19.12 | [MP4](https://vod-benshipin-xhncloud.voc.com.cn/2026/12/19/202612191145502830518_HD.mp4) | 0,73 с, 22 кадра | [Статья с видео](https://sxdsb.voc.com.cn/content/34556148) |
| world · `hornsea-three` | Hornsea 3, кабели 12.03, архив | [YouTube](https://www.youtube-nocookie.com/embed/cq1mIVR-RTI) | Нет кнопки | [Оригинал](https://www.youtube.com/watch?v=cq1mIVR-RTI) |
| world · `starship-flight-16` | Starship, съёмка 21.12, публикация видео 22.12 | [YouTube](https://www.youtube-nocookie.com/embed/XnAk9L92S1k) | Нет кнопки | [Оригинал](https://www.youtube.com/watch?v=XnAk9L92S1k) |
| world · `nene-bridge` | Нен, пробная сборка. Дата новости 15.12 | [Wistia](https://fast.wistia.net/embed/iframe/m4murnumgf) | Оболочка, старт не подтверждён | [Network Rail](https://www.networkrailmediacentre.co.uk/news/network-rail-reaches-major-milestone-ahead-of-northampton-bridge-replacement-this-christmas) |
| world · `saxony-rb86` | RB 86, демонстрационная поездка 09.12 | [YouTube](https://www.youtube-nocookie.com/embed/CM_Wj9aQFTw) | Нет кнопки | [Оригинал](https://www.youtube.com/watch?v=CM_Wj9aQFTw) |
| lessons · `yard-load` | Liebherr LRS 545, дата видео не указана | [YouTube](https://www.youtube-nocookie.com/embed/I3CFwyBDqSs) | Нет кнопки | [Оригинал](https://www.youtube.com/watch?v=I3CFwyBDqSs) |
| lessons · `warehouse-light` | TRILUX, отдельный проект Taskin, дата видео не указана | [YouTube](https://www.youtube-nocookie.com/embed/mauvmz-Azvg) | Нет кнопки | [Оригинал](https://www.youtube.com/watch?v=mauvmz-Azvg) |

## Причины и границы вывода

- **RUTUBE, 4 из 4.** Документ iframe вернул HTTP 200. Через 94 с оставался незавершённым запрос `static.rutube.ru/raichu-embed/index.d7c8eadff14773954c0b.js`. Внутри плеера не появились кнопка запуска и элемент video.
- **YouTube, 5 из 5.** HTTP 200 для iframe на www.youtube-nocookie.com. К концу ожидания около 94 с оставался незавершённым запрос `/s/player/e03ac44d/player_embed_tcl.vflset/ru_RU/base.js`. Кнопка запуска и video не появились.
- **Wistia.** HTTP 200. Примерно на 69-й секунде появилась оболочка с длительностью 0:27, выполнен клик в центре плеера. До конца ожидания не зафиксированы движение времени и кадры. В консоли ошибки timeout, запрос модуля `hls_video.js` ещё не завершился. Для читателя предпочтительна страница Network Rail.
- **Прямые MP4.** Оба сервера ответили HTTP 206. При первом длинном запуске в Циндао положительное время впервые отмечено через 18,9 с, в Чанше через 19,9 с. Длительности из браузера 90,602 и 42,68 с соответственно. В повторе с ожиданием около 94 с достигнуты те же 1,13 и 0,73 с. В обоих случаях в конце readyState = 2, дальнейшего продвижения не наблюдалось. Простое увеличение тайм-аута не гарантирует просмотра.

Это наблюдение на одной сети с параллельными загрузками. По нему нельзя установить причину задержек у оператора связи, считать ролики удалёнными или утверждать, что автор запретил встраивание. Домен опубликованного журнала и другие сети не проверялись.

## Метод

Локальная HTTP-страница на 127.0.0.1, системный Chrome 159.0.8154.113 в headless через Playwright. Браузер запущен с отключённым звуком. Внешние ответы реальные, без подмены, обхода ограничений, скачивания файлов или записи видео. В песочнице первоначально не работал DNS, все выводы выше получены при повторных запусках с доступом к сети.

1. В прогоне по логике [app.js](../site/assets/app.js) кнопка создаёт iframe с запретом autoplay и strict-origin-when-cross-origin либо HTML video с controls, playsInline и muted. Для MP4 отдельный клик по управлению. Через 16 с без load у iframe или loadedmetadata у MP4 элемент удаляется. До четырёх страниц одновременно.
2. Диагностические прогоны без удаления через 16 с, до шести страниц параллельно. У iframe разрешение autoplay в allow, без параметра автоматического старта, клик по доступной кнопке или центру плеера. Для MP4 вызов play по кнопке открытия без звука. Наблюдались сетевые ответы, состояние интерфейса, currentTime, readyState и счётчик totalVideoFrames. HTTP-ответ и появление оболочки сами по себе не подтверждают показ кадров.

Выборка из полей videoSource файлов [nn](nn.json), [ru](ru.json), [world](world.json) и [lessons](lessons.json). Даты и контекст сверены по [нижегородским](nn-sources.md), [российским](ru-sources.md) и [международным](world-sources.md) заметкам. Единого sources.md в каталоге на момент проверки нет. Резервы и материалы без основного видео исключены.
