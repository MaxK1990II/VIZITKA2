from pathlib import Path

root = Path(__file__).resolve().parent
html = (root / 'index.template.html').read_text()
for token, name in [
    ('FONTS', 'fonts.css'), ('STYLES', 'styles.css'), ('ELECTRICAL_CSS','electrical.css'), ('FAN_CSS','fan.css'), ('FOUNDATION_CSS','foundation.css'),
    ('TYPOGRAPHY', 'typography.js'), ('MODELS', 'models.js'),
    ('CRANE_MODEL', 'crane-model.js'), ('ELECTRICAL_MODEL','electrical-model.js'), ('FAN_MODEL','fan-model.js'), ('FOUNDATION_MODEL','foundation-model.js'), ('VISUALS', 'visuals.js'),
    ('CRANE_VISUALS', 'crane-visuals.js'), ('ELECTRICAL_VISUALS','electrical-visuals.js'), ('FAN_VISUALS','fan-visuals.js'), ('FOUNDATION_VISUALS','foundation-visuals.js'), ('APP', 'app.js')
]:
    html = html.replace('@@' + token + '@@', (root / name).read_text())
assert '@@' not in html
(root / 'index.html').write_text(html)
(root / 'dist').mkdir(exist_ok=True)
(root / 'dist/index.html').write_text(html)
print(f'Built {len(html.encode()):,} bytes')
