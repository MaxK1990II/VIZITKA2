#!/usr/bin/env python3
"""Check deploy output, metadata, offline completeness and atomic release/rollback.

Uses only Python's standard library. Never contacts or changes a production server.
"""
from __future__ import annotations
import argparse
from collections import Counter
from datetime import date
from email.utils import parsedate_to_datetime
from html.parser import HTMLParser
import importlib.util
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
from urllib.parse import unquote, urlsplit
import xml.etree.ElementTree as ET
import zipfile

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('teen_build', ROOT / 'build.py')
build = importlib.util.module_from_spec(spec)
spec.loader.exec_module(build)


class HTMLAudit(HTMLParser):
    def __init__(self, source):
        super().__init__(convert_charrefs=True)
        self.tags, self.ids, self.structured, self.noscript_text = [], [], [], []
        self.in_noscript, self.in_schema, self.schema_text = False, False, []
        self.feed(source)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        self.tags.append((tag, attrs))
        if attrs.get('id'):
            self.ids.append(attrs['id'])
        if tag == 'noscript':
            self.in_noscript = True
        if tag == 'script' and attrs.get('type') == 'application/ld+json':
            self.in_schema, self.schema_text = True, []

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)

    def handle_data(self, text):
        if self.in_schema:
            self.schema_text.append(text)
        if self.in_noscript:
            self.noscript_text.append(text)

    def handle_endtag(self, tag):
        if tag == 'noscript':
            self.in_noscript = False
        if tag == 'script' and self.in_schema:
            self.structured.append(json.loads(''.join(self.schema_text)))
            self.in_schema = False


def extract_assignment(source, name):
    prefix = 'window.' + name + '='
    if prefix not in source:
        raise AssertionError('Missing assignment: ' + name)
    return json.JSONDecoder().raw_decode(source.split(prefix, 1)[1].lstrip())[0]


def require(condition, message):
    if not condition:
        raise AssertionError(message)


def run(arguments, success=True):
    result = subprocess.run([sys.executable, *map(str, arguments)], cwd=ROOT, capture_output=True, text=True)
    require((result.returncode == 0) == success,
            f'Command returned {result.returncode}: {arguments}\n{result.stdout}\n{result.stderr}')
    return json.loads(result.stdout) if success and result.stdout.strip() else result


def check_site(dist, standalone):
    data_source = (dist / 'assets/data.js').read_text(encoding='utf-8')
    config = extract_assignment(data_source, 'TEEN_CONFIG')
    media = extract_assignment(data_source, 'TEEN_MEDIA')
    catalog = json.loads((dist / 'catalog.json').read_text(encoding='utf-8'))
    articles = catalog['articles']
    require(catalog == build.load_catalog(), 'dist/catalog.json differs from the current editorial catalog; rebuild')
    require(extract_assignment(data_source, 'TEEN_NEWS') == catalog, 'Browser catalog and public catalog differ')
    require(config['mode'] == 'static' and config['hasServerCollector'] is False, 'Wrong static configuration')
    base, origin = config['basePath'], config['siteUrl']
    origin_parts = urlsplit(origin)

    def url(path):
        return origin + base + '/' + path.lstrip('/')

    checked_links = 0

    def local_reference(value, context):
        nonlocal checked_links
        parts = urlsplit(value)
        if not value or value.startswith(('#', 'data:', 'blob:', 'mailto:', 'tel:')):
            return
        if parts.netloc and parts.netloc != origin_parts.netloc:
            return
        path = unquote(parts.path)
        if not path.startswith('/'):
            path = '/' + path
        if base:
            # An absolute link outside the mount can be a genuine source link.
            if parts.netloc and not path.startswith(base + '/'):
                return
            require(path == base or path.startswith(base + '/'), f'Link ignores base path in {context}: {value}')
            path = path[len(base):]
        target = dist / path.lstrip('/')
        if path.endswith('/') or target.is_dir():
            target = target / 'index.html'
        require(target.is_relative_to(dist) and target.is_file(), f'Missing local target in {context}: {value}')
        checked_links += 1

    html_files = sorted(dist.rglob('*.html'))
    for path in html_files:
        source = path.read_text(encoding='utf-8')
        require(not re.search(r'@@[A-Z_]+@@', source), f'Unresolved marker in {path}')
        if path != dist / 'assets/practice-v5.html':
            require(not re.search(r'data:(?:video/|font/)[^;]+;base64,', source), f'Embedded video/font in static {path}')
        else:
            require(source == (ROOT / 'practice/index.html').read_text(encoding='utf-8'), 'Static practice differs from built V5')
        audit = HTMLAudit(source)
        duplicate_ids = [key for key, count in Counter(audit.ids).items() if count > 1]
        require(not duplicate_ids, f'Duplicate IDs in {path.name}: {duplicate_ids}')
        for tag, attrs in audit.tags:
            for attr in ('src', 'href', 'poster'):
                if attrs.get(attr):
                    local_reference(attrs[attr], path.relative_to(dist))
    for filename in ('assets/data.js', 'assets/site.css'):
        source = (dist / filename).read_text(encoding='utf-8')
        require(not re.search(r'data:(?:video/|font/)[^;]+;base64,', source), f'Embedded media/font in {filename}')
    for match in re.finditer(r'url\(\s*["\']?([^\)"\']+)["\']?\s*\)', (dist / 'assets/site.css').read_text(encoding='utf-8')):
        local_reference(match[1].strip(), 'assets/site.css')
    for key, record in media.items():
        renditions = {'default': record, **record.get('variants', {})}
        for rendition, variant in renditions.items():
            for field in ('src', 'poster'):
                if variant.get(field):
                    require(variant[field].startswith(base + '/assets/'), f'Nonlocal static media {key}.{rendition}.{field}')
                    local_reference(variant[field], key + '.' + rendition + '.' + field)
        if record.get('variants'):
            require(set(record['variants']) == {'landscape', 'portrait'}, 'Expected both media compositions for ' + key)
            wide, tall = record['variants']['landscape'], record['variants']['portrait']
            require(wide['width'] * 10 == wide['height'] * 16, 'Wrong landscape aspect for ' + key)
            require(tall['width'] < tall['height'], 'Wrong portrait aspect for ' + key)
            require(record['src'] == wide['src'] and record['poster'] == wide['poster'], 'Default must be the landscape rendition for ' + key)

    expected_ids = {a['id'] for a in articles}
    actual_ids = {p.parent.name for p in (dist / 'article').glob('*/index.html')}
    require(expected_ids == actual_ids, 'Article route coverage differs from the catalog')
    live_inventory = ROOT / 'content/live-inventory.json'
    if live_inventory.is_file():
        live_ids = {a['id'] for a in json.loads(live_inventory.read_text(encoding='utf-8'))}
        require(live_ids <= actual_ids, 'Previously published article IDs lost their routes: ' + ', '.join(sorted(live_ids - actual_ids)))
    for article in articles:
        source = (dist / 'article' / article['id'] / 'index.html').read_text(encoding='utf-8')
        audit = HTMLAudit(source)
        canonical = [a['href'] for t, a in audit.tags if t == 'link' and a.get('rel') == 'canonical']
        require(canonical == [url('/article/' + article['id'] + '/')], 'Wrong canonical for ' + article['id'])
        require(len(audit.structured) == 1, 'Expected one Article object for ' + article['id'])
        schema = audit.structured[0]
        require(schema['headline'] == article['title'] and schema['description'] == article['summary'], 'Article structured text differs from catalog')
        require(schema['url'] == canonical[0] and schema['mainEntityOfPage'] == canonical[0], 'JSON-LD URL differs from canonical')
        require('author' not in schema and 'timeRequired' not in schema, 'Invented author or reading-time structured data')
        for source_key, schema_key in [('publishedAtISO', 'datePublished'), ('editorialUpdatedAt', 'dateModified')]:
            require(schema.get(schema_key) == build.valid_date(article.get(source_key)), f'{schema_key} differs from confirmed data for {article["id"]}')
        require(schema.get('citation') == article.get('source', {}).get('url'), 'Article citation differs from source')
        local_reference(schema['image'], 'JSON-LD image')
        fallback = ' '.join(audit.noscript_text)
        # v11 exposes the news itself; retired assignments are not part of the reader.
        for text in [article['title'], article['summary']]:
            if text:
                require(text in fallback, 'Article is incomplete without JavaScript: ' + article['id'])
        for retired in ['Проверить у себя', 'План проверки · рекомендация редакции', 'Вопрос для команды']:
            require(retired not in fallback, 'Retired assignment in noscript: ' + article['id'])
        for paragraph in article.get('paragraphs', []):
            text = paragraph if isinstance(paragraph, str) else paragraph.get('text', '')
            require(text in fallback, 'Missing paragraph in noscript for ' + article['id'])

    sitemap = ET.parse(dist / 'sitemap.xml').getroot()
    namespace = {'s': 'http://www.sitemaps.org/schemas/sitemap/0.9'}
    sitemap_urls = [node.text for node in sitemap.findall('s:url/s:loc', namespace)]
    required_urls = {url(path) for view, path in build.VIEW_PATHS.items() if view not in {'saved', 'personal'}} | {url('/article/' + a['id'] + '/') for a in articles}
    require(set(sitemap_urls) == required_urls and len(sitemap_urls) == len(required_urls), 'Sitemap coverage or uniqueness error')
    for value in sitemap_urls:
        local_reference(value, 'sitemap.xml')
    for node in sitemap.findall('s:url/s:lastmod', namespace):
        date.fromisoformat(node.text)
    channel = ET.parse(dist / 'rss.xml').getroot().find('channel')
    items = channel.findall('item')
    news = {url('/article/' + a['id'] + '/'): a for a in articles if a.get('kind') == 'news'}
    require(len(items) == len(news), 'RSS does not contain each news item exactly once')
    guids = []
    for item in items:
        link = item.findtext('link')
        require(link in news, 'Unexpected RSS article link')
        require(item.findtext('title') == news[link]['title'], 'Wrong RSS title')
        require(item.findtext('description') == news[link]['summary'], 'Wrong RSS description')
        guids.append(item.findtext('guid'))
        published = item.findtext('pubDate')
        require(bool(published) == bool(build.valid_date(news[link].get('publishedAtISO'))), 'Invented or absent RSS date')
        if published:
            require(parsedate_to_datetime(published).date().isoformat() == news[link]['publishedAtISO'], 'RSS date differs from catalog')
    require(len(guids) == len(set(guids)), 'Duplicate RSS guid')
    health = json.loads((dist / 'health.json').read_text(encoding='utf-8'))
    require(health['articles'] == len(articles) and health['serverCollector'] is False, 'Health claims do not match this static package')
    index = json.loads((dist / 'content-index.json').read_text(encoding='utf-8'))
    require({a['id'] for a in index} == expected_ids, 'Public search index is incomplete')
    manifest = json.loads((dist / 'manifest.webmanifest').read_text(encoding='utf-8'))
    require(manifest['start_url'] == base + '/' and manifest['scope'] == base + '/', 'Manifest ignores base path')
    for icon in manifest['icons']:
        local_reference(icon['src'], 'webmanifest icon')
    require('404' in (dist / '404.html').read_text(encoding='utf-8'), 'Missing explicit 404 page')
    require('=404' in (ROOT / 'deploy/nginx-http.conf.example').read_text(encoding='utf-8'), 'Nginx must return real unknown-route 404s')

    offline = standalone.read_text(encoding='utf-8')
    offline_audit = HTMLAudit(offline)
    require(extract_assignment(offline, 'TEEN_CONFIG')['mode'] == 'standalone', 'Wrong standalone mode')
    require(extract_assignment(offline, 'TEEN_NEWS') == catalog, 'Standalone catalog differs from the site')
    for record in extract_assignment(offline, 'TEEN_MEDIA').values():
        for variant in [record, *record.get('variants', {}).values()]:
            for field in ('src', 'poster'):
                if variant.get(field):
                    require(variant[field].startswith('data:'), 'Standalone media depends on a local or remote file')
    practice_data = extract_assignment(offline, 'TEEN_PRACTICE_DATA')
    require(practice_data['html'] == (dist / 'assets/practice-v5.html').read_text(encoding='utf-8'), 'Standalone practice differs from served practice')
    require(set(practice_data['previews']) == {'electrical', 'fan', 'foundation', 'crane'}, 'Missing practice preview')
    require(all(value.startswith('data:image/svg+xml;base64,') for value in practice_data['previews'].values()), 'External standalone practice preview')
    practice_static = extract_assignment((dist / 'assets/practice-data.js').read_text(encoding='utf-8'), 'TEEN_PRACTICE_DATA')
    require(practice_static['html'] is None, 'Practice duplicated into static data')
    local_reference(practice_static['url'], 'practice document')
    for value in practice_static['previews'].values():
        local_reference(value, 'practice preview')
    practice_audit = HTMLAudit(practice_data['html'])
    for tag, attrs in practice_audit.tags:
        if tag in {'script', 'img', 'video', 'source', 'iframe', 'audio'} and attrs.get('src'):
            require(attrs['src'].startswith(('data:', '#')), 'Practice has a runtime dependency outside the one HTML')
    for tag, attrs in offline_audit.tags:
        if tag in {'script', 'img', 'video', 'source', 'iframe', 'audio'}:
            for field in ('src', 'poster'):
                if attrs.get(field):
                    require(attrs[field].startswith(('data:', '#')), f'Standalone auto-loads external {tag}.{field}')
        if tag == 'link' and attrs.get('rel') in {'stylesheet', 'icon', 'preload'}:
            require(attrs.get('href', '').startswith('data:'), 'Standalone loads a separate style, font or icon')
    styles = re.findall(r'<style\b[^>]*>([\s\S]*?)</style>', offline)
    for match in re.finditer(r'url\(\s*["\']?([^\)"\']+)["\']?\s*\)', '\n'.join(styles)):
        require(match[1].strip().startswith(('data:', '#')), 'Standalone CSS depends on a separate resource')
    return {'articles': len(articles), 'news': len(news), 'htmlPages': len(html_files), 'localReferences': checked_links,
            'siteUrl': origin, 'basePath': base, 'standaloneSelfContained': True, 'practiceModels': 4, 'embeddedPracticeMatchesStatic': True}


def check_release_lifecycle(dist):
    with tempfile.TemporaryDirectory(prefix='teen-deploy-test-') as temporary:
        temp = Path(temporary)
        destination = temp / 'hosted'
        incoming = destination / 'incoming'
        incoming.mkdir(parents=True)
        tool = incoming / 'release.py'
        shutil.copy2(ROOT / 'deploy/release.py', tool)
        first = temp / 'first.zip'
        one = run([tool, 'package', '--source', dist, '--output', first])
        run([tool, 'verify', '--archive', first])
        with zipfile.ZipFile(first) as archive:
            require('public/review.html' not in archive.namelist(), 'QA helper leaked into release')
        if os.name != 'posix':
            # Windows does not provide the Linux deployment's symlink semantics
            # without additional privileges. Packaging remains fully testable.
            corrupt = temp / 'corrupt.zip'
            with zipfile.ZipFile(first) as original, zipfile.ZipFile(corrupt, 'w') as changed:
                for info in original.infolist():
                    body = original.read(info.filename)
                    changed.writestr(info, body + b'changed' if info.filename == 'public/index.html' else body)
            run([tool, 'verify', '--archive', corrupt], success=False)
            traversal = temp / 'traversal.zip'
            shutil.copy2(first, traversal)
            with zipfile.ZipFile(traversal, 'a') as archive:
                archive.writestr('../escaped.txt', 'invalid')
            run([tool, 'verify', '--archive', traversal], success=False)
            return {'archiveVerified': True, 'checksumRejection': True, 'traversalRejection': True,
                    'activation': 'not-run: atomic symlink activation is a Linux/POSIX deployment check'}
        run([tool, 'install', '--archive', first, '--destination', destination])
        require(not (destination / 'current').exists(), 'Install without --activate changed current')
        run([tool, 'install', '--archive', first, '--destination', destination, '--activate'])
        require((destination / 'current').is_symlink(), 'Activation did not create a symlink')
        require((destination / 'current/public/index.html').is_file(), 'Activated document root is missing')

        second_source = temp / 'second-source'
        shutil.copytree(dist, second_source)
        health = json.loads((second_source / 'health.json').read_text(encoding='utf-8'))
        health['testRelease'] = 2
        (second_source / 'health.json').write_text(json.dumps(health), encoding='utf-8')
        second = temp / 'second.zip'
        two = run([tool, 'package', '--source', second_source, '--output', second])
        run([tool, 'install', '--archive', second, '--destination', destination, '--activate'])
        state = run([tool, 'status', '--destination', destination])
        require(state == {'current': two['releaseId'], 'previous': one['releaseId']}, 'Second activation did not preserve previous')
        run([tool, 'rollback', '--destination', destination])
        state = run([tool, 'status', '--destination', destination])
        require(state == {'current': one['releaseId'], 'previous': two['releaseId']}, 'Rollback did not restore the previous release')

        corrupt = temp / 'corrupt.zip'
        with zipfile.ZipFile(first) as original, zipfile.ZipFile(corrupt, 'w') as changed:
            for info in original.infolist():
                data = original.read(info.filename)
                changed.writestr(info, data + b'changed' if info.filename == 'public/index.html' else data)
        run([tool, 'install', '--archive', corrupt, '--destination', destination, '--activate'], success=False)
        require(run([tool, 'status', '--destination', destination]) == state, 'Damaged archive changed the active release')

        traversal = temp / 'traversal.zip'
        shutil.copy2(first, traversal)
        with zipfile.ZipFile(traversal, 'a') as archive:
            archive.writestr('../escaped.txt', 'invalid')
        rejected_destination = temp / 'should-not-exist'
        run([tool, 'install', '--archive', traversal, '--destination', rejected_destination, '--activate'], success=False)
        require(not rejected_destination.exists() and not (temp / 'escaped.txt').exists(), 'Invalid archive wrote files before rejection')
        return {'install': True, 'activate': True, 'rollback': True, 'checksumRejection': True, 'traversalRejection': True}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--dist', default=str(ROOT / 'dist'))
    parser.add_argument('--standalone', default=str(ROOT / 'TE_EN_Portal_V12_Complete.html'))
    parser.add_argument('--skip-release', action='store_true', help='Check content only; skip temporary release lifecycle')
    args = parser.parse_args()
    result = check_site(Path(args.dist).resolve(), Path(args.standalone).resolve())
    if not args.skip_release:
        result['releaseLifecycle'] = check_release_lifecycle(Path(args.dist).resolve())
    print(json.dumps({'ok': True, **result}, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    try:
        main()
    except (AssertionError, ValueError, OSError, KeyError, ET.ParseError) as error:
        sys.exit('DEPLOY CHECK FAILED: ' + str(error))
