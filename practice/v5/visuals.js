/* TE EN · compact SVG scenes with direct-manipulation targets.
 * Geometry and ARIA values are derived from the supplied model state.
 * Event handling, calculation, focus management and animation belong to app.js. */
(function () {
  'use strict';
  const C = {
    ink: '#0a2131', teal: '#006d67', soft: '#dcece5', pale: '#eff7f2',
    line: '#a6beb4', muted: '#516d71', white: '#ffffff',
    good: '#087155', warn: '#b36a35', warnSoft: '#fcf0e5'
  };
  const finite = (n, fallback) => Number.isFinite(Number(n)) ? Number(n) : fallback;
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const f = (n, digits = 0) => Number(n).toLocaleString('ru-RU', { maximumFractionDigits: digits });
  const fixed = (n, digits = 2) => Number(n).toLocaleString('ru-RU', { maximumFractionDigits: digits, minimumFractionDigits: digits });
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const open = (type, label, height = 260) => `<svg xmlns="http://www.w3.org/2000/svg" class="lab-scene scene-${type}" viewBox="0 0 480 ${height}" role="group" aria-label="${esc(label)}" style="font-family:'IBM Plex Sans',Arial,sans-serif">`;
  const tone = pass => pass ? C.good : C.warn;
  // All state changes keep the same SVG structure. Stable keys make values and
  // geometry patchable without detaching focus, pointer targets or the rotor.
  function keyed(markup, kind) {
    let index = 0;
    return markup.replace(/<([a-z][\w-]*)([^<>]*?)>/g, (full, tag, attrs) => {
      const key = `${kind}-${index++}`;
      return /\bdata-key=/.test(attrs) ? full : `<${tag} data-key="${key}"${attrs}>`;
    });
  }

  function electrical(m = {}) {
    const inA = finite(m.inA, 10), icn = finite(m.icn, 3);
    const Ib = finite(m.Ib, 14), Iz = finite(m.Iz, 18), Ik = finite(m.Ik, 4.2);
    const nominalPass = m.loadOK === true && m.cableOK === true;
    const capacityPass = m.capacityOK === true;
    const label = `Условная схема линии. Нагрузка ${f(Ib)} ампер, допустимый ток кабеля ${f(Iz)} ампер, ожидаемый ток КЗ ${f(Ik, 1)} килоампер. Нажмите на маркировку аппарата, чтобы изменить номинал или отключающую способность.`;
    return keyed(open('electrical', label, 300) + `
      <g data-key="conductors" fill="none" stroke="${C.ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M48 19H148V31"/>
        <path d="M148 255V280H453V97H425"/>
        <circle cx="48" cy="19" r="4" fill="${C.white}"/>
      </g>
      <text x="10" y="54" fill="${C.muted}" font-size="18">Сеть</text>
      <rect x="69" y="35" width="166" height="222" rx="14" fill="${C.ink}" opacity=".06" aria-hidden="true"/>
      <rect x="65" y="31" width="166" height="224" rx="14" fill="${C.white}" stroke="${C.line}" stroke-width="2"/>
      <rect x="136" y="26" width="24" height="12" rx="3" fill="#bed0c6" stroke="${C.muted}"/>
      <path d="M141 32h14" stroke="${C.muted}" stroke-width="1.5"/>
      <rect x="136" y="249" width="24" height="12" rx="3" fill="#bed0c6" stroke="${C.muted}"/>
      <path d="M141 255h14" stroke="${C.muted}" stroke-width="1.5"/>
      <text x="85" y="55" fill="${C.muted}" font-size="17" font-weight="500">QF · автомат</text>
      <g data-key="electrical-nominal-action" class="scene-action nominal-action" role="button" tabindex="0" data-cycle-field="inA" aria-label="Изменить номинальный ток: сейчас ${f(inA)} ампер" style="cursor:pointer;touch-action:manipulation">
        <rect class="scene-hit" x="77" y="64" width="142" height="82" rx="9" fill="${nominalPass ? C.pale : C.warnSoft}" stroke="${tone(nominalPass)}" stroke-width="2"/>
        <text x="148" y="91" text-anchor="middle" fill="${C.muted}" font-size="20">Номинал Iₙ</text>
        <text x="148" y="130" text-anchor="middle" fill="${C.ink}" font-size="40" font-weight="600">${f(inA)} А</text>
      </g>
      <g data-key="electrical-capacity-action" class="scene-action capacity-action" role="button" tabindex="0" data-cycle-field="icn" aria-label="Изменить отключающую способность: сейчас ${f(icn, 1)} килоампер" style="cursor:pointer;touch-action:manipulation">
        <rect class="scene-hit" x="77" y="156" width="142" height="82" rx="9" fill="${capacityPass ? C.pale : C.warnSoft}" stroke="${tone(capacityPass)}" stroke-width="2"/>
        <text x="148" y="182" text-anchor="middle" fill="${C.muted}" font-size="20">Icn</text>
        <text x="148" y="221" text-anchor="middle" fill="${C.ink}" font-size="34" font-weight="600">${f(icn, 1)} кА</text>
      </g>
      <g data-key="electrical-load" aria-label="Ток нагрузки">
        <rect x="266" y="37" width="159" height="108" rx="11" fill="${C.white}" stroke="#d4e2dd" stroke-width="1.5"/>
        <text x="281" y="65" fill="${C.muted}" font-size="21">Нагрузка Ib</text>
        <text x="281" y="111" fill="${C.ink}" font-size="34" font-weight="600">${f(Ib)} А</text>
        <path d="M390 89v5l-6 5 12 6-12 6 6 5v5" fill="none" stroke="${C.teal}" stroke-width="2.5" stroke-linejoin="round"/>
      </g>
      <g data-key="electrical-cable" aria-label="Допустимый ток кабеля">
        <rect x="266" y="160" width="159" height="108" rx="11" fill="${C.white}" stroke="#d4e2dd" stroke-width="1.5"/>
        <text x="281" y="190" fill="${C.muted}" font-size="21">Кабель Iz</text>
        <text x="281" y="231" fill="${C.ink}" font-size="34" font-weight="600">${f(Iz)} А</text>
        <text x="281" y="254" fill="${C.muted}" font-size="18">допустимый ток</text>
      </g>
    </svg>`, 'electrical');
  }

  function arc(cx, cy, r, start, end) {
    const point = a => [cx + r * Math.sin(a * Math.PI / 180), cy - r * Math.cos(a * Math.PI / 180)];
    const a = point(start), b = point(end), sweep = end - start;
    return `M${a[0].toFixed(3)} ${a[1].toFixed(3)}A${r} ${r} 0 ${sweep > 180 ? 1 : 0} 1 ${b[0].toFixed(3)} ${b[1].toFixed(3)}`;
  }

  function fan(m = {}) {
    const speed = clamp(finite(m.speed, finite(m.ratio, 1) * 100), 80, 120);
    const ratio = finite(m.ratio, speed / 100), q = finite(m.q, 10000), p = finite(m.p, 4);
    const targetQ = finite(m.targetQ, 11500), limitP = finite(m.limitP, 6.2);
    const cx = 124, cy = 127, r = 88, angle = -135 + (speed - 80) / 40 * 270;
    const thumbX = cx + r * Math.sin(angle * Math.PI / 180), thumbY = cy - r * Math.cos(angle * Math.PI / 180);
    const barX = 268, barW = 188;
    const qW = clamp(q / 13000, 0, 1) * barW, qMark = barX + clamp(targetQ / 13000, 0, 1) * barW;
    const pW = clamp(p / 8, 0, 1) * barW, pMark = barX + clamp(limitP / 8, 0, 1) * barW;
    const blade = `<path d="M124 127L113 114C94 106 87 84 101 76C119 66 137 85 135 105L131 116Z" fill="${C.teal}"/>`;
    const label = `Вентилятор. Частота ${f(speed)} процентов исходной. Расход ${f(q)} кубических метров в час при цели не ниже ${f(targetQ)}. Мощность на валу ${fixed(p)} киловатта при пределе ${f(limitP, 1)}. Поверните внешнее кольцо для изменения частоты.`;
    return keyed(open('fan', label) + `
      <circle cx="${cx}" cy="${cy}" r="70" fill="${C.white}" stroke="${C.line}" stroke-width="2"/>
      <circle cx="${cx}" cy="${cy}" r="61" fill="${C.soft}"/>
      <g data-key="fan-rotor" class="fan-rotor" data-animation-owned="true" data-cx="124" data-cy="127" aria-hidden="true">
        ${blade}<g transform="rotate(90 124 127)">${blade}</g><g transform="rotate(180 124 127)">${blade}</g><g transform="rotate(270 124 127)">${blade}</g>
        <circle cx="108" cy="88" r="6" fill="#efb24d" stroke="#fff" stroke-width="2"/>
      </g>
      <circle cx="${cx}" cy="${cy}" r="15" fill="${C.white}" stroke="${C.teal}" stroke-width="2"/>
      <circle cx="${cx}" cy="${cy}" r="5" fill="${C.teal}"/>
      <g data-key="fan-speed-ring" class="scene-action speed-ring" role="slider" tabindex="0" data-drag="fan" data-cx="124" data-cy="127" aria-label="Частота вращения вентилятора" aria-valuemin="80" aria-valuemax="120" aria-valuenow="${f(speed)}" aria-valuetext="${f(speed)} процентов от исходной частоты" style="cursor:grab;touch-action:none">
        <circle class="scene-hit" cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="transparent" stroke-width="66" pointer-events="stroke"/>
        <path d="${arc(cx,cy,r,-135,135)}" fill="none" stroke="#c9ddd3" stroke-width="9" stroke-linecap="round" pointer-events="none"/>
        <path d="${arc(cx,cy,r,-135,angle)}" fill="none" stroke="${C.teal}" stroke-width="9" stroke-linecap="round" pointer-events="none"/>
        <circle class="dial-thumb" cx="${thumbX.toFixed(3)}" cy="${thumbY.toFixed(3)}" r="13" fill="${C.teal}" stroke="${C.white}" stroke-width="4"/>
        <circle cx="${thumbX.toFixed(3)}" cy="${thumbY.toFixed(3)}" r="3" fill="${C.white}" pointer-events="none"/>
      </g>
      <text x="48" y="236" text-anchor="middle" fill="${C.muted}" font-size="20">80</text>
      <text x="200" y="236" text-anchor="middle" fill="${C.muted}" font-size="20">120</text>
      <text x="124" y="252" text-anchor="middle" fill="${C.ink}" font-size="30" font-weight="600">${f(speed)}%</text>
      <text x="${barX}" y="32" fill="${C.muted}" font-size="20">Расход, м³/ч</text>
      <text x="${barX}" y="72" fill="${C.ink}" font-size="35" font-weight="600">${f(q)}</text>
      <text x="${barX}" y="99" fill="${C.muted}" font-size="18">Цель ≥ ${f(targetQ)}</text>
      <rect x="${barX}" y="112" width="${barW}" height="10" rx="5" fill="#d2e2da"/>
      <rect x="${barX}" y="112" width="${qW.toFixed(3)}" height="10" rx="5" fill="${tone(q >= targetQ)}"/>
      <path d="M${qMark.toFixed(3)} 106V128" stroke="${C.ink}" stroke-width="2"/>
      <text x="${barX}" y="153" fill="${C.muted}" font-size="20">Мощность на валу</text>
      <text x="${barX}" y="192" fill="${C.ink}" font-size="31" font-weight="600">${fixed(p)} кВт</text>
      <text x="${barX}" y="218" fill="${C.muted}" font-size="18">Предел ≤ ${f(limitP,1)} кВт</text>
      <rect x="${barX}" y="231" width="${barW}" height="10" rx="5" fill="#d2e2da"/>
      <rect x="${barX}" y="231" width="${pW.toFixed(3)}" height="10" rx="5" fill="${tone(p <= limitP)}"/>
      <path d="M${pMark.toFixed(3)} 225V247" stroke="${C.ink}" stroke-width="2"/>
    </svg>`, 'fan');
  }

  function foundation(m = {}) {
    const B = clamp(finite(m.B, 2), 2, 3), L = finite(m.L, 6 / B);
    const N = finite(m.N, 600), M = finite(m.M, 180), e = finite(m.e, N ? M / N : 0);
    const pMin = finite(m.pMin, 10), pMax = finite(m.pMax, 190), limit = finite(m.limit, 170);
    const left = 40, scale = 64, w = B * scale, h = L * scale, right = left + w;
    const cx = left + w / 2, cy = 130, top = cy - h / 2, bottom = cy + h / 2, pointX = cx + e * scale;
    const plotLeft = 310, plotRight = 310 + B * 47, plotBottom = 220;
    const y = p => plotBottom - p / 220 * 150;
    const label = `Подошва площадью 6 квадратных метров. B ${fixed(B)} метра, L примерно ${fixed(L)} метра. N ${f(N)} килоньютонов, My ${f(M)} килоньютон-метров. Эксцентриситет направлен по x. Давление от ${fixed(pMin)} до ${fixed(pMax)} килопаскалей, учебная граница ${f(limit)}. Потяните ручку на правой грани, чтобы изменить B.`;
    return keyed(open('foundation', label, 280) + `
      <text x="${cx}" y="19" text-anchor="middle" fill="${C.muted}" font-size="18">N = ${f(N)} кН</text>
      <rect class="foundation-plan" x="${left}" y="${top.toFixed(3)}" width="${w.toFixed(3)}" height="${h.toFixed(3)}" rx="3" fill="${C.soft}" stroke="${C.line}" stroke-width="2"/>
      <path d="M${cx.toFixed(3)} ${(top-7).toFixed(3)}V${(bottom+7).toFixed(3)}M${left} ${cy}H${right.toFixed(3)}" fill="none" stroke="#a9c3b7" stroke-width="1.3" stroke-dasharray="5 5"/>
      <rect x="${(cx-14).toFixed(3)}" y="116" width="28" height="28" fill="#b6d6c7" stroke="#7a9c8d" stroke-width="1.4"/>
      <path d="M${cx.toFixed(3)} 90H${(right+13).toFixed(3)}" stroke="${C.ink}" stroke-width="1.8"/>
      <path d="M${(right+7).toFixed(3)} 85L${(right+15).toFixed(3)} 90L${(right+7).toFixed(3)} 95Z" fill="${C.ink}"/>
      <text x="${(right+23).toFixed(3)}" y="96" fill="${C.ink}" font-size="20">x</text>
      <circle cx="${pointX.toFixed(3)}" cy="130" r="5" fill="${C.warn}"/>
      <text x="${(pointX+10).toFixed(3)}" y="137" fill="#8e512c" font-size="18">N</text>
      <path d="M${cx.toFixed(3)} 150v8M${pointX.toFixed(3)} 150v8M${cx.toFixed(3)} 154H${pointX.toFixed(3)}" stroke="${C.warn}" stroke-width="1.5"/>
      <text x="${(cx+e*scale/2).toFixed(3)}" y="178" text-anchor="middle" fill="#8e512c" font-size="18">e = ${fixed(e)} м</text>
      <path d="M26 ${top.toFixed(3)}H34M26 ${bottom.toFixed(3)}H34M30 ${top.toFixed(3)}V${bottom.toFixed(3)}M${left} ${(bottom+11).toFixed(3)}v12M${right.toFixed(3)} ${(bottom+11).toFixed(3)}v12M${left} ${(bottom+17).toFixed(3)}H${right.toFixed(3)}" fill="none" stroke="${C.muted}" stroke-width="1.2"/>
      <text x="17" y="130" text-anchor="middle" transform="rotate(-90 17 130)" fill="${C.muted}" font-size="18">L ≈ ${fixed(L)} м</text>
      <text x="${cx.toFixed(3)}" y="${(bottom+41).toFixed(3)}" text-anchor="middle" fill="${C.ink}" font-size="23" font-weight="600">B = ${fixed(B)} м</text>
      <g data-key="foundation-grip" class="scene-action foundation-grip" role="slider" tabindex="0" data-drag="foundation" data-left="40" data-scale="64" aria-label="Ширина подошвы B" aria-orientation="horizontal" aria-valuemin="2" aria-valuemax="3" aria-valuenow="${B.toFixed(2)}" aria-valuetext="${fixed(B)} метра; L примерно ${fixed(L)} метра" style="cursor:ew-resize;touch-action:none">
        <rect class="scene-hit" x="${(right-33).toFixed(3)}" y="94" width="66" height="72" rx="24" fill="#ffffff" fill-opacity="0" pointer-events="all"/>
        <path d="M${right.toFixed(3)} ${top.toFixed(3)}V${bottom.toFixed(3)}" stroke="${C.teal}" stroke-width="4" pointer-events="none"/>
        <circle cx="${right.toFixed(3)}" cy="130" r="18" fill="${C.teal}" stroke="${C.white}" stroke-width="3"/>
        <path d="M${(right-5).toFixed(3)} 124V136M${right.toFixed(3)} 124V136M${(right+5).toFixed(3)} 124V136" stroke="${C.white}" stroke-width="2" stroke-linecap="round" pointer-events="none"/>
      </g>
      <text x="380" y="25" text-anchor="middle" fill="${C.muted}" font-size="21">Давление pmax</text>
      <text x="380" y="62" text-anchor="middle" fill="${C.ink}" font-size="30" font-weight="600">${fixed(pMax,1)} кПа</text>
      <path d="M300 70V220H460" fill="none" stroke="${C.line}" stroke-width="1.4"/>
      <polygon class="pressure-shape" points="${plotLeft},${plotBottom} ${plotLeft},${y(pMin).toFixed(3)} ${plotRight.toFixed(3)},${y(pMax).toFixed(3)} ${plotRight.toFixed(3)},${plotBottom}" fill="${pMax<=limit?'#9acbb5':'#d7bc98'}" fill-opacity=".6" stroke="${tone(pMax<=limit)}" stroke-width="2"/>
      <path d="M300 ${y(limit).toFixed(3)}H460" stroke="${C.warn}" stroke-width="1.5" stroke-dasharray="5 5"/>
      <text x="290" y="${(y(limit)+6).toFixed(3)}" text-anchor="end" fill="#8e512c" font-size="18">${f(limit)}</text>
      <text x="${plotLeft}" y="246" fill="${C.muted}" font-size="19">${fixed(pMin,1)}</text>
      <text x="${plotRight.toFixed(3)}" y="246" text-anchor="end" fill="${C.muted}" font-size="19">${fixed(pMax,1)}</text>
      <text x="380" y="274" text-anchor="middle" fill="${C.muted}" font-size="18">Давление, кПа</text>
    </svg>`, 'foundation');
  }

  window.LabVisuals = Object.freeze({electrical, fan, foundation});
})();
