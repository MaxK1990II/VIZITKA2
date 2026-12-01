/* TE EN Practice V5. Deterministic, deliberately time-compressed electrical lesson.
 * No physical trip-time or short-circuit let-through waveform is calculated.
 * The catalogue model supplies prospective Ik in kA and steady Ib/Iz/In in A.
 */
(function (root) {
  'use strict';
  const EPS = 1e-9;
  const constants = Object.freeze({
    faultDelayMs: 900,
    overloadDelayMs: 2400,
    thermalNonTripRatio: 1.13,
    thermalTripRatio: 1.45,
    magneticUpperRatio: 10,
    curve: 'C',
    voltage: 230
  });
  const scenes = Object.freeze([
    Object.freeze({label: 'Обычная линия', Ib: 14, Iz: 18, Ik: 4.2, initial: Object.freeze({inA: 16, icn: 6})}),
    Object.freeze({label: 'Перегрузка', Ib: 19, Iz: 25, Ik: 5.6, initial: Object.freeze({inA: 13, icn: 6})}),
    Object.freeze({label: 'Мощное короткое замыкание', Ib: 14, Iz: 18, Ik: 8.4, initial: Object.freeze({inA: 16, icn: 6})})
  ]);
  const numberFormats = new Map();
  function f(value, decimals = 0) {
    if (!numberFormats.has(decimals)) numberFormats.set(decimals, new Intl.NumberFormat('ru-RU', {maximumFractionDigits: decimals}));
    return numberFormats.get(decimals).format(value);
  }
  function initial() {
    return {
      phase: 'off', mains: false, breaker: 'on', fault: false,
      heat: 0, breakerHeat: 0, flow: false, spark: false, shortCurrent: false,
      statusText: 'Включите рубильник', tripReason: null, reason: 'initial',
      settled: true, revision: 0, testResult: 'none'
    };
  }
  function valid(m) {
    return m && ['Ib', 'Iz', 'Ik', 'inA', 'icn'].every(k => Number.isFinite(m[k])) &&
      m.Ib >= 0 && m.Iz > 0 && m.Ik >= 0 && m.inA > 0 && m.icn >= 0;
  }
  function characteristics(m) {
    return {
      ratio: m.Ib / m.inA,
      overload: m.Ib > m.inA + EPS,
      cableOverload: m.Ib > m.Iz + EPS,
      cableProtected: m.inA <= m.Iz + EPS,
      capacity: m.icn + EPS >= m.Ik,
      magnetic: m.Ik * 1000 + EPS >= constants.magneticUpperRatio * m.inA
    };
  }
  function changed(s, patch) { return {...s, ...patch, revision: s.revision + 1}; }
  function noCurrent(s, patch = {}) {
    return changed(s, {flow: false, spark: false, shortCurrent: false, heat: 0, breakerHeat: 0, settled: true, ...patch});
  }
  function energize(s, m) {
    const c = characteristics(m);
    const phase = c.overload ? 'overload' : 'running';
    return changed(s, {
      phase, mains: true, breaker: 'on', flow: m.Ib > 0, fault: false,
      spark: false, shortCurrent: false, tripReason: null,
      heat: c.cableOverload ? 0.8 : 0,
      breakerHeat: c.overload ? (c.ratio + EPS >= constants.thermalTripRatio ? 0.7 : 0.3) : 0,
      settled: !c.overload, reason: c.overload ? 'overload' : !c.cableProtected ? 'cable-rating' : 'running',
      statusText: c.overload ? 'Ток выше номинала' : !c.cableProtected ? 'Номинал выше допуска кабеля' : 'Нагрузка работает'
    });
  }
  function transition(previous, event, m) {
    const s = previous || initial();
    const e = typeof event === 'string' ? {type: event} : (event || {});
    const type = String(e.type || '').toUpperCase();
    if (type === 'RESET' || type === 'CHANGE') {
      return {...initial(), revision: s.revision + 1, reason: type === 'CHANGE' ? 'changed' : 'reset',
        statusText: type === 'CHANGE' ? 'Ввод отключён. Включите рубильник' : 'Опыт сброшен. Включите рубильник'};
    }
    if (!valid(m)) return noCurrent(s, {phase: 'unrated', mains: false, breaker: 'unknown', reason: 'invalid-data', statusText: 'Не хватает исходных данных'});
    const c = characteristics(m);
    if (type === 'MAIN') {
      if (s.mains) {
        return noCurrent(s, {phase: 'off', mains: false, reason: s.phase === 'fault' ? 'aborted-short' : 'main-off',
          statusText: s.phase === 'fault' ? 'Опыт прерван. Ввод отключён' : 'Ввод выключен'});
      }
      if (s.fault || s.breaker === 'unknown') {
        return changed(s, {statusText: 'Сбросьте опыт перед включением', reason: s.reason});
      }
      if (s.breaker !== 'on') {
        return noCurrent(s, {mains: true, phase: s.breaker === 'tripped' ? 'tripped' : 'off',
          statusText: s.breaker === 'tripped' ? 'Автомат отключился' : 'Автомат выключен'});
      }
      return energize(s, m);
    }
    if (type === 'BREAKER') {
      if (s.fault || s.breaker === 'unknown') return changed(s, {statusText: 'Сначала сбросьте опыт с КЗ'});
      if (s.breaker === 'on') return noCurrent(s, {phase: 'off', breaker: 'off', tripReason: null, reason: 'breaker-off', statusText: 'Автомат выключен'});
      if (s.breaker === 'tripped' && s.mains) return changed(s, {statusText: 'Отключите ввод перед возвратом автомата'});
      if (s.mains) return energize(s, m);
      return noCurrent(s, {phase: 'off', breaker: 'on', tripReason: null, reason: 'breaker-reset', statusText: 'Автомат взведён. Включите ввод'});
    }
    if (type === 'SHORT') {
      if (!s.mains || s.breaker !== 'on' || s.fault || !['running', 'overload'].includes(s.phase)) return s;
      return changed(s, {phase: 'fault', fault: true, flow: true, spark: true, shortCurrent: true,
        heat: 0, breakerHeat: 0, settled: false, tripReason: null, reason: 'short', testResult: 'none', statusText: 'Короткое замыкание L–N'});
    }
    if (type === 'SETTLE') {
      if (Number.isFinite(e.revision) && e.revision !== s.revision) return s;
      if (s.phase === 'fault' && s.mains && s.breaker === 'on') {
        if (!c.capacity) {
          return noCurrent(s, {phase: 'unrated', mains: false, breaker: 'unknown', fault: true,
            reason: 'breaking-capacity', testResult: 'unrated', statusText: 'Отключающей способности недостаточно'});
        }
        if (!c.magnetic) {
          return noCurrent(s, {phase: 'unrated', mains: false, breaker: 'unknown', fault: true,
            reason: 'trip-curve', testResult: 'unrated', statusText: 'Нужна характеристика срабатывания'});
        }
        return noCurrent(s, {phase: 'tripped', breaker: 'tripped', fault: true,
          tripReason: 'short', reason: 'short', testResult: 'passed', statusText: 'КЗ отключено автоматом'});
      }
      if (s.phase === 'overload' && s.mains && s.breaker === 'on' && !s.settled) {
        if (c.ratio + EPS >= constants.thermalTripRatio) {
          return noCurrent(s, {phase: 'tripped', breaker: 'tripped', tripReason: 'overload', reason: 'overload',
            statusText: 'Автомат отключил перегрузку'});
        }
        // Above In is a selection error, not an instantaneous trip threshold.
        return changed(s, {settled: true, statusText: 'Ток выше номинала. Время не определено'});
      }
    }
    return s;
  }
  function delay(s) {
    return s.phase === 'fault' && !s.settled ? constants.faultDelayMs :
      s.phase === 'overload' && !s.settled ? constants.overloadDelayMs : 0;
  }
  function present(s, m) {
    s = s || initial();
    if (!valid(m)) return {title: 'Не хватает исходных данных', note: 'Опыт остановлен', explanation: 'Нужны конечные значения тока нагрузки, допуска кабеля, номинала автомата и тока КЗ.', tone: 'warn', rows: [], canShort: false, needsReset: true};
    const c = characteristics(m);
    const row = (label, value, bad = false) => ({label, value, bad});
    const running = s.mains && s.breaker === 'on' && ['running', 'overload'].includes(s.phase);
    const shortOutcome = s.fault || s.tripReason === 'short';
    let title = s.statusText, note = '', explanation = '', tone = 'neutral';
    let rows = shortOutcome ?
      [row('Ожидаемый Iк', `${f(m.Ik, 1)} кА`, !c.capacity), row('Icn автомата', `${f(m.icn, 1)} кА`, !c.capacity)] :
      [row('Ток в линии', `${f(running ? m.Ib : 0)} А`, running && (c.overload || c.cableOverload)), row('Номинал / кабель', `${f(m.inA)} / ${f(m.Iz)} А`, !c.cableProtected)];
    if (s.phase === 'running') {
      title = !c.cableProtected ? 'Номинал выше допуска кабеля' : 'Нагрузка работает';
      note = !c.cableProtected ? `${f(m.inA)} А > ${f(m.Iz)} А · защита кабеля не согласована` : 'Теперь проверьте короткое замыкание';
      explanation = !c.cableProtected ? `Цепь замкнута, нагрузка потребляет ${f(m.Ib)} А. Но номинал ${f(m.inA)} А выше допустимого тока кабеля ${f(m.Iz)} А. Сам факт работы нагрузки не подтверждает правильность защиты.` : `Рубильник и автомат включены, ток нагрузки ${f(m.Ib)} А. Номинал ${f(m.inA)} А покрывает нагрузку и не превышает допуск кабеля ${f(m.Iz)} А. Отключающая способность проверяется отдельным опытом с КЗ.`;
      tone = !c.cableProtected ? 'warn' : 'good';
    } else if (s.phase === 'overload') {
      title = 'Ток выше номинала';
      const certainThermal = c.ratio + EPS >= constants.thermalTripRatio;
      note = certainThermal ? 'Нагрев расцепителя · показ ускорен' : 'Мгновенное отключение не ожидается';
      explanation = `Нагрузка ${f(m.Ib)} А составляет ${f(c.ratio, 2)} номинала автомата. ` +
        (certainThermal ? 'В модели показано тепловое отключение при превышении условного тока срабатывания 1,45 In. Время на экране сжато и не является временем реального аппарата.' :
          c.ratio <= constants.thermalNonTripRatio + EPS ? 'Это ниже условного тока нерасцепления 1,13 In. Превышение номинала само по себе не означает, что автомат сразу отключится; выбор аппарата всё равно не выполняет Ib ≤ In.' :
          'Ток находится между контрольными значениями 1,13 и 1,45 In. Без времятоковой характеристики и условий работы модель не назначает момент отключения.') +
        (c.cableOverload ? ` Кроме того, превышен допуск кабеля ${f(m.Iz)} А.` : '');
      tone = 'warn';
    } else if (s.phase === 'fault') {
      title = 'Короткое замыкание L–N';
      note = 'Нагрузка обойдена коротким соединением';
      explanation = `В опыте вводится замыкание фазы на нейтраль после автомата. Ожидаемый ток КЗ — ${f(m.Ik, 1)} кА. Это исходное значение сети; ограничение тока конкретным автоматом здесь не рассчитывается. Искры обозначают место повреждения, а не взрыв аппарата.`;
      tone = 'warn';
    } else if (s.phase === 'tripped') {
      if (s.tripReason === 'short') {
        title = 'КЗ отключено автоматом';
        note = 'Ток нагрузки — 0 А · ввод остаётся включён';
        explanation = `Ожидаемый ток ${f(m.Ik, 1)} кА не превышает Icn ${f(m.icn, 1)} кА и выше верхней границы магнитного расцепления типа C для этого номинала. Показано размыкание автомата. Ввод остаётся включённым: участок до автомата под напряжением. Для нового опыта нажмите «Сбросить опыт».`;
        tone = c.cableProtected && !c.overload ? 'good' : 'warn';
      } else {
        title = 'Автомат отключил перегрузку';
        note = 'Ток нагрузки — 0 А · показ ускорен';
        explanation = `Показано тепловое отключение: ${f(m.Ib)} А ≥ 1,45 × ${f(m.inA)} А. Реальное время зависит от характеристики и условий; секунды анимации не являются расчётом. Отключите ввод перед возвратом автомата или сбросьте опыт.`;
        tone = 'warn';
      }
    } else if (s.phase === 'unrated') {
      title = s.reason === 'breaking-capacity' ? 'Ток КЗ выше Icn' : 'Результат отключения не определён';
      note = 'Опыт остановлен · ввод отключён';
      explanation = s.reason === 'breaking-capacity' ? `Ожидаемый ток КЗ ${f(m.Ik, 1)} кА превышает Icn ${f(m.icn, 1)} кА. Координированная вышестоящая защита в условии не задана. По этим данным нельзя подтверждать отключение; модель не предсказывает конкретное повреждение или взрыв. Ввод отключён программой для завершения опыта — это не действие защиты в реальном щите.` : 'Заданного тока недостаточно для однозначной демонстрации магнитного срабатывания типа C. Нужна времятоковая характеристика конкретного аппарата. Модель остановлена без утверждения о результате реальной аварии.';
      tone = 'bad';
    } else {
      if (s.fault) {
        title = 'Опыт с КЗ остановлен'; note = 'Сбросьте опыт перед повторным включением';
        explanation = 'Цепь обесточена в модели, но отметка повреждения сохранена. Сброс возвращает исходное исправное состояние для нового опыта.';
      } else if (s.breaker === 'off') {
        title = 'Автомат выключен'; note = s.mains ? 'До автомата есть напряжение' : 'Ввод также выключен';
        explanation = 'Рычаг автомата разомкнул цепь нагрузки. Повторное нажатие возвращает его во включённое положение.';
      } else if (s.breaker === 'tripped') {
        title = 'Ввод выключен'; note = 'Верните автомат или сбросьте опыт';
        explanation = 'Автомат остался в положении после срабатывания. Ввод выключен; модель позволяет вернуть рычаг для следующего опыта.';
      } else {
        title = s.reason === 'changed' ? 'Аппарат выбран. Включите ввод' : 'Включите рубильник';
        note = 'Затем проверьте защиту кнопкой «КЗ»';
        explanation = 'Ввод разомкнут. Выберите характеристики на маркировке автомата, включите рубильник и наблюдайте ток нагрузки. Короткое замыкание запускается отдельной кнопкой.';
      }
    }
    if (s.statusText.startsWith('Сначала') || s.statusText.startsWith('Отключите') || s.statusText.startsWith('Сбросьте')) note = s.statusText;
    return {title, note, explanation, tone, rows, canShort: running && !s.fault, needsReset: !!s.fault || s.breaker === 'unknown' || s.breaker === 'tripped'};
  }
  const api = Object.freeze({initial, transition, present, delay, constants, scenes});
  root.ElectricalModel = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window === 'undefined' ? globalThis : window);
