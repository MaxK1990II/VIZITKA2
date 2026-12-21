import type { Locale } from "./locale";

export const TASK_LINKS: Record<Locale, readonly [string, string, string, string, string]> = {
  ru: ["Создать инженерный центр","Настроить роботизированную окраску","Программировать роботов силами завода","Организовать работу с заказами","Дать голосовой доступ к данным цеха"],
  en: ["Build an engineering centre","Set up robotic painting","Bring robot programming in-house","Manage production orders","Enable voice access to shop floor data"],
  de: ["Ein Entwicklungszentrum aufbauen","Roboterlackierung einrichten","Roboter im eigenen Werk programmieren","Fertigungsaufträge steuern","Produktionsdaten per Sprache abfragen"],
  es: ["Crear un centro de ingeniería","Ajustar la pintura robotizada","Programar robots con personal propio","Gestionar pedidos de producción","Consultar datos del taller por voz"],
  fr: ["Créer un centre d’ingénierie","Régler la peinture robotisée","Programmer les robots en interne","Gérer les ordres de fabrication","Interroger les données de l’atelier par la voix"],
  pt: ["Criar um centro de engenharia","Ajustar a pintura robotizada","Programar robôs com a equipe da fábrica","Gerenciar pedidos de produção","Consultar dados da produção por voz"],
  it: ["Creare un centro di ingegneria","Regolare la verniciatura robotizzata","Programmare i robot con personale interno","Gestire gli ordini di produzione","Consultare i dati di reparto a voce"],
  tr: ["Mühendislik merkezi kurmak","Robotlu boyama sürecini ayarlamak","Robotları fabrika ekibiyle programlamak","Üretim siparişlerini yönetmek","Üretim verilerini sesle sorgulamak"],
  zh: ["建立工程中心","调试机器人喷涂工艺","由厂内团队负责机器人编程","管理生产订单","通过语音查询车间数据"],
  ko: ["엔지니어링 센터 설립","로봇 도장 공정 설정","공장 내 로봇 자체 프로그래밍","생산 주문 관리","음성으로 작업장 데이터 조회"],
  ja: ["技術センターの立ち上げ","ロボット塗装の条件設定","ロボットのプログラミングを内製化","製造指図の管理","音声で生産現場のデータを照会"],
  ar: ["إنشاء مركز هندسي","ضبط عملية الطلاء بالروبوتات","برمجة الروبوتات بأيدي فريق المصنع","إدارة طلبات الإنتاج","الاستعلام صوتيًا عن بيانات الورشة"],
  hi: ["इंजीनियरिंग केंद्र बनाना","रोबोटिक पेंटिंग की सेटिंग","कारखाने की टीम से रोबोट प्रोग्राम कराना","उत्पादन ऑर्डर संभालना","आवाज़ से कार्यशाला के आँकड़े पाना"],
};
