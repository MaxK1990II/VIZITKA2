import type { Locale } from "@/lib/i18n/locale";

const caseOrder = ["paint", "local", "mes", "inspection", "techpark"] as const;
export const pilot = { estimates: 3, lineItems: 233 } as const;

export type EngineeringCase = {
  id: (typeof caseOrder)[number];
  title: string;
  body?: string;
  status: string;
};

type CaseLabels = Record<EngineeringCase["id"], Pick<EngineeringCase, "title" | "status">>;
function cases(copy: CaseLabels & { paint: CaseLabels["paint"] & { body: string } }): EngineeringCase[] {
  return caseOrder.map(id => ({ id, ...copy[id] }));
}

export const ENGINEERING: Record<Locale, readonly EngineeringCase[]> = {
  ru: cases({
    paint: {
      title: "Роботизированные окрасочные камеры",
      status: "Инженерная практика",
      body: "Работал с несколькими окрасочными камерами. Участвовал в модернизации оборудования и запуске новых моделей на разных автозаводах.",
    },
    local: {
      title: "Программирование окрасочных роботов",
      status: "Освоено на заводе",
    },
    mes: {
      title: "MES для Центра аддитивных технологий",
      status: "В эксплуатации",
    },
    inspection: {
      title: "INSPECTOR · контроль качества окраски",
      status: "В разработке",
    },
    techpark: {
      title: "Автоматизация инженерного проектирования",
      status: "Пилот",
    },
  }),
  en: cases({
    paint: {
      title: "Robotic paint booths",
      status: "Engineering experience",
      body: "I worked with several robotic paint booths, contributing to equipment upgrades and new model launches at different automotive plants.",
    },
    local: {
      title: "Paint robot programming",
      status: "In-house",
    },
    mes: {
      title: "MES for the Additive Technology Center",
      status: "In use",
    },
    inspection: {
      title: "INSPECTOR · Paint quality inspection",
      status: "In development",
    },
    techpark: {
      title: "Engineering design automation",
      status: "Pilot",
    },
  }),
  zh: cases({
    paint: {
      title: "机器人喷漆室",
      status: "工程实践",
      body: "我在多个机器人喷漆室工作过，参与了不同汽车厂的设备改造和新车型投产。",
    },
    local: {
      title: "喷涂机器人编程",
      status: "厂内自主编程",
    },
    mes: {
      title: "增材制造中心的生产执行系统",
      status: "已投入使用",
    },
    inspection: {
      title: "INSPECTOR · 漆面质量检测",
      status: "开发中",
    },
    techpark: {
      title: "工程设计自动化",
      status: "试点",
    },
  }),
  ko: cases({
    paint: {
      title: "로봇 도장 부스",
      status: "엔지니어링 실무",
      body: "여러 로봇 도장 부스에서 일하며 여러 자동차 공장의 설비 개선과 신차 양산 준비에 참여했습니다.",
    },
    local: {
      title: "도장 로봇 프로그래밍",
      status: "사내 기술 확보",
    },
    mes: {
      title: "적층 제조 센터의 생산 실행 시스템",
      status: "운영 중",
    },
    inspection: {
      title: "INSPECTOR · 도장 품질 검사",
      status: "개발 중",
    },
    techpark: {
      title: "엔지니어링 설계 자동화",
      status: "시범 적용",
    },
  }),
  de: cases({
    paint: {
      title: "Roboterlackierkabinen",
      status: "Technische Praxis",
      body: "Ich arbeitete an mehreren Roboterlackierkabinen und wirkte in verschiedenen Automobilwerken bei der Modernisierung von Anlagen und beim Anlauf neuer Modelle mit.",
    },
    local: {
      title: "Programmierung von Lackierrobotern",
      status: "Werksintern",
    },
    mes: {
      title: "MES für das Zentrum für additive Fertigung",
      status: "Im Einsatz",
    },
    inspection: {
      title: "INSPECTOR · Lackprüfung",
      status: "In Entwicklung",
    },
    techpark: {
      title: "Automatisierung der technischen Planung",
      status: "Pilotprojekt",
    },
  }),
  fr: cases({
    paint: {
      title: "Cabines de peinture robotisées",
      status: "Expérience technique",
      body: "J’ai travaillé sur plusieurs cabines de peinture robotisées. J’ai participé à la modernisation des équipements et au lancement de nouveaux modèles dans différentes usines automobiles.",
    },
    local: {
      title: "Programmation des robots de peinture",
      status: "Maîtrise en interne",
    },
    mes: {
      title: "MES du centre de fabrication additive",
      status: "En service",
    },
    inspection: {
      title: "INSPECTOR · Contrôle de la peinture",
      status: "En développement",
    },
    techpark: {
      title: "Automatisation des études techniques",
      status: "Projet pilote",
    },
  }),
  hi: cases({
    paint: {
      title: "रोबोटिक पेंट बूथ",
      status: "इंजीनियरिंग अनुभव",
      body: "मैंने कई रोबोटिक पेंट बूथों में काम किया। अलग-अलग वाहन कारखानों में उपकरणों के आधुनिकीकरण और नए मॉडलों का उत्पादन शुरू करने में योगदान दिया।",
    },
    local: {
      title: "पेंटिंग रोबोट की प्रोग्रामिंग",
      status: "संयंत्र में आत्मनिर्भरता",
    },
    mes: {
      title: "एडिटिव मैन्युफैक्चरिंग सेंटर का MES",
      status: "उपयोग में",
    },
    inspection: {
      title: "INSPECTOR · पेंट की गुणवत्ता की जाँच",
      status: "विकास जारी",
    },
    techpark: {
      title: "इंजीनियरिंग डिज़ाइन का स्वचालन",
      status: "पायलट",
    },
  }),
  ja: cases({
    paint: {
      title: "ロボット塗装ブース",
      status: "技術実務",
      body: "複数のロボット塗装ブースでの実務経験があります。複数の自動車工場で設備の改修や新車種の生産立ち上げに携わりました。",
    },
    local: {
      title: "塗装ロボットのプログラミング",
      status: "内製化",
    },
    mes: {
      title: "積層造形センターの製造実行システム",
      status: "運用中",
    },
    inspection: {
      title: "INSPECTOR · 塗装品質検査",
      status: "開発中",
    },
    techpark: {
      title: "設計業務の自動化",
      status: "試験運用",
    },
  }),
  es: cases({
    paint: {
      title: "Cabinas de pintura robotizadas",
      status: "Experiencia técnica",
      body: "He trabajado con varias cabinas de pintura robotizadas. Participé en la modernización de equipos y en el lanzamiento de nuevos modelos en distintas plantas de automoción.",
    },
    local: {
      title: "Programación de robots de pintura",
      status: "Capacidad interna",
    },
    mes: {
      title: "MES del centro de fabricación aditiva",
      status: "En uso",
    },
    inspection: {
      title: "INSPECTOR · Control de calidad de la pintura",
      status: "En desarrollo",
    },
    techpark: {
      title: "Automatización del diseño de ingeniería",
      status: "Piloto",
    },
  }),
  pt: cases({
    paint: {
      title: "Cabines de pintura robotizadas",
      status: "Experiência técnica",
      body: "Trabalhei com várias cabines de pintura robotizadas. Participei da modernização de equipamentos e do lançamento de novos modelos em diferentes fábricas de veículos.",
    },
    local: {
      title: "Programação de robôs de pintura",
      status: "Equipe própria",
    },
    mes: {
      title: "MES do centro de manufatura aditiva",
      status: "Em uso",
    },
    inspection: {
      title: "INSPECTOR · Controle de qualidade da pintura",
      status: "Em desenvolvimento",
    },
    techpark: {
      title: "Automação de projetos de engenharia",
      status: "Projeto piloto",
    },
  }),
  it: cases({
    paint: {
      title: "Cabine di verniciatura robotizzate",
      status: "Esperienza tecnica",
      body: "Ho lavorato su diverse cabine di verniciatura robotizzate. Ho partecipato all’ammodernamento degli impianti e all’avvio della produzione di nuovi modelli in più stabilimenti automobilistici.",
    },
    local: {
      title: "Programmazione dei robot di verniciatura",
      status: "Competenza interna",
    },
    mes: {
      title: "MES del centro di produzione additiva",
      status: "In uso",
    },
    inspection: {
      title: "INSPECTOR · Controllo qualità della verniciatura",
      status: "In sviluppo",
    },
    techpark: {
      title: "Automazione della progettazione tecnica",
      status: "Progetto pilota",
    },
  }),
  tr: cases({
    paint: {
      title: "Robotlu boya kabinleri",
      status: "Mühendislik deneyimi",
      body: "Birden fazla robotlu boya kabininde çalıştım. Farklı otomotiv fabrikalarında ekipman modernizasyonuna ve yeni modellerin üretime alınmasına katkı sağladım.",
    },
    local: {
      title: "Boya robotlarının programlanması",
      status: "Fabrika bünyesinde",
    },
    mes: {
      title: "Eklemeli İmalat Merkezi için MES",
      status: "Kullanımda",
    },
    inspection: {
      title: "INSPECTOR · Boya kalite kontrolü",
      status: "Geliştiriliyor",
    },
    techpark: {
      title: "Mühendislik tasarımında otomasyon",
      status: "Pilot çalışma",
    },
  }),
  ar: cases({
    paint: {
      title: "مقصورات الطلاء بالروبوتات",
      status: "خبرة هندسية",
      body: "عملت على عدة مقصورات للطلاء بالروبوتات، وشاركت في تحديث المعدات وبدء إنتاج طرازات جديدة في مصانع سيارات مختلفة.",
    },
    local: {
      title: "برمجة روبوتات الطلاء",
      status: "بخبرات المصنع",
    },
    mes: {
      title: "نظام تنفيذ التصنيع في مركز التصنيع الإضافي",
      status: "قيد الاستخدام",
    },
    inspection: {
      title: "INSPECTOR · فحص جودة الطلاء",
      status: "قيد التطوير",
    },
    techpark: {
      title: "أتمتة التصميم الهندسي",
      status: "تجربة أولية",
    },
  }),
};
