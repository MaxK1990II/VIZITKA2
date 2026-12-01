import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';

const require = createRequire(import.meta.url);
const { text } = require('../src/typography.js');
const NBSP = '\u00a0';
const mark = value => value.replaceAll('·', NBSP);
const normalizeSpaces = value => value.replace(/[\u00a0\u202f]/gu, ' ');

test('short Russian prepositions stay with the following word, including uppercase and quotation marks', () => {
  for (const prefix of ['в', 'во', 'на', 'к', 'ко', 'с', 'со', 'у', 'о', 'об', 'от', 'по', 'до', 'из', 'за', 'не', 'ни', 'а', 'и']) {
    assert.equal(text(`${prefix} проекте`), `${prefix}${NBSP}проекте`, prefix);
  }
  assert.equal(text('В проекте и «В новом» разделе'), mark('В·проекте и·«В·новом» разделе'));
});

test('particles attach backwards without replacing words or punctuation', () => {
  assert.equal(text('Проверьте же, можно ли оставить оба варианта.'), mark('Проверьте·же, можно·ли оставить оба варианта.'));
  assert.equal(text('Если бы модель прошла проверку'), mark('Если·бы модель прошла проверку'));
});

test('document identifiers preserve every character and attach their prefix', () => {
  assert.equal(text('СП 314.1325800.2017; ГОСТ 33120-2014; СНиП 41-01-2003.'), mark('СП·314.1325800.2017; ГОСТ·33120-2014; СНиП·41-01-2003.'));
  assert.equal(text('В ГОСТ Р 21.101-2020 и ГОСТ 33120 изменили ссылки.'), mark('В·ГОСТ·Р·21.101-2020 и·ГОСТ·33120 изменили ссылки.'));
  assert.equal(text('Изменение № 6, п. 4.2 и рис. 3.'), mark('Изменение №·6, п.·4.2 и·рис.·3.'));
  assert.equal(text('ГОСТ Р ИСО 9001-2015'), mark('ГОСТ·Р·ИСО·9001-2015'));
});

test('numbers stay with engineering units, counts and grouped thousands', () => {
  assert.equal(text('Площадь 1,74 га; мощность 25 кВт; температура −12 °C.'), mark('Площадь 1,74·га; мощность 25·кВт; температура −12·°C.'));
  assert.equal(text('Стоимость 1 000 ₽ в месяц, 24 материала.'), mark('Стоимость 1·000·₽ в·месяц, 24·материала.'));
  assert.equal(text('Расход 1 000 000 л'), mark('Расход 1·000·000·л'));
  assert.equal(text('Габариты 250 × 250 мм'), mark('Габариты 250·×·250·мм'));
});

test('a calendar date can wrap before the year instead of becoming a long block', () => {
  assert.equal(text('Изменение № 6 от 7 июля 2026 года'), mark('Изменение №·6 от·7·июля 2026·года'));
  assert.equal(text('Опубликовано 26 ноября 2026 года.'), mark('Опубликовано 26·ноября 2026·года.'));
});

test('short software names and meaningful editorial combinations stay together', () => {
  assert.equal(text('Model Studio CS и CADLib: вышел SP3'), mark('Model·Studio·CS и·CADLib: вышел SP3'));
  assert.equal(text('Service Pack 3 для Model Studio'), mark('Service·Pack·3 для·Model·Studio'));
  assert.equal(text('ИИ + nanoCAD: от запроса к параметрическому объекту'), mark('ИИ·+·nanoCAD: от·запроса к·параметрическому объекту'));
  assert.equal(text('nanoCAD BIM Строительство 26 доступен для Linux'), mark('nanoCAD·BIM Строительство 26 доступен для·Linux'));
  assert.equal(text('TE EN — TECHNOPARK ENGINE'), mark('TE·EN — TECHNOPARK·ENGINE'));
});

test('functional chains stop at a useful break and never form a paragraph-sized block', () => {
  assert.equal(text('И в соответствии с новым документом в проекте.'), mark('И в·соответствии с·новым документом в·проекте.'));
  assert.equal(text('а и в не завершённом проекте'), mark('а и в не·завершённом проекте'));
  assert.equal(text('а и в проекте'), mark('а и·в·проекте'), 'at most two leading functional words may share a compact group');
  const long = 'а и в чрезвычайно-продолжительном-наименовании';
  assert.equal(text(long), long, 'do not form a meaningless “а и в” block when the noun cannot fit');
  for (const phrase of ['а и в не завершённом проекте', 'И в соответствии с новым документом в проекте.', 'По ГОСТ Р ИСО 9001-2015 в новой редакции']) {
    for (const group of text(phrase).split(/[ \t\r\n]/u).filter(part => part.includes(NBSP))) {
      assert.ok(group.length <= 24, `oversized group: ${group}`);
      assert.ok(group.split(NBSP).length <= 4, `too many words: ${group}`);
    }
  }
});

test('the crane-path card protects the meaningful pair without a long functional chain', () => {
  const original = 'СП 22, 45 и 47: три ссылки до и после изменения № 1.';
  const formatted = text(original);
  assert.equal(formatted, mark('СП·22, 45 и·47: три ссылки до и после·изменения №·1.'));
  assert.ok(!formatted.includes(mark('и·после')), 'the conjunction must not extend an already long preposition–noun pair');
  assert.equal(text('и не переносятся на другие скважины'), mark('и не·переносятся на·другие скважины'));
  assert.equal(text(formatted), formatted);
});

test('software versions and calendar dates are not mistaken for numbers measured in seconds', () => {
  assert.equal(text('Сборка 0.9.1 с идентификатором 112de6e.'), mark('Сборка 0.9.1 с·идентификатором 112de6e.'));
  assert.equal(text('26.11.2026 с новой публикацией'), mark('26.11.2026 с·новой публикацией'));
  assert.equal(text('Задержка 0,9 с; мощность 0.9 кВт.'), mark('Задержка 0,9·с; мощность 0.9·кВт.'));
});

test('links, mail addresses, paths and inline code remain byte-for-byte intact', () => {
  const cases = [
    'https://example.org/в/проект?x=1&name=СП-314#пункт-4',
    'www.example.org/a/b?download=1',
    'support+news@example.org',
    'mailto:team@example.org',
    'D:\\TECHNO_NEWS\\docs\\PROJECT.md',
    'file:///D:/TECHNO_NEWS/docs/PROJECT.md',
    '`в проекте и СП 314`',
    '```const title = "СП 314";```'
  ];
  for (const value of cases) assert.equal(text(value), value);
  assert.equal(text('Ссылка в https://example.org/в/проект?x=1 и support@example.org'), 'Ссылка в https://example.org/в/проект?x=1 и support@example.org');
  assert.equal(text('Код `в проекте и СП 314` и СП 60'), mark('Код `в проекте и СП 314` и·СП·60'));
});

test('author whitespace, line boundaries and supplied nonbreaking spaces are preserved', () => {
  const original = '  в  проекте\nна\nобъекте\tи\tвентиляции\r\nСП  314  ';
  assert.equal(text(original), original);
  assert.equal(text('в проекте\nна объекте'), mark('в·проекте\nна·объекте'));
  assert.equal(text('1\u202f000\u00a0₽'), '1\u202f000\u00a0₽');
  assert.equal(text('в\u00a0самом\u00a0длинном\u00a0авторском\u00a0заголовке'), 'в\u00a0самом\u00a0длинном\u00a0авторском\u00a0заголовке');
  assert.equal(text('в: проекте, и, разделе'), 'в: проекте, и, разделе');
});

test('formatting is idempotent for mixed cases and never changes textual content', () => {
  const cases = [
    'В ГОСТ Р 21.101-2020 и ГОСТ 33120 изменили ссылки.',
    'а и в не завершённом проекте',
    'И в соответствии с новым документом в проекте.',
    'в и проекте',
    'Service Pack 3 для Model Studio CS',
    'От 7 июля 2026 года: 1 000 ₽ в месяц.',
    'Габариты 250 × 250 мм',
    'Код `в проекте и СП 314` и СП 60',
    'И т. д., и т. п., т. е. коротко.'
  ];
  for (const original of cases) {
    const formatted = text(original);
    assert.equal(text(formatted), formatted, original);
    assert.equal(normalizeSpaces(formatted), original, original);
  }
});

test('catalog strings retain their original words and are safe to format repeatedly', () => {
  const catalog = JSON.parse(readFileSync(new URL('../content/catalog.json', import.meta.url), 'utf8'));
  let count = 0;
  const inspect = value => {
    if (typeof value === 'string') {
      const formatted = text(value);
      assert.equal(normalizeSpaces(formatted), normalizeSpaces(value), value);
      assert.equal(text(formatted), formatted, value);
      count += 1;
    } else if (Array.isArray(value)) value.forEach(inspect);
    else if (value && typeof value === 'object') Object.values(value).forEach(inspect);
  };
  inspect(catalog);
  assert.ok(count > 100, 'the actual news catalog must be covered');
});

test('empty values and scalar input have predictable output', () => {
  assert.equal(text(null), '');
  assert.equal(text(undefined), '');
  assert.equal(text(''), '');
  assert.equal(text(314), '314');
  assert.equal(text('СНиП-41-01-2003'), 'СНиП-41-01-2003');
});
