import type { Locale } from "@/lib/i18n/locale";
import { pilot } from "@/lib/i18n/engineering";
import { ACCELERATOR } from "@/lib/press";
import { PROFILE_FACTS } from "@/lib/profile-facts";

type Project = "local" | "mes" | "cobots" | "dashboard" | "inspection" | "techpark";
type Contribution = readonly [task: string, role: string];
type Story = readonly [...Contribution, outcome: string];

export type Casebook = {
  expertise: string;
  expertiseLead: string;
  fields: readonly [string, string, string];
  paintDetails: string;
  paintStages: readonly [string, string, string, string];
  paintCaption: string;
  initiative: string;
  initiativeLink: string;
  cases: Record<Project, Story> & { paint: Contribution };
};

export const CASEBOOK: Record<Locale, Casebook> = {
  ru: {
    expertise: "Какие задачи я решаю на производстве",
    expertiseLead: "Собираю инженерную команду под задачу предприятия, обосновываю вложения и довожу проект до запуска. Внедряю роботов и цифровые системы, обучаю сотрудников самостоятельно настраивать оборудование.",
    fields: ["Задача", "Моя роль", "Результат и статус"],
    paintDetails: "Процесс и мой вклад",
    paintStages: ["Анализ геометрии кузова", "Настройка траекторий", "Пробная окраска", "Контроль покрытия"],
    paintCaption: "Принципиальная схема окраски кузова изнутри",
    initiative: `Предложил расширить перечень услуг ЦАТ по 3D-печати для подразделений завода и внешних заказчиков. В декабре 2026 года мой проект вошёл в число ${ACCELERATOR.selected} инициатив, отобранных из ${ACCELERATOR.applications} заявок во второй поток корпоративного акселератора.`,
    initiativeLink: "«Полигон идей» в «Автозаводце»",
    cases: {
      paint: [
        "Добиться равномерного слоя эмали на плоских участках, изгибах и кромках кузова. Для этого под геометрию детали подбирают траекторию распылителя, скорость его движения и подачу эмали.",
        "Участвовал в монтаже и запуске окрасочной камеры. Проводил пусконаладку роботов и настраивал нанесение эмали. На других заводах консультировал коллег при запуске новых моделей.",
      ],
      local: [
        "Передать программирование окрасочных роботов заводской команде.",
        `Самостоятельно освоил программирование роботов. Обучил операторов и разработал траектории окраски для более чем ${PROFILE_FACTS.robotBodyTypes} типов кузовов и кабин.`,
        "Завод перешёл на собственные программы окраски. Операторы готовят и корректируют траектории без привлечения зарубежных специалистов.",
      ],
      mes: [
        "Объединить в одной системе все этапы заказа на 3D-печать, от заявки до отгрузки.",
        "Разработал и внедрил MES для ЦАТ. Связал учёт заказов и расчёт себестоимости с планированием расхода материалов и загрузки принтеров.",
        "В одной системе команда планирует производство, следит за работой принтеров и отслеживает каждый заказ до отгрузки.",
      ],
      cobots: [
        "Проверить, сможет ли кобот наносить герметик при установке автомобильных стёкол.",
        "Спроектировал оснастку, настроил траектории кобота и подачу герметика. Вместе с командой ЦАТ провёл испытания на сборочной линии.",
        "Опытная партия автомобилей прошла аудит качества. Машины отгрузили заказчикам.",
      ],
      dashboard: [
        "Дать сотрудникам голосовой доступ к показателям цеха окраски без передачи данных во внешнее облако.",
        "Разработал панель мониторинга цеха и локального голосового ассистента «ГАЗОН» для работы с производственными данными.",
        "Ассистент распознаёт команды и обрабатывает запросы в сети завода.",
      ],
      inspection: [
        "Выявлять дефекты лакокрасочного покрытия на кузовах, которые движутся по конвейеру.",
        "Руковожу инвестиционным проектом. Отвечаю за цели, сроки и бюджет. Вместе с командой разрабатываю техническую концепцию и обосновываю выбор оборудования.",
        "Проектируем роботизированную ячейку и моделируем движение камер при осмотре кузова на конвейере.",
      ],
      techpark: [
        "Автоматизировать проверку проектной документации и обмен сметами.",
        "В Технопарке работаю главным специалистом по совместительству. Разработал инструменты для сравнения редакций смет и обмена данными с ГРАНД-Сметой.",
        `В пилоте импортировали в ГРАНД-Смету ${pilot.estimates} сметы (${pilot.lineItems} позиции). После пересчёта итоги без НДС совпали с Excel до копейки.`,
      ],
    },
  },
  en: {
    expertise: "How I help manufacturers",
    expertiseLead: "I build engineering teams, make the business case for investment and oversee commissioning. I introduce robotics and digital tools, then train plant staff to configure equipment themselves.",
    fields: ["Challenge", "My role", "Outcome and status"],
    paintDetails: "The process and my role",
    paintStages: ["Body geometry", "Robot path setup", "Trial spray", "Coating inspection"],
    paintCaption: "Schematic of robotic painting inside a vehicle body",
    initiative: `I proposed expanding the center’s 3D printing services for plant departments and external customers. In December 2026, my project was one of ${ACCELERATOR.selected} selected from ${ACCELERATOR.applications} applications for the second cohort of the corporate accelerator.`,
    initiativeLink: "Poligon Idey in Avtozavodets",
    cases: {
      paint: [
        "Achieve an even coat on flat panels, curves and edges. The spray path, travel speed and paint flow must suit the geometry of each part.",
        "I helped install and commission a paint booth, set up the robots and adjusted paint application. I advised teams at other plants during new model launches.",
      ],
      local: [
        "Bring paint robot programming in-house. The plant had previously relied on specialists from abroad.",
        `I taught myself to program paint robots, developed paths for more than ${PROFILE_FACTS.robotBodyTypes} body and cab types and trained the operators.`,
        "The plant brought paint robot programming in-house. Operators now adjust paths without relying on specialists from abroad.",
      ],
      mes: [
        "Manage 3D printing orders in one system from initial request to shipment.",
        "I developed and deployed the center’s MES, linking order tracking, material requirements and production costs to printer scheduling.",
        "The team uses one system to plan production, monitor printers and track orders through shipment.",
      ],
      cobots: [
        "Test whether a cobot could apply sealant during vehicle glass installation.",
        "I designed the tooling and set up the cobot’s paths and sealant flow. The center’s team and I tested the system on the assembly line.",
        "The pilot batch of vehicles passed the quality audit and was shipped to customers.",
      ],
      dashboard: [
        "Give staff hands-free access to paint shop metrics while keeping production data on site.",
        "I developed the paint shop dashboard and GAZON, an on-site voice assistant for querying production data.",
        "The assistant recognizes voice commands and processes requests on the plant network.",
      ],
      inspection: [
        "Detect paint defects while vehicle bodies move along the conveyor.",
        "I lead the investment project and am accountable for its objectives, schedule and budget. My team and I develop the technical concept and assess equipment options.",
        "We are designing the robotic cell and simulating camera motion as bodies move along the conveyor.",
      ],
      techpark: [
        "Automate engineering document checks and the exchange of cost estimates.",
        "As a part-time principal specialist at Technopark, I developed tools to compare estimate revisions and exchange data with GRAND-Smeta.",
        `We imported ${pilot.estimates} estimates with ${pilot.lineItems} line items into GRAND-Smeta for the pilot. After recalculation, totals excluding VAT matched Excel to the last kopeck.`,
      ],
    },
  },
  zh: {
    expertise: "我解决的生产难题",
    expertiseLead: "我根据工厂需求组建工程团队，论证投资方案，负责项目直至投产。我引入机器人和数字化工具，培训员工独立调试设备。",
    fields: ["生产需求", "我的职责", "成果与进展"],
    paintDetails: "工艺流程与我的工作",
    paintStages: ["分析车身几何形状", "调试喷涂轨迹", "试喷", "检查涂层"],
    paintCaption: "车身内表面机器人喷涂示意图",
    initiative: `我提议扩大中心的 3D 打印服务，面向厂内各部门和外部客户。2026 年 12 月，我的项目从 ${ACCELERATOR.applications} 份申请中入选，成为企业加速器第二期的 ${ACCELERATOR.selected} 个项目之一。`,
    initiativeLink: "《汽车厂报》报道“创意试验场”项目",
    cases: {
      paint: [
        "使车身平面、曲面和边缘的漆层均匀。需要根据零件的形状，匹配喷涂轨迹、喷枪移动速度和供漆量。",
        "我参与了喷漆室的安装和投产，调试机器人并调整面漆喷涂参数，还为其他工厂的新车型投产团队提供了技术指导。",
      ],
      local: [
        "让厂内团队掌握此前由国外专家负责的喷涂机器人编程技术。",
        `我自学了喷涂机器人编程，为 ${PROFILE_FACTS.robotBodyTypes} 多种车身和驾驶室设计了喷涂轨迹，并培训了操作人员。`,
        "工厂已能自行完成喷涂机器人编程，无需再聘请国外专家。操作人员可以独立调整轨迹。",
      ],
      mes: [
        "用一个系统管理从接单到发货的整个 3D 打印流程。",
        "我为中心开发并部署了 MES，将订单管理、材料需求和生产成本核算与打印机排程相结合。",
        "团队在同一系统中制订生产计划、监控打印机并跟踪每份订单直至发货。",
      ],
      cobots: [
        "验证协作机器人能否在汽车玻璃安装过程中涂布密封胶。",
        "我设计了工装，调整了协作机器人的运动轨迹和供胶量，并与中心团队一起在总装线上完成测试。",
        "试制车辆通过质量审核并已交付客户。",
      ],
      dashboard: [
        "让员工通过语音查询涂装车间的生产指标，无需向外部云平台传输数据。",
        "我开发了涂装车间监控看板和本地语音助手 GAZON，支持语音查询生产数据。",
        "语音助手在工厂内网中识别指令并处理请求。",
      ],
      inspection: [
        "检测输送线上移动车身的漆面缺陷。",
        "我担任该投资项目的负责人，对项目目标、进度和预算负责，并与团队共同制订技术方案和评估设备选型。",
        "团队正在设计机器人检测单元，模拟摄像头在车身随输送线移动时的检测轨迹。",
      ],
      techpark: [
        "自动核查工程设计文件并实现造价数据交换。",
        "我在 Technopark 兼职担任首席专家，开发了预算版本对比工具，并实现了与 GRAND-Smeta 的数据交换。",
        `试点将 ${pilot.estimates} 份预算共 ${pilot.lineItems} 个明细项导入 GRAND-Smeta。重新计算后，各份预算的不含增值税总额与 Excel 完全一致。`,
      ],
    },
  },
  ko: {
    expertise: "제조 현장에서 해결하는 과제",
    expertiseLead: "현장에 필요한 엔지니어링 팀을 구성하고 투자 타당성 검토부터 설비 가동까지 책임집니다. 로봇과 디지털 시스템을 도입하고 작업자가 직접 설비를 조정할 수 있도록 교육합니다.",
    fields: ["과제", "나의 역할", "성과 및 현황"],
    paintDetails: "공정과 나의 역할",
    paintStages: ["차체 형상 분석", "로봇 경로 설정", "시험 도장", "도막 검사"],
    paintCaption: "로봇을 이용한 차체 내부 도장 개념도",
    initiative: `공장 내 부서와 외부 고객을 대상으로 센터의 3D 프린팅 서비스 확대를 제안했습니다. 2026년 12월, 제 프로젝트는 사내 액셀러레이터 2기 지원 과제 ${ACCELERATOR.applications}건 중 최종 선정된 ${ACCELERATOR.selected}건에 포함됐습니다.`,
    initiativeLink: "《아브토자보데츠》의 ‘아이디어 시험장’ 기사",
    cases: {
      paint: [
        "차체의 평면, 곡면, 모서리에 균일한 도막을 형성해야 합니다. 이를 위해 부품 형상에 맞춰 분사기의 경로와 이동 속도, 도료 공급량을 조정합니다.",
        "도장 부스 설치와 가동에 참여해 로봇을 시운전하고 도료 분사 조건을 조정했습니다. 다른 공장의 신차 양산 준비팀에도 도장 기술을 자문했습니다.",
      ],
      local: [
        "해외 전문가에게 맡기던 도장 로봇 프로그래밍 기술을 공장 내부에 확보하는 것이 과제였습니다.",
        `도장 로봇 프로그래밍을 독학한 뒤 ${PROFILE_FACTS.robotBodyTypes}종이 넘는 차체와 운전실의 도장 경로를 설계하고 작업자를 교육했습니다.`,
        "해외 전문가에게 맡기던 로봇 프로그래밍을 공장 내부에서 수행하게 됐습니다. 작업자가 직접 도장 경로를 수정합니다.",
      ],
      mes: [
        "3D 프린팅 주문을 접수부터 출하까지 하나의 시스템에서 관리해야 했습니다.",
        "센터의 MES를 개발하고 도입했습니다. 주문 관리, 자재 소요량 및 제조 원가 계산과 프린터 작업 계획을 연계했습니다.",
        "팀은 한 시스템에서 생산 계획을 수립하고 프린터를 모니터링하며 주문별 진행 상황을 출하까지 추적합니다.",
      ],
      cobots: [
        "차량 유리 장착 시 협동로봇으로 실란트를 도포할 수 있는지 검증했습니다.",
        "작업용 지그를 설계하고 협동로봇의 경로와 실란트 공급량을 조정했습니다. 센터 팀과 함께 조립 라인에서 시험했습니다.",
        "시험 생산한 차량은 품질 심사를 통과해 고객에게 출하됐습니다.",
      ],
      dashboard: [
        "외부 클라우드에 데이터를 보내지 않고 음성으로 도장 공정 지표를 조회할 수 있어야 했습니다.",
        "도장 공정 모니터링 대시보드와 생산 데이터 조회용 로컬 음성 비서 GAZON을 개발했습니다.",
        "음성 비서가 공장 내부망에서 명령을 인식하고 요청을 처리합니다.",
      ],
      inspection: [
        "컨베이어를 따라 이동하는 차체에서 도장 결함을 찾아내는 것이 목표입니다.",
        "투자 프로젝트 책임자로서 목표, 일정, 예산을 관리합니다. 팀과 함께 기술 방안을 수립하고 장비 후보를 평가합니다.",
        "로봇 검사 셀을 설계하고 컨베이어 위의 차체를 검사하는 카메라의 이동 경로를 시뮬레이션하고 있습니다.",
      ],
      techpark: [
        "설계 문서 검토와 견적 데이터 교환을 자동화하는 것이 과제였습니다.",
        "테크노파크 수석 전문가를 겸하며 견적서의 변경 내역을 비교하고 GRAND-Smeta와 데이터를 교환하는 도구를 개발했습니다.",
        `시범 검증을 위해 견적서 ${pilot.estimates}건, 총 ${pilot.lineItems}개 항목을 GRAND-Smeta로 가져와 다시 계산한 결과 부가세 제외 합계가 Excel과 정확히 일치했습니다.`,
      ],
    },
  },
  de: {
    expertise: "Aufgaben in der Fertigung",
    expertiseLead: "Ich stelle Entwicklungsteams zusammen, begründe Investitionen und begleite Projekte bis zur Inbetriebnahme. Ich führe Roboter und digitale Werkzeuge ein und schule die Beschäftigten, damit sie die Anlagen selbst einrichten können.",
    fields: ["Aufgabe", "Meine Rolle", "Ergebnis und Stand"],
    paintDetails: "Ablauf und mein Beitrag",
    paintStages: ["Karosseriegeometrie", "Roboterbahnen einrichten", "Probelackierung", "Schichtprüfung"],
    paintCaption: "Prinzipskizze der Innenlackierung einer Karosserie",
    initiative: `Ich schlug vor, den 3D-Druck des Zentrums für Werksabteilungen und externe Kunden auszubauen. Im Dezember 2026 wurde mein Projekt als eines von ${ACCELERATOR.selected} aus ${ACCELERATOR.applications} Bewerbungen für die zweite Runde des internen Förderprogramms ausgewählt.`,
    initiativeLink: "„Poligon Idey“ in der Werkszeitung „Avtozavodets“",
    cases: {
      paint: [
        "Auf ebenen Flächen, Rundungen und Kanten soll die Lackschicht gleichmäßig sein. Dazu werden Bahn und Geschwindigkeit des Zerstäubers sowie die Lackmenge auf die Bauteilgeometrie abgestimmt.",
        "Ich wirkte bei der Montage und Inbetriebnahme einer Lackierkabine mit, richtete Roboter ein und stellte den Lackauftrag ein. In anderen Werken beriet ich die Teams beim Anlauf neuer Modelle.",
      ],
      local: [
        "Die Programmierung der Lackierroboter im Werk übernehmen. Bis dahin erledigten das externe Fachkräfte aus dem Ausland.",
        `Ich brachte mir die Roboterprogrammierung selbst bei, entwickelte Lackierbahnen für über ${PROFILE_FACTS.robotBodyTypes} Karosserie- und Fahrerhaustypen und schulte das Bedienpersonal.`,
        "Das Werk programmiert die Lackierroboter heute selbst. Das Bedienpersonal passt die Bahnen eigenständig an.",
      ],
      mes: [
        "Alle 3D-Druckaufträge von der Anfrage bis zum Versand in einem System abwickeln.",
        "Ich entwickelte für das Zentrum ein MES und führte es ein. Es verbindet die Auftragsverwaltung und die Berechnung von Materialbedarf und Fertigungskosten mit der Druckerbelegung.",
        "Das Team plant die Produktion, überwacht die Drucker und verfolgt Aufträge bis zum Versand in einem System.",
      ],
      cobots: [
        "Prüfen, ob ein Cobot beim Einbau von Fahrzeugscheiben Dichtstoff auftragen kann.",
        "Ich konstruierte die Vorrichtungen und stellte die Roboterbahnen und den Dichtstofffluss ein. Mit dem Team des Zentrums testete ich das System an der Montagelinie.",
        "Die Fahrzeuge der Pilotserie bestanden das Qualitätsaudit und wurden an Kunden ausgeliefert.",
      ],
      dashboard: [
        "Kennzahlen der Lackiererei per Sprache abrufen, ohne Daten in eine externe Cloud zu übertragen.",
        "Ich entwickelte das Dashboard für die Lackiererei und den lokalen Sprachassistenten GAZON zur Abfrage von Produktionsdaten.",
        "Spracherkennung und Verarbeitung der Anfragen erfolgen im Werksnetz.",
      ],
      inspection: [
        "Lackfehler an Karosserien erkennen, während diese die Förderstrecke durchlaufen.",
        "Ich leite das Investitionsprojekt und verantworte Ziele, Termine und Budget. Mit dem Team erarbeite ich das technische Konzept und bewerte die Geräteauswahl.",
        "Wir planen die Roboterzelle und simulieren, wie sich die Kameras bei der Prüfung der vorbeifahrenden Karosserien bewegen.",
      ],
      techpark: [
        "Die Prüfung von Planungsunterlagen und den Austausch von Kostenvoranschlägen automatisieren.",
        "Als nebenberuflicher Hauptspezialist im Technopark entwickelte ich Werkzeuge für den Versionsvergleich von Kalkulationen und den Datenaustausch mit GRAND-Smeta.",
        `Im Pilotprojekt importierten wir ${pilot.estimates} Kalkulationen mit ${pilot.lineItems} Positionen in GRAND-Smeta. Nach der Neuberechnung stimmten die Nettosummen auf die Kopeke genau mit Excel überein.`,
      ],
    },
  },
  fr: {
    expertise: "Les enjeux que je traite en usine",
    expertiseLead: "Je constitue les équipes d’ingénierie, justifie les investissements et pilote la mise en service. J’intègre les robots et les outils numériques, puis je forme les équipes pour qu’elles règlent elles-mêmes les équipements.",
    fields: ["Enjeu", "Mon rôle", "Résultat et avancement"],
    paintDetails: "Procédé et contribution",
    paintStages: ["Géométrie de la caisse", "Réglage des trajectoires", "Essai de peinture", "Contrôle du revêtement"],
    paintCaption: "Schéma de principe de la peinture des faces intérieures d’une carrosserie",
    initiative: `J’ai proposé d’élargir l’offre d’impression 3D du centre pour les ateliers et les clients externes. En décembre 2026, mon projet a été retenu parmi les ${ACCELERATOR.selected} initiatives sélectionnées sur ${ACCELERATOR.applications} candidatures pour la deuxième promotion de l’accélérateur interne.`,
    initiativeLink: "« Poligon Idey » dans Avtozavodets",
    cases: {
      paint: [
        "Obtenir une couche uniforme sur les surfaces planes, les courbes et les arêtes. La trajectoire et la vitesse du pulvérisateur ainsi que le débit de peinture doivent s’adapter à la géométrie de la pièce.",
        "J’ai participé au montage et à la mise en service d’une cabine, puis réglé les robots et les paramètres d’application. J’ai conseillé d’autres usines lors du lancement de nouveaux modèles.",
      ],
      local: [
        "Confier aux équipes de l’usine la programmation des robots de peinture, assurée jusque-là par des spécialistes étrangers.",
        `J’ai appris seul à programmer les robots, conçu les trajectoires de peinture de plus de ${PROFILE_FACTS.robotBodyTypes} types de carrosseries et de cabines et formé les opérateurs.`,
        "L’usine assure désormais en interne la programmation auparavant confiée à des spécialistes étrangers. Les opérateurs ajustent eux-mêmes les trajectoires.",
      ],
      mes: [
        "Gérer les commandes d’impression 3D dans un seul système, de la demande à l’expédition.",
        "J’ai développé et déployé le MES du centre. Il relie le suivi des commandes et le calcul des besoins en matériaux et des coûts de fabrication au planning des imprimantes.",
        "L’équipe planifie la production, surveille les imprimantes et suit les commandes jusqu’à l’expédition dans un même système.",
      ],
      cobots: [
        "Vérifier si un cobot peut appliquer le mastic lors de la pose des vitrages automobiles.",
        "J’ai conçu l’outillage et réglé les trajectoires du cobot et le débit de mastic. Avec l’équipe du centre, j’ai mené les essais sur la ligne d’assemblage.",
        "Les véhicules de la série pilote ont passé l’audit qualité avec succès et ont été livrés aux clients.",
      ],
      dashboard: [
        "Consulter les indicateurs de l’atelier de peinture à la voix sans transmettre de données à un service cloud externe.",
        "J’ai développé le tableau de bord de l’atelier et GAZON, un assistant vocal local qui permet de consulter les données de production.",
        "La reconnaissance vocale et le traitement des requêtes s’effectuent sur le réseau de l’usine.",
      ],
      inspection: [
        "Repérer les défauts de peinture sur les carrosseries en mouvement sur le convoyeur.",
        "Je pilote le projet d’investissement et suis responsable des objectifs, du calendrier et du budget. Avec l’équipe, je définis le concept technique et évalue les équipements.",
        "Nous concevons la cellule robotisée et simulons le mouvement des caméras pendant le contrôle des carrosseries sur le convoyeur.",
      ],
      techpark: [
        "Automatiser la vérification des dossiers techniques et les échanges de devis.",
        "Spécialiste principal à temps partiel au Technopark, j’ai développé des outils de comparaison des versions de devis et d’échange de données avec GRAND-Smeta.",
        `Lors du pilote, nous avons importé ${pilot.estimates} devis totalisant ${pilot.lineItems} postes dans GRAND-Smeta. Après recalcul, les totaux hors TVA correspondaient à ceux d’Excel au kopeck près.`,
      ],
    },
  },
  hi: {
    expertise: "कारखाने में मैं किन समस्याओं पर काम करता हूँ",
    expertiseLead: "मैं ज़रूरत के मुताबिक इंजीनियरों की टीम बनाता हूँ, निवेश का औचित्य तय करता हूँ और संयंत्र चालू होने तक परियोजना संभालता हूँ। रोबोट और डिजिटल प्रणालियाँ लागू करने के साथ ही कर्मचारियों को उपकरणों की सेटिंग खुद बदलना सिखाता हूँ।",
    fields: ["चुनौती", "मेरी भूमिका", "नतीजा और स्थिति"],
    paintDetails: "प्रक्रिया और मेरा योगदान",
    paintStages: ["बॉडी के आकार का विश्लेषण", "रोबोट का पथ तय करना", "परीक्षण के लिए पेंटिंग", "परत की जाँच"],
    paintCaption: "वाहन की बॉडी की अंदरूनी सतहों पर पेंट करने की सांकेतिक रूपरेखा",
    initiative: `मैंने कारखाने के विभागों और बाहरी ग्राहकों के लिए केंद्र की 3D प्रिंटिंग सेवाओं के विस्तार का प्रस्ताव रखा। दिसंबर 2026 में कंपनी के एक्सेलरेटर कार्यक्रम के दूसरे बैच के लिए ${ACCELERATOR.applications} आवेदनों में से चुनी गई ${ACCELERATOR.selected} परियोजनाओं में मेरा प्रस्ताव भी शामिल था।`,
    initiativeLink: "‘अव्तोज़ावोदेत्स’ में ‘विचारों की प्रयोगशाला’ पर लेख",
    cases: {
      paint: [
        "बॉडी की सपाट सतहों, घुमावों और किनारों पर पेंट की एकसमान परत बनाना। इसके लिए पुर्ज़े के आकार के अनुसार स्प्रे का पथ, उसकी गति और पेंट की आपूर्ति तय की जाती है।",
        "मैंने पेंट बूथ की स्थापना और उसे चालू करने में हिस्सा लिया, रोबोटों की कमीशनिंग की और पेंट लगाने की सेटिंग समायोजित की। नए मॉडलों के उत्पादन के दौरान दूसरे कारखानों की टीमों को भी सलाह दी।",
      ],
      local: [
        "पेंटिंग रोबोट की प्रोग्रामिंग कारखाने की टीम को सौंपनी थी। पहले यह काम विदेशी विशेषज्ञ करते थे।",
        `मैंने खुद रोबोट की प्रोग्रामिंग सीखी, ${PROFILE_FACTS.robotBodyTypes} से अधिक प्रकार की बॉडी और कैबिन के लिए पेंटिंग के पथ तैयार किए और ऑपरेटरों को प्रशिक्षण दिया।`,
        "अब कारखाने की टीम विदेशी विशेषज्ञों की मदद के बिना पेंटिंग रोबोट की प्रोग्रामिंग करती है। ऑपरेटर खुद पथ में बदलाव कर सकते हैं।",
      ],
      mes: [
        "3D प्रिंटिंग के ऑर्डर का अनुरोध मिलने से लेकर सामान भेजने तक एक ही प्रणाली से काम संभालना था।",
        "मैंने केंद्र के लिए MES विकसित कर लागू किया। इसमें ऑर्डर का रिकॉर्ड, सामग्री की ज़रूरत और उत्पादन लागत की गणना प्रिंटर के कार्य शेड्यूल से जुड़ी है।",
        "टीम एक ही प्रणाली में उत्पादन की योजना बनाती है, प्रिंटरों की निगरानी करती है और हर ऑर्डर की प्रगति माल भेजने तक देखती है।",
      ],
      cobots: [
        "जाँचना था कि वाहन के शीशे लगाते समय कोबोट से सीलेंट लगाया जा सकता है या नहीं।",
        "मैंने फ़िक्स्चर डिज़ाइन किए, कोबोट का पथ और सीलेंट की प्रवाह दर तय की। केंद्र की टीम के साथ असेंबली लाइन पर परीक्षण किए।",
        "परीक्षण बैच के वाहन गुणवत्ता ऑडिट में सफल रहे और ग्राहकों को भेजे गए।",
      ],
      dashboard: [
        "बाहरी क्लाउड पर डेटा भेजे बिना आवाज़ के ज़रिए पेंट शॉप के उत्पादन आँकड़े उपलब्ध कराने थे।",
        "मैंने पेंट शॉप की निगरानी के लिए डैशबोर्ड और उत्पादन के आँकड़े पूछने के लिए स्थानीय वॉइस असिस्टेंट GAZON विकसित किया।",
        "असिस्टेंट कारखाने के नेटवर्क के भीतर ही आवाज़ पहचानता है और अनुरोधों पर काम करता है।",
      ],
      inspection: [
        "कन्वेयर पर चलती हुई वाहन बॉडी की पेंट की परत में दोषों का पता लगाना है।",
        "मैं इस निवेश परियोजना का नेतृत्व करता हूँ और इसके लक्ष्यों, समयसीमा और बजट के लिए ज़िम्मेदार हूँ। टीम के साथ तकनीकी रूपरेखा तैयार करता हूँ और उपकरणों का आकलन करता हूँ।",
        "हम रोबोटिक सेल का डिज़ाइन तैयार कर रहे हैं और कन्वेयर पर चलती बॉडी की जाँच के दौरान कैमरों की गति का सिमुलेशन कर रहे हैं।",
      ],
      techpark: [
        "इंजीनियरिंग दस्तावेज़ों की जाँच और लागत अनुमानों के आदान-प्रदान को स्वचालित करना।",
        "टेक्नोपार्क में अंशकालिक प्रधान विशेषज्ञ के रूप में मैंने लागत अनुमानों के संस्करणों की तुलना और GRAND-Smeta के साथ डेटा के आदान-प्रदान के लिए टूल बनाए।",
        `पायलट में ${pilot.estimates} लागत अनुमानों की कुल ${pilot.lineItems} मदें GRAND-Smeta में आयात की गईं। दोबारा गणना के बाद वैट रहित कुल राशियाँ Excel के परिणामों से पूरी तरह मेल खाती थीं।`,
      ],
    },
  },
  ja: {
    expertise: "製造現場で取り組む課題",
    expertiseLead: "現場の課題に合わせて技術チームを編成し、投資の妥当性の検討から設備の立ち上げまで担当します。ロボットやデジタルツールを導入し、現場で自ら設備を調整できるよう人材を育成します。",
    fields: ["課題", "私の役割", "成果と進捗"],
    paintDetails: "工程と担当業務",
    paintStages: ["車体形状の分析", "ロボット軌道の設定", "試し塗り", "塗膜検査"],
    paintCaption: "ロボットによる車体内面塗装の概念図",
    initiative: `工場内の各部門と外部顧客に向けて、センターの3Dプリントサービスの拡充を提案しました。2026年12月、応募${ACCELERATOR.applications}件の中から社内アクセラレーター第2期に採択された${ACCELERATOR.selected}件の一つです。`,
    initiativeLink: "『アフトザヴォージェツ』紙の「アイデアの実験場」関連記事",
    cases: {
      paint: [
        "車体の平面や曲面、端部に均一な塗膜を形成するため、部品の形状に合わせて塗装機の軌道と移動速度、塗料の吐出量を調整します。",
        "塗装ブースの設置・立ち上げに参加し、ロボットの試運転と塗装条件の調整を担当しました。他工場の新車種立ち上げチームにも技術的な助言を行いました。",
      ],
      local: [
        "海外の技術者に委託していた塗装ロボットのプログラミングを内製化することが課題でした。",
        `塗装ロボットのプログラミングを独学で習得し、${PROFILE_FACTS.robotBodyTypes}種類を超える車体とキャブの塗装軌道を設計して、作業者を指導しました。`,
        "海外の技術者に委託していたプログラミングを内製化し、現場の作業者が自ら軌道を調整できるようになりました。",
      ],
      mes: [
        "3Dプリントの受注から出荷までを一つのシステムで管理する必要がありました。",
        "センターのMESを開発・導入し、受注管理、材料所要量と製造原価の計算、プリンターの稼働計画を連携させました。",
        "一つのシステムで生産計画を立て、プリンターの稼働状況を監視し、受注ごとに出荷までの進捗を追跡できます。",
      ],
      cobots: [
        "自動車用ガラスの取り付け時に協働ロボットでシーリング材を塗布できるか検証しました。",
        "治具を設計し、協働ロボットの軌道とシーリング材の供給量を調整しました。センターのメンバーと組立ラインで試験を行いました。",
        "試作ロットの車両は品質監査に合格し、顧客に出荷されました。",
      ],
      dashboard: [
        "データを外部クラウドに送らずに、音声で塗装工程の生産指標を確認できる仕組みが必要でした。",
        "塗装工程の監視ダッシュボードと、生産データを照会できるローカル音声アシスタント「GAZON」を開発しました。",
        "音声コマンドの認識とリクエストの処理は工場内のネットワークで完結します。",
      ],
      inspection: [
        "コンベヤー上を移動する車体の塗装不良を検出することが目標です。",
        "設備投資プロジェクトの責任者として目標、日程、予算を管理しています。チームとともに技術構想をまとめ、機器の選定を進めています。",
        "ロボット検査セルを設計し、搬送中の車体を検査する際のカメラの動きをシミュレーションしています。",
      ],
      techpark: [
        "設計図書のチェックと見積データの受け渡しを自動化することが課題でした。",
        "テクノパークの主任専門員を兼務し、見積書の改訂内容を比較するツールとGRAND-Smetaとのデータ連携機能を開発しました。",
        `試験で見積書${pilot.estimates}件、計${pilot.lineItems}項目をGRAND-Smetaに取り込んで再計算したところ、付加価値税を除く合計金額がExcelの結果と完全に一致しました。`,
      ],
    },
  },
  es: {
    expertise: "Qué problemas resuelvo en planta",
    expertiseLead: "Formo equipos de ingeniería, justifico las inversiones y dirijo la puesta en marcha. Integro robots y herramientas digitales y capacito al personal para que pueda ajustar los equipos por su cuenta.",
    fields: ["Reto", "Mi función", "Resultado y estado"],
    paintDetails: "Proceso y aportación",
    paintStages: ["Geometría de la carrocería", "Ajuste de trayectorias", "Prueba de pintura", "Inspección del recubrimiento"],
    paintCaption: "Esquema de pintura de las superficies interiores de una carrocería",
    initiative: `Propuse ampliar los servicios de impresión 3D del centro para los departamentos de la planta y los clientes externos. En diciembre de 2026, mi proyecto fue uno de los ${ACCELERATOR.selected} seleccionados entre ${ACCELERATOR.applications} propuestas para la segunda edición de la aceleradora de la empresa.`,
    initiativeLink: "«Poligon Idey» en Avtozavodets",
    cases: {
      paint: [
        "Lograr una capa uniforme en superficies planas, curvas y bordes. La trayectoria y la velocidad del pulverizador y el caudal de pintura se ajustan a la geometría de cada pieza.",
        "Participé en el montaje y puesta en marcha de una cabina, puse a punto los robots y ajusté la aplicación de la pintura. Asesoré a otras plantas en el lanzamiento de nuevos modelos.",
      ],
      local: [
        "Asumir en la planta la programación de los robots de pintura, antes a cargo de especialistas extranjeros.",
        `Aprendí a programar los robots por mi cuenta, diseñé trayectorias para más de ${PROFILE_FACTS.robotBodyTypes} tipos de carrocerías y cabinas y formé a los operarios.`,
        "La planta asumió la programación de los robots de pintura que antes realizaban especialistas extranjeros. Los operarios ya ajustan las trayectorias por sí mismos.",
      ],
      mes: [
        "Gestionar los pedidos de impresión 3D en un solo sistema, desde la solicitud hasta el envío.",
        "Desarrollé e implanté el MES del centro. Integré la gestión de pedidos, el cálculo de materiales y costes de fabricación y la planificación de las impresoras.",
        "El equipo planifica la producción, supervisa las impresoras y sigue cada pedido hasta el envío en un solo sistema.",
      ],
      cobots: [
        "Comprobar si un cobot podía aplicar sellador durante el montaje de los cristales del vehículo.",
        "Diseñé el utillaje y ajusté las trayectorias del cobot y el caudal de sellador. Realicé las pruebas en la línea de montaje junto con el equipo del centro.",
        "Los vehículos del lote piloto superaron la auditoría de calidad y se enviaron a los clientes.",
      ],
      dashboard: [
        "Consultar por voz los indicadores del taller de pintura sin enviar datos a una nube externa.",
        "Desarrollé el panel de seguimiento del taller y GAZON, un asistente de voz local para consultar datos de producción.",
        "El reconocimiento de voz y el procesamiento de las solicitudes se realizan en la red de la planta.",
      ],
      inspection: [
        "Detectar defectos de pintura en las carrocerías en movimiento sobre el transportador.",
        "Dirijo el proyecto de inversión y respondo de sus objetivos, plazos y presupuesto. Con el equipo defino la solución técnica y evalúo los equipos necesarios.",
        "Diseñamos la célula robotizada y simulamos el movimiento de las cámaras durante la inspección de las carrocerías en la línea.",
      ],
      techpark: [
        "Automatizar la revisión de documentación técnica y el intercambio de presupuestos.",
        "Como especialista principal a tiempo parcial en el Tecnoparque, desarrollé herramientas para comparar versiones de presupuestos e intercambiar datos con GRAND-Smeta.",
        `En el piloto importamos ${pilot.estimates} presupuestos con ${pilot.lineItems} partidas en GRAND-Smeta. Tras el recálculo, los totales sin IVA coincidieron con los de Excel hasta el último kopek.`,
      ],
    },
  },
  pt: {
    expertise: "Desafios que resolvo na fábrica",
    expertiseLead: "Formo equipes de engenharia, justifico investimentos e acompanho os projetos até a entrada em operação. Integro robôs e ferramentas digitais e capacito os operadores para ajustar os equipamentos por conta própria.",
    fields: ["Desafio", "Meu papel", "Resultado e situação"],
    paintDetails: "Processo e minha contribuição",
    paintStages: ["Geometria da carroceria", "Ajuste das trajetórias", "Teste de pintura", "Inspeção da camada de tinta"],
    paintCaption: "Esquema de pintura das superfícies internas de uma carroceria",
    initiative: `Propus ampliar os serviços de impressão 3D do centro para atender às áreas da fábrica e aos clientes externos. Em dezembro de 2026, meu projeto foi um dos ${ACCELERATOR.selected} selecionados entre ${ACCELERATOR.applications} propostas para a segunda turma da aceleradora da empresa.`,
    initiativeLink: "“Poligon Idey” no jornal Avtozavodets",
    cases: {
      paint: [
        "Obter uma camada uniforme nas superfícies planas, curvas e bordas. A trajetória e a velocidade do pulverizador e a vazão de tinta são ajustadas à geometria da peça.",
        "Participei da montagem e da partida de uma cabine, ajustei os robôs e regulei a aplicação da tinta. Orientei equipes de outras fábricas no lançamento de novos modelos.",
      ],
      local: [
        "Transferir para a equipe da fábrica a programação dos robôs de pintura, antes feita por especialistas estrangeiros.",
        `Aprendi a programar os robôs por conta própria. Desenvolvi trajetórias para mais de ${PROFILE_FACTS.robotBodyTypes} tipos de carrocerias e cabines e treinei os operadores.`,
        "A fábrica passou a programar os robôs de pintura sem recorrer a especialistas estrangeiros. Os próprios operadores ajustam as trajetórias.",
      ],
      mes: [
        "Gerenciar os pedidos de impressão 3D em um só sistema, da solicitação à expedição.",
        "Desenvolvi e implantei o MES do centro. Integrei o controle de pedidos e o cálculo de materiais e custos de produção ao planejamento da carga das impressoras.",
        "A equipe planeja a produção, monitora as impressoras e acompanha cada pedido até a expedição em um único sistema.",
      ],
      cobots: [
        "Verificar se um robô colaborativo podia aplicar selante na instalação de vidros automotivos.",
        "Projetei os dispositivos de fixação e ajustei as trajetórias do robô e a vazão do selante. Com a equipe do centro, fiz os testes na linha de montagem.",
        "Os veículos do lote piloto passaram pela auditoria de qualidade e foram enviados aos clientes.",
      ],
      dashboard: [
        "Consultar os indicadores do setor de pintura por voz sem enviar os dados para uma nuvem externa.",
        "Desenvolvi o painel de monitoramento da pintura e o GAZON, assistente de voz local para consulta de dados de produção.",
        "O assistente reconhece os comandos de voz e processa as solicitações na rede da fábrica.",
      ],
      inspection: [
        "Detectar defeitos na pintura das carrocerias em movimento na esteira.",
        "Lidero o projeto de investimento e respondo pelas metas, pelo cronograma e pelo orçamento. Com a equipe, defino a solução técnica e avalio os equipamentos.",
        "Estamos projetando a célula robotizada e simulando o movimento das câmeras durante a inspeção das carrocerias na esteira.",
      ],
      techpark: [
        "Automatizar a verificação da documentação de engenharia e a troca de orçamentos.",
        "Como especialista principal em tempo parcial no Tecnoparque, desenvolvi ferramentas para comparar versões de orçamentos e trocar dados com o GRAND-Smeta.",
        `No piloto, importamos ${pilot.estimates} orçamentos com ${pilot.lineItems} itens no GRAND-Smeta. Após o recálculo, os totais sem IVA coincidiram exatamente com os do Excel.`,
      ],
    },
  },
  it: {
    expertise: "I problemi che risolvo in fabbrica",
    expertiseLead: "Formo gruppi di ingegneri, valuto la sostenibilità degli investimenti e seguo i progetti fino all’avviamento. Integro robot e strumenti digitali e insegno agli operatori a regolare gli impianti in autonomia.",
    fields: ["Obiettivo", "Il mio ruolo", "Risultato e stato"],
    paintDetails: "Processo e contributo personale",
    paintStages: ["Geometria della scocca", "Regolazione delle traiettorie", "Prova di verniciatura", "Controllo del rivestimento"],
    paintCaption: "Schema di verniciatura delle superfici interne di una scocca",
    initiative: `Ho proposto di ampliare i servizi di stampa 3D del centro per i reparti dello stabilimento e i clienti esterni. A dicembre 2026 il mio progetto è stato uno degli ${ACCELERATOR.selected} selezionati tra ${ACCELERATOR.applications} proposte per il secondo ciclo dell’acceleratore aziendale.`,
    initiativeLink: "«Poligon Idey» su Avtozavodets",
    cases: {
      paint: [
        "Ottenere uno strato uniforme sulle superfici piane, sulle curve e sui bordi. La traiettoria e la velocità dell’atomizzatore e la portata della vernice si regolano in base alla geometria del pezzo.",
        "Ho partecipato al montaggio e all’avviamento di una cabina, alla messa a punto dei robot e alla regolazione della verniciatura. Ho affiancato altri stabilimenti al lancio di nuovi modelli.",
      ],
      local: [
        "Portare in fabbrica la programmazione dei robot di verniciatura, prima affidata a specialisti esteri.",
        `Ho imparato da autodidatta a programmare i robot. Ho progettato le traiettorie per oltre ${PROFILE_FACTS.robotBodyTypes} tipi di scocche e cabine e formato gli operatori.`,
        "Lo stabilimento ha internalizzato la programmazione prima affidata a specialisti esteri. Gli operatori ora correggono le traiettorie in autonomia.",
      ],
      mes: [
        "Gestire gli ordini di stampa 3D in un unico sistema, dalla richiesta alla spedizione.",
        "Ho sviluppato e introdotto il MES del centro, collegando la gestione degli ordini e il calcolo di materiali e costi di produzione alla pianificazione delle stampanti.",
        "Il team pianifica la produzione, monitora le stampanti e segue ogni ordine fino alla spedizione in un unico sistema.",
      ],
      cobots: [
        "Verificare se un cobot potesse applicare il sigillante durante il montaggio dei vetri dei veicoli.",
        "Ho progettato le attrezzature e regolato le traiettorie del cobot e la portata del sigillante. Ho condotto le prove sulla linea di montaggio con il team del centro.",
        "I veicoli del lotto pilota hanno superato l’audit di qualità e sono stati consegnati ai clienti.",
      ],
      dashboard: [
        "Consultare a voce gli indicatori del reparto verniciatura senza trasmettere i dati a un cloud esterno.",
        "Ho sviluppato il pannello di monitoraggio del reparto e GAZON, un assistente vocale locale per consultare i dati di produzione.",
        "Il riconoscimento vocale e l’elaborazione delle richieste avvengono sulla rete dello stabilimento.",
      ],
      inspection: [
        "Rilevare difetti di verniciatura sulle scocche in movimento lungo la linea.",
        "Dirigo il progetto di investimento e rispondo di obiettivi, tempi e budget. Insieme al team definisco la soluzione tecnica e valuto le attrezzature.",
        "Stiamo progettando la cella robotizzata e simulando il movimento delle telecamere durante il controllo delle scocche in linea.",
      ],
      techpark: [
        "Automatizzare la verifica della documentazione tecnica e lo scambio di preventivi.",
        "Come specialista principale a tempo parziale al Tecnoparco, ho sviluppato strumenti per confrontare le revisioni dei preventivi e scambiare dati con GRAND-Smeta.",
        `Nel progetto pilota abbiamo importato ${pilot.estimates} preventivi con ${pilot.lineItems} voci in GRAND-Smeta. Dopo il ricalcolo, i totali IVA esclusa coincidevano esattamente con quelli di Excel.`,
      ],
    },
  },
  tr: {
    expertise: "Üretimde çözdüğüm sorunlar",
    expertiseLead: "Üretimin ihtiyaçlarına göre mühendislik ekipleri kuruyor, yatırımın gerekçesini hazırlıyor ve projeyi devreye alınana kadar yönetiyorum. Robotları ve dijital araçları üretime entegre edip operatörleri ekipman ayarlarını kendileri yapabilecek şekilde eğitiyorum.",
    fields: ["Hedef", "Rolüm", "Sonuç ve durum"],
    paintDetails: "Süreç ve katkım",
    paintStages: ["Gövde geometrisi", "Robot yörüngesi ayarı", "Deneme boyaması", "Kaplama kontrolü"],
    paintCaption: "Araç gövdesinin iç yüzeylerini boyama şeması",
    initiative: `Merkezin 3D baskı hizmetlerini fabrika birimleri ve dış müşteriler için genişletmeyi önerdim. Aralık 2026’da projem, şirketin hızlandırma programının ikinci dönemine yapılan ${ACCELERATOR.applications} başvuru arasından seçilen ${ACCELERATOR.selected} projeden biri oldu.`,
    initiativeLink: "Avtozavodets gazetesinde “Poligon Idey”",
    cases: {
      paint: [
        "Gövdenin düz ve kavisli yüzeyleri ile kenarlarında eşit kalınlıkta boya tabakası elde etmek. Bunun için püskürtücünün yörüngesi, hareket hızı ve boya debisi parçanın geometrisine göre ayarlanır.",
        "Bir boya kabininin montajına ve devreye alınmasına katıldım. Boya robotlarını devreye aldım ve püskürtme ayarlarını yaptım. Diğer fabrikaların yeni model ekiplerine de teknik danışmanlık verdim.",
      ],
      local: [
        "Daha önce yabancı uzmanların yaptığı boya robotu programlamasını fabrika ekibine devretmek.",
        `Robot programlamayı kendi kendime öğrendim. ${PROFILE_FACTS.robotBodyTypes}’den fazla gövde ve kabin tipi için boyama yörüngeleri geliştirdim ve operatörleri eğittim.`,
        "Fabrika artık boya robotlarını yabancı uzmanlara ihtiyaç duymadan programlıyor. Operatörler yörüngeleri kendileri ayarlıyor.",
      ],
      mes: [
        "3D baskı siparişlerini talepten sevkiyata kadar tek bir sistemde yönetmek.",
        "Merkezin MES yazılımını geliştirip devreye aldım. Sipariş takibi, malzeme ihtiyacı ve üretim maliyeti hesaplarını yazıcıların iş planıyla birleştirdim.",
        "Ekip üretimi planlıyor, yazıcıları izliyor ve her siparişi sevkiyata kadar tek sistemde takip ediyor.",
      ],
      cobots: [
        "Araç camı montajında bir iş birlikçi robotun sızdırmazlık malzemesi uygulayıp uygulayamayacağını sınamak.",
        "Aparatları tasarladım, robotun yörüngelerini ve sızdırmazlık malzemesinin debisini ayarladım. Merkez ekibiyle birlikte montaj hattında denemeler yaptım.",
        "Deneme serisindeki araçlar kalite denetimini geçti ve müşterilere sevk edildi.",
      ],
      dashboard: [
        "Boyahane göstergelerine verileri harici buluta göndermeden sesli komutla erişmek.",
        "Boyahane izleme panelini ve üretim verilerini sorgulamak için yerel sesli asistan GAZON’u geliştirdim.",
        "Asistan sesli komutları tanıyor ve istekleri fabrika ağı içinde işliyor.",
      ],
      inspection: [
        "Konveyörde hareket eden gövdelerdeki boya kusurlarını tespit etmek.",
        "Yatırım projesini yönetiyorum. Hedeflerden, takvimden ve bütçeden sorumluyum. Ekiple teknik çözümü geliştiriyor ve ekipman seçeneklerini değerlendiriyorum.",
        "Robot hücresini tasarlıyor, konveyördeki gövdeleri denetleyecek kameraların hareketini simüle ediyoruz.",
      ],
      techpark: [
        "Proje belgelerinin kontrolünü ve maliyet tahminlerinin aktarımını otomatikleştirmek.",
        "Teknoparkta yarı zamanlı başuzman olarak maliyet tahminlerinin sürümlerini karşılaştıran ve GRAND-Smeta ile veri alışverişi yapan araçlar geliştirdim.",
        `Pilot çalışmada toplam ${pilot.lineItems} kalem içeren ${pilot.estimates} maliyet tahminini GRAND-Smeta’ya aktardık. Yeniden hesaplanan KDV hariç tutarlar Excel’dekilerle birebir eşleşti.`,
      ],
    },
  },
  ar: {
    expertise: "التحديات التي أعالجها في المصنع",
    expertiseLead: "أشكّل فرقًا هندسية وفق احتياجات المصنع، وأدرس جدوى الاستثمار وأشرف على المشروع حتى بدء التشغيل. أدمج الروبوتات والأدوات الرقمية في الإنتاج وأدرّب المشغّلين على ضبط المعدات بأنفسهم.",
    fields: ["المهمة", "دوري", "النتيجة والمرحلة الحالية"],
    paintDetails: "مراحل العمل ومساهمتي",
    paintStages: ["تحليل شكل الهيكل", "ضبط مسارات الروبوتات", "تجربة الطلاء", "فحص طبقة الطلاء"],
    paintCaption: "رسم توضيحي لطلاء الأسطح الداخلية لهيكل السيارة",
    initiative: `اقترحت توسيع خدمات الطباعة ثلاثية الأبعاد في المركز لتلبية احتياجات أقسام المصنع وعملاء من خارجه. في ديسمبر 2026، اختير مشروعي ضمن ${ACCELERATOR.selected} مبادرة من أصل ${ACCELERATOR.applications} طلبًا للدفعة الثانية من برنامج تسريع المشاريع في الشركة.`,
    initiativeLink: "برنامج «مختبر الأفكار» في صحيفة «أفتوزافوديتس»",
    cases: {
      paint: [
        "الحصول على طبقة طلاء متجانسة على الأسطح المستوية والمنحنية وحواف الهيكل. يتطلب ذلك ضبط مسار المرش وسرعة حركته ومعدل تدفق الطلاء وفقًا لشكل القطعة.",
        "شاركت في تركيب مقصورة طلاء وتشغيلها، وضبطت الروبوتات وإعدادات رش الطلاء. وقدمت المشورة لفرق في مصانع أخرى عند بدء إنتاج طرازات جديدة.",
      ],
      local: [
        "نقل برمجة روبوتات الطلاء إلى فريق المصنع بعد أن كانت تعتمد على خبراء من الخارج.",
        `تعلّمت برمجة الروبوتات بنفسي وصمّمت مسارات الطلاء لأكثر من ${PROFILE_FACTS.robotBodyTypes} نوع من الهياكل والمقصورات ودرّبت المشغّلين.`,
        "أصبح فريق المصنع يبرمج روبوتات الطلاء من دون الاستعانة بخبراء من الخارج، ويعدّل المشغّلون المسارات بأنفسهم.",
      ],
      mes: [
        "إدارة طلبات الطباعة ثلاثية الأبعاد في نظام واحد من استلام الطلب حتى الشحن.",
        "طوّرت نظام إدارة عمليات التصنيع MES في المركز وطبّقته. ربطت تتبّع الطلبات وحساب احتياجات المواد وتكلفة الإنتاج بجدولة أعمال الطابعات.",
        "يخطط الفريق للإنتاج ويراقب الطابعات ويتابع كل طلب حتى الشحن في نظام واحد.",
      ],
      cobots: [
        "اختبار قدرة روبوت تعاوني على وضع مادة منع التسرّب عند تركيب زجاج السيارات.",
        "صمّمت أدوات التثبيت وضبطت مسارات الروبوت ومعدل تدفق مادة منع التسرّب. وأجريت الاختبارات مع فريق المركز على خط التجميع.",
        "اجتازت الدفعة التجريبية من السيارات تدقيق الجودة وشُحنت إلى العملاء.",
      ],
      dashboard: [
        "إتاحة مؤشرات ورشة الطلاء بالأوامر الصوتية من دون نقل البيانات إلى خدمات سحابية خارجية.",
        "طوّرت لوحة متابعة لورشة الطلاء والمساعد الصوتي المحلي GAZON للاستعلام عن بيانات الإنتاج.",
        "يتعرّف المساعد على الأوامر الصوتية ويعالج الطلبات داخل شبكة المصنع.",
      ],
      inspection: [
        "اكتشاف عيوب الطلاء أثناء حركة هياكل السيارات على الناقل.",
        "أدير المشروع الاستثماري وأتحمل مسؤولية أهدافه وجدوله الزمني وميزانيته. أضع التصور التقني مع الفريق ونقيّم خيارات المعدات.",
        "نصمّم خلية الفحص الروبوتية ونحاكي حركة الكاميرات أثناء فحص الهياكل المتحركة على الناقل.",
      ],
      techpark: [
        "أتمتة مراجعة الوثائق الهندسية وتبادل تقديرات التكلفة.",
        "أعمل أيضًا بدوام جزئي بصفة اختصاصي رئيسي في المجمع التكنولوجي. طوّرت أدوات لمقارنة نسخ تقديرات التكلفة وتبادل البيانات مع GRAND-Smeta.",
        `استوردنا في التجربة ${pilot.estimates} تقديرات تضم ${pilot.lineItems} بندًا في GRAND-Smeta. بعد إعادة الحساب تطابقت المجاميع قبل ضريبة القيمة المضافة تمامًا مع نتائج Excel.`,
      ],
    },
  },
};
