import type { Locale } from "./locale";
import type { LeadCopy } from "./lead";

type CareerCopy = {
  notes: LeadCopy["path"];
  awards: readonly [
    { place: string; project: string },
    { place: string; project: string },
  ];
};

export const CAREER: Record<Locale, CareerCopy> = {
  ru: {
    notes: [
      "В 2014–2017 годах зарегистрировал шесть рационализаторских предложений по технологии окраски. В 2016 году прошёл обучение в BASF Coatings и Yaskawa Motoman.",
      "Разработал мобильное приложение для аудитов окрасочного цеха. Оно сводит результаты проверок в единый отчёт.",
      "В 2025 году вместе с командой запустил Центр аддитивных технологий. Сейчас руковожу центром и проектом INSPECTOR.",
      "Автоматизирую проверку проектной документации и обмен сметами.",
    ],
    awards: [
      { place: "1-е место", project: "Конкурс производственной системы им. А. Н. Моисеева. Проект 3D-печати запчастей для роботов победил в номинации по импортозамещению." },
      { place: "2-е место", project: "Проект INSPECTOR в секции «Современные технологии» на втором этапе конференции «Будущее создаётся сегодня»." },
    ],
  },
  en: {
    notes: [
      "I registered six proposals to improve paint processes between 2014 and 2017. In 2016, I trained at BASF Coatings and Yaskawa Motoman.",
      "I built a mobile app that combines paint shop audit findings into a single report.",
      "In 2025, my team and I launched the Additive Technology Center. I now lead the center and the INSPECTOR project.",
      "I automate design document checks and the exchange of cost estimates.",
    ],
    awards: [
      { place: "First place", project: "3D printing spare parts for robots, in the import substitution category of the A. N. Moiseev Production System competition." },
      { place: "Second place", project: "INSPECTOR, in the Modern Technologies section at the second stage of the Future Is Created Today conference." },
    ],
  },
  zh: {
    notes: [
      "2014年至2017年间，我登记了六项涂装工艺改进建议。2016年，我在巴斯夫涂料和安川莫托曼接受了培训。",
      "我开发了一款喷涂车间审核移动应用，可将各项检查结果汇总为一份报告。",
      "2025年，我与团队共同启动增材技术中心的运营。目前我负责该中心和 INSPECTOR 项目。",
      "我负责设计文件的自动核查和工程预算数据的自动交换。",
    ],
    awards: [
      { place: "第一名", project: "机器人备件3D打印项目在 A. N. 莫伊谢耶夫生产体系竞赛进口替代类别中获奖。" },
      { place: "第二名", project: "INSPECTOR 在“未来始于今天”会议第二阶段的“现代技术”组获奖。" },
    ],
  },
  ko: {
    notes: [
      "2014~2017년 도장 공정 개선 제안 여섯 건을 등록했습니다. 2016년에는 BASF Coatings와 Yaskawa Motoman에서 교육을 받았습니다.",
      "도장 현장 감사 결과를 하나의 보고서로 통합하는 모바일 앱을 개발했습니다.",
      "2025년 팀과 함께 적층제조 기술센터를 열었습니다. 현재 센터와 INSPECTOR 프로젝트를 이끌고 있습니다.",
      "설계 문서 검토와 견적 데이터 교환을 자동화하고 있습니다.",
    ],
    awards: [
      { place: "1위", project: "로봇 부품 3D 프린팅 프로젝트로 A. N. 모이세예프 생산 시스템 경진대회 수입 대체 부문에서 수상했습니다." },
      { place: "2위", project: "INSPECTOR 프로젝트로 ‘미래는 오늘 만들어진다’ 콘퍼런스 2차 심사에서 ‘현대 기술’ 부문 수상." },
    ],
  },
  de: {
    notes: [
      "Von 2014 bis 2017 ließ ich sechs Verbesserungsvorschläge zur Lackiertechnik registrieren. 2016 absolvierte ich Schulungen bei BASF Coatings und Yaskawa Motoman.",
      "Ich entwickelte eine mobile App, die alle Auditergebnisse der Lackiererei in einem Bericht bündelt.",
      "2025 nahm ich mit meinem Team das Zentrum für additive Fertigung in Betrieb. Heute leite ich das Zentrum und das Projekt INSPECTOR.",
      "Ich automatisiere die Prüfung von Planungsunterlagen und den Austausch von Kostenanschlägen.",
    ],
    awards: [
      { place: "1. Platz", project: "3D-Druck von Roboterersatzteilen in der Kategorie Importsubstitution beim A.-N.-Moissejew-Wettbewerb für Produktionssysteme." },
      { place: "2. Platz", project: "INSPECTOR in der Sektion „Moderne Technologien“ der zweiten Runde der Konferenz „Die Zukunft entsteht heute“." },
    ],
  },
  fr: {
    notes: [
      "Entre 2014 et 2017, j’ai fait enregistrer six propositions d’amélioration des procédés de peinture. En 2016, je me suis formé chez BASF Coatings et Yaskawa Motoman.",
      "J’ai développé une application mobile qui regroupe les résultats des audits de l’atelier de peinture dans un rapport unique.",
      "En 2025, j’ai ouvert avec mon équipe le centre de fabrication additive. Je dirige aujourd’hui le centre et le projet INSPECTOR.",
      "J’automatise la vérification des documents de conception et les échanges de devis.",
    ],
    awards: [
      { place: "1re place", project: "Impression 3D de pièces de rechange pour robots, catégorie « Substitution aux importations » du concours A. N. Moïsseïev sur le système de production." },
      { place: "2e place", project: "INSPECTOR, section « Technologies modernes » de la deuxième étape de la conférence « L’avenir se construit aujourd’hui »." },
    ],
  },
  hi: {
    notes: [
      "2014 से 2017 तक मैंने पेंटिंग प्रक्रिया सुधारने के छह प्रस्ताव पंजीकृत कराए। 2016 में BASF Coatings और Yaskawa Motoman में प्रशिक्षण लिया।",
      "मैंने एक मोबाइल ऐप बनाया जो पेंट शॉप के सभी ऑडिट के नतीजे एक रिपोर्ट में संकलित करता है।",
      "2025 में मैंने टीम के साथ एडिटिव मैन्युफैक्चरिंग केंद्र शुरू किया। अब मैं केंद्र और INSPECTOR परियोजना का नेतृत्व करता हूँ।",
      "मैं डिज़ाइन दस्तावेज़ों की जाँच और लागत अनुमानों के आदान-प्रदान को स्वचालित कर रहा हूँ।",
    ],
    awards: [
      { place: "प्रथम स्थान", project: "ए. एन. मोइसेयेव उत्पादन प्रणाली प्रतियोगिता की आयात प्रतिस्थापन श्रेणी में रोबोट के स्पेयर पार्ट्स की 3D प्रिंटिंग परियोजना।" },
      { place: "दूसरा स्थान", project: "‘भविष्य आज बनता है’ सम्मेलन के दूसरे चरण में ‘आधुनिक प्रौद्योगिकी’ अनुभाग में INSPECTOR परियोजना।" },
    ],
  },
  ja: {
    notes: [
      "2014年から2017年にかけて塗装工程の改善提案を6件登録しました。2016年にはBASF CoatingsとYaskawa Motomanで研修を受けました。",
      "塗装工場の監査結果を一つの報告書にまとめるモバイルアプリを開発しました。",
      "2025年にチームと積層造形技術センターを開設し、現在はセンターとINSPECTORプロジェクトを統括しています。",
      "設計図書の照合と見積データの受け渡しを自動化しています。",
    ],
    awards: [
      { place: "第1位", project: "ロボットの交換部品を3Dプリンターで製作するプロジェクトで、A・N・モイセーエフ生産システムコンテストの輸入代替部門にて受賞。" },
      { place: "第2位", project: "INSPECTORプロジェクトで「未来は今日つくられる」会議の第2次審査「現代技術」部門にて受賞。" },
    ],
  },
  es: {
    notes: [
      "Entre 2014 y 2017 registré seis propuestas para mejorar los procesos de pintura. En 2016 me formé en BASF Coatings y Yaskawa Motoman.",
      "Desarrollé una aplicación móvil que reúne los resultados de las auditorías del taller de pintura en un solo informe.",
      "En 2025 puse en marcha el Centro de Fabricación Aditiva junto con mi equipo. Hoy dirijo el centro y el proyecto INSPECTOR.",
      "Automatizo la revisión de documentos de diseño y el intercambio de presupuestos.",
    ],
    awards: [
      { place: "Primer puesto", project: "Impresión 3D de repuestos para robots, categoría de sustitución de importaciones del concurso de sistemas de producción A. N. Moiséiev." },
      { place: "Segundo puesto", project: "INSPECTOR, sección «Tecnologías modernas», en la segunda fase de la conferencia «El futuro se crea hoy»." },
    ],
  },
  pt: {
    notes: [
      "Entre 2014 e 2017, registrei seis propostas de melhoria dos processos de pintura. Em 2016, fiz treinamentos na BASF Coatings e na Yaskawa Motoman.",
      "Desenvolvi um aplicativo móvel que reúne os resultados das auditorias da área de pintura em um só relatório.",
      "Em 2025, coloquei o Centro de Manufatura Aditiva em operação com minha equipe. Hoje lidero o centro e o projeto INSPECTOR.",
      "Automatizo a verificação da documentação de projetos e a troca de orçamentos.",
    ],
    awards: [
      { place: "1º lugar", project: "Impressão 3D de peças de reposição para robôs na categoria de substituição de importações do concurso de sistemas de produção A. N. Moiseev." },
      { place: "2º lugar", project: "INSPECTOR na seção «Tecnologias modernas» da segunda etapa da conferência «O futuro se cria hoje»." },
    ],
  },
  it: {
    notes: [
      "Tra il 2014 e il 2017 ho registrato sei proposte di miglioramento dei processi di verniciatura. Nel 2016 ho seguito corsi presso BASF Coatings e Yaskawa Motoman.",
      "Ho sviluppato un’app che riunisce in un unico rapporto gli esiti degli audit del reparto verniciatura.",
      "Nel 2025 ho avviato il Centro di produzione additiva insieme al mio team. Oggi dirigo il centro e il progetto INSPECTOR.",
      "Automatizzo la verifica dei documenti di progetto e lo scambio di preventivi.",
    ],
    awards: [
      { place: "1º posto", project: "Stampa 3D di ricambi per robot nella categoria «Sostituzione delle importazioni» del concorso sui sistemi produttivi A. N. Moiseev." },
      { place: "2º posto", project: "INSPECTOR nella sezione «Tecnologie moderne» della seconda fase della conferenza «Il futuro si crea oggi»." },
    ],
  },
  tr: {
    notes: [
      "2014–2017 arasında boya süreçlerini iyileştirmeye yönelik altı önerimi kayda geçirdim. 2016’da BASF Coatings ve Yaskawa Motoman’da eğitim aldım.",
      "Boyahane denetimlerinin sonuçlarını tek raporda toplayan bir mobil uygulama geliştirdim.",
      "2025’te ekibimle Katmanlı İmalat Merkezi’ni faaliyete geçirdim. Bugün merkezi ve INSPECTOR projesini yönetiyorum.",
      "Proje belgelerinin kontrolünü ve maliyet tahminlerinin aktarımını otomatikleştiriyorum.",
    ],
    awards: [
      { place: "Birincilik", project: "A. N. Moiseyev Üretim Sistemi Yarışması’nın ithal ikamesi kategorisinde robot yedek parçalarının 3B baskıyla üretimi projesi." },
      { place: "İkincilik", project: "«Gelecek Bugün Yaratılıyor» konferansının ikinci aşamasında «Modern Teknolojiler» bölümünde INSPECTOR projesi." },
    ],
  },
  ar: {
    notes: [
      "سجّلت ستة مقترحات لتحسين عمليات الطلاء بين عامي 2014 و2017. وفي عام 2016 تلقّيت تدريبًا لدى BASF Coatings وYaskawa Motoman.",
      "طوّرت تطبيقًا محمولًا يجمع نتائج عمليات التدقيق في ورشة الطلاء في تقرير واحد.",
      "عام 2025 أطلقت مع فريقي مركز التصنيع بالإضافة. أدير الآن المركز ومشروع INSPECTOR.",
      "أعمل على أتمتة مراجعة وثائق التصميم وتبادل تقديرات التكاليف.",
    ],
    awards: [
      { place: "المركز الأول", project: "مشروع تصنيع قطع غيار الروبوتات بالطباعة ثلاثية الأبعاد في فئة إحلال الواردات بمسابقة أ. ن. مويسييف لنظام الإنتاج." },
      { place: "المركز الثاني", project: "مشروع INSPECTOR في قسم «التقنيات الحديثة» من المرحلة الثانية لمؤتمر «المستقبل يُصنع اليوم»." },
    ],
  },
};
