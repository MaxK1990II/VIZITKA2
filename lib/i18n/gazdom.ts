import type { Locale } from "./locale";

// The portfolio is multilingual. The interactive prototype itself is in Russian.
type GazdomCopy = readonly [task: string, title: string, status: string, summary: string, launch: string];
export const GAZDOM: Record<Locale, GazdomCopy> = {
  ru: [
    "Собрать «Соболь NN» в 3D", "ГАЗДОМ · 3D-конфигуратор «Соболя NN»", "Личный проект",
    "Как превратить один и тот же фургон в автодом, мастерскую или кофейню? Сравните восемь планировок, выберите оснащение и отправьтесь на виртуальный тест-драйв.",
    "Открыть конфигуратор",
  ],
  en: [
    "Configure a Sobol NN in 3D", "GAZDOM · Sobol NN 3D configurator", "Personal project",
    "One van can become a camper, workshop or coffee shop. Compare eight layouts, choose your equipment and take your build for a virtual test drive.",
    "Open configurator in Russian",
  ],
  zh: [
    "在 3D 中配置 Sobol NN", "GAZDOM · Sobol NN 3D 配置器", "个人项目",
    "同一辆厢式车，既能变成房车，也能改装成移动工作间或咖啡店。比较八种布局，选择装备，再亲自虚拟试驾。",
    "打开俄语版配置器",
  ],
  ko: [
    "Sobol NN을 3D로 구성하기", "GAZDOM · Sobol NN 3D 구성 도구", "개인 프로젝트",
    "한 대의 밴을 캠핑카, 이동식 작업실 또는 카페로 바꿔 보세요. 여덟 가지 배치를 비교하고 장비를 선택한 뒤 가상 시승을 즐길 수 있습니다.",
    "러시아어 구성 도구 열기",
  ],
  de: [
    "Sobol NN in 3D konfigurieren", "GAZDOM · 3D-Konfigurator für den Sobol NN", "Eigenes Projekt",
    "Ein Transporter als Wohnmobil, Werkstatt oder Café. Vergleichen Sie acht Grundrisse, wählen Sie die Ausstattung und starten Sie eine virtuelle Probefahrt.",
    "Konfigurator auf Russisch öffnen",
  ],
  fr: [
    "Configurer un Sobol NN en 3D", "GAZDOM · Configurateur 3D du Sobol NN", "Projet personnel",
    "Un même fourgon peut devenir un camping-car, un atelier ou un café. Comparez huit aménagements, choisissez vos équipements et partez pour un essai virtuel.",
    "Ouvrir le configurateur en russe",
  ],
  hi: [
    "Sobol NN को 3D में तैयार करें", "GAZDOM · Sobol NN का 3D कॉन्फ़िगरेटर", "निजी प्रोजेक्ट",
    "एक ही वैन को कैंपर, वर्कशॉप या कैफ़े में बदलें। आठ लेआउट की तुलना करें, उपकरण चुनें और अपनी वैन की वर्चुअल टेस्ट ड्राइव लें।",
    "रूसी भाषा में कॉन्फ़िगरेटर खोलें",
  ],
  ja: [
    "Sobol NN を3Dでカスタマイズ", "GAZDOM · Sobol NN 3Dコンフィギュレーター", "個人プロジェクト",
    "同じバンがキャンピングカーや移動工房、カフェに変わります。8種類のレイアウトを比較し、装備を選んでバーチャル試乗に出かけましょう。",
    "ロシア語版を開く",
  ],
  es: [
    "Configurar un Sobol NN en 3D", "GAZDOM · Configurador 3D del Sobol NN", "Proyecto personal",
    "Una misma furgoneta puede ser una autocaravana, un taller o una cafetería. Compara ocho distribuciones, elige el equipamiento y prueba tu vehículo en un recorrido virtual.",
    "Abrir el configurador en ruso",
  ],
  pt: [
    "Configurar um Sobol NN em 3D", "GAZDOM · Configurador 3D do Sobol NN", "Projeto pessoal",
    "Uma mesma van pode virar um motorhome, uma oficina ou uma cafeteria. Compare oito opções de layout, escolha os equipamentos e faça um test-drive virtual.",
    "Abrir o configurador em russo",
  ],
  it: [
    "Configurare un Sobol NN in 3D", "GAZDOM · Configuratore 3D del Sobol NN", "Progetto personale",
    "Lo stesso furgone può diventare un camper, un’officina o un bar. Confronta otto allestimenti, scegli gli accessori e fai un giro di prova virtuale.",
    "Apri il configuratore in russo",
  ],
  tr: [
    "Sobol NN’yi 3B olarak tasarlayın", "GAZDOM · Sobol NN 3B yapılandırıcı", "Kişisel proje",
    "Aynı minibüsü karavana, atölyeye veya kafeye dönüştürün. Sekiz yerleşim planını karşılaştırın, donanımı seçin ve sanal bir test sürüşüne çıkın.",
    "Rusça yapılandırıcıyı aç",
  ],
  ar: [
    "صمّم مركبة Sobol NN بتقنية ثلاثية الأبعاد", "GAZDOM · تصميم Sobol NN ثلاثي الأبعاد", "مشروع شخصي",
    "يمكن تحويل المركبة نفسها إلى منزل متنقل أو ورشة أو مقهى. قارن بين ثمانية تصاميم داخلية، واختر التجهيزات ثم جرّب القيادة افتراضيًا.",
    "فتح أداة التصميم باللغة الروسية",
  ],
};
