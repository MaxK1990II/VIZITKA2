import { CAT_SOURCE_URL } from "@/lib/press";
import { PROFILE_FACTS } from "@/lib/profile-facts";
import type { Locale } from "@/lib/i18n/locale";

const designs = (locale: Locale) => PROFILE_FACTS.developedPartTypes.toLocaleString(locale, { useGrouping: "always" });
const printed = (locale: Locale) => PROFILE_FACTS.printedItems.toLocaleString(locale, { useGrouping: "always" });

export { CAT_SOURCE_URL } from "@/lib/press";

export type ProjectEvidence = {
  status: string;
  role: string;
  period?: string;
  sourceUrl?: string;
  sourceLabel?: string;
};

export type CatCaseStudyCopy = {
  detailsSummary: string;
  imageAlt: string;
  photoCredit: string;
  eyebrow: string;
  title: string;
  lead: string;
  chapters: readonly { title: string; body: string }[];
  timeline: readonly { year: string; text: string }[];
  metrics: readonly { value: string; label: string }[];
  sourceNote: string;
  sourceLabel: string;
  sourceUrl: string;
};

export type PortfolioDetailsCopy = {
  nav: { label: string; projects: string; demo: string; about: string; contact: string };
  contact: { telegram: string; email: string; profilePdf: string; pdfNote: string };
  press: { eyebrow: string; title: string; description: string; all: string; readArticle: string };
  projectLabels: { status: string; role: string; period: string; evidence: string };
  projectEvidence: Record<"dashboard" | "cobots" | "cat" | "judging", ProjectEvidence>;
  caseStudy: CatCaseStudyCopy;
};

type LanguageDetails = Omit<PortfolioDetailsCopy, "caseStudy"> & {
  caseStudy: Omit<CatCaseStudyCopy, "sourceUrl">;
};

function withSource(copy: LanguageDetails): PortfolioDetailsCopy {
  return {
    ...copy,
    projectEvidence: {
      ...copy.projectEvidence,
      cobots: { ...copy.projectEvidence.cobots, sourceUrl: CAT_SOURCE_URL },
      cat: { ...copy.projectEvidence.cat, sourceUrl: CAT_SOURCE_URL },
    },
    caseStudy: { ...copy.caseStudy, sourceUrl: CAT_SOURCE_URL },
  };
}

export const PORTFOLIO_DETAILS: Record<Locale, PortfolioDetailsCopy> = {
  ru: withSource({
    nav: { label: "Разделы портфолио", projects: "Проекты", demo: "3D-демо", about: "Обо мне", contact: "Связаться" },
    contact: { telegram: "Написать в Telegram", email: "Написать на почту", profilePdf: "Краткий профиль · PDF", pdfNote: "Русская версия для отправки коллегам" },
    press: { eyebrow: "СМИ", title: "Публикации о моей работе", description: "Репортажи, интервью и результаты инженерных конкурсов на ГАЗе.", all: "Все публикации", readArticle: "Читать материал" },
    projectLabels: { status: "Статус", role: "Мой вклад", period: "Период", evidence: "Подробнее" },
    projectEvidence: {
      dashboard: { status: "Разработано", role: "Разработал панель мониторинга цеха и локального голосового ассистента" },
      cobots: { status: "Опытная партия", role: "Спроектировал оснастку, настроил траектории кобота и подачу герметика", period: "По публикации 30 июля 2026", sourceLabel: "Публикация о проекте" },
      cat: { status: "Центр запущен в 2025 году", role: "Инициатор проекта и руководитель ЦАТ", period: "2021–2026", sourceLabel: "История создания ЦАТ" },
      judging: { status: "Экспертная практика", role: "Техническая оценка инженерных проектов и наставничество" },
    },
    caseStudy: {
      detailsSummary: "Подробности проекта", imageAlt: "Максим Каночкин с командой в Центре аддитивных технологий ГАЗ", photoCredit: "Фото: журнал «Время машин»",
      eyebrow: "Развитие центра · 2021–2026", title: "Центр аддитивных технологий ГАЗ",
      lead: `Создал ЦАТ и руковожу командой из ${PROFILE_FACTS.teamSize} специалистов. Мы выполняем заказы для ${PROFILE_FACTS.customerDivisions} подразделений завода. Запчасти для окрасочных роботов, которые раньше ждали от двух до шести месяцев, теперь печатаем за часы или дни.`,
      chapters: [
        { title: "Производственная задача", body: "Из-за износа небольшого пластикового упора мог остановиться окрасочный робот. Чтобы не ждать поставок из-за рубежа, цеху приходилось хранить запас таких деталей." },
        { title: "Моя роль и команда", body: "Предложил изготавливать запчасти на заводе, защитил проект центра и собрал команду. Вместе с коллегами оборудовали лабораторию в цехе и организовали производство." },
        { title: "Техническое решение", body: "Печатаем по готовым моделям и проектируем детали по образцам и эскизам. Подбираем материалы под условия работы. Для испытаний кобота на сборочной линии инженеры ЦАТ разработали оснастку и написали программу." },
      ],
      timeline: [
        { year: "2021", text: "Предложил печатать запчасти для роботов и изготовил первые образцы" },
        { year: "2022", text: "Защитил проект ЦАТ. Мой проект 3D-печати запчастей занял первое место в секции «Современные технологические процессы» на этапе дивизиона" },
        { year: "2025", text: "Вместе с командой запустил центр" },
        { year: "2026", text: "Освоили интеграцию роботов своими силами. Для внешнего производителя сельхозтехники изготовили опытный образец химически стойкого крепления" },
      ],
      metrics: [{ value: `>${PROFILE_FACTS.annualSavingsMillionsRub} млн ₽`, label: "экономический эффект в год" }, { value: `до ${PROFILE_FACTS.sparePartsCoveragePercent}%`, label: "номенклатуры пластиковых вспомогательных деталей роботов окраски" }, { value: `${PROFILE_FACTS.serialPositions}+`, label: "позиций в серийном производстве" }],
      sourceNote: `По данным руководителя ЦАТ на декабрь ${PROFILE_FACTS.referenceYear} года, освоено ${designs("ru")} позиций и напечатано более ${printed("ru")} изделий.`,
      sourceLabel: "История ЦАТ в «Управлении производством»",
    },
  }),
  de: withSource({
    nav: { label: "Portfolio-Bereiche", projects: "Projekte", demo: "3D-Demo", about: "Über mich", contact: "Kontakt" },
    contact: { telegram: "Über Telegram schreiben", email: "E-Mail schreiben", profilePdf: "Kurzprofil · PDF", pdfNote: "Russische Fassung zum Weitergeben" },
    press: { eyebrow: "Externe Berichte", title: "Meine Arbeit in der Presse", description: "Berichte über das Zentrum für additive Technologien, Robotik und meinen Weg bei GAZ.", all: "Alle Veröffentlichungen", readArticle: "Artikel lesen" },
    projectLabels: { status: "Status", role: "Mein Beitrag", period: "Zeitraum", evidence: "Details" },
    projectEvidence: {
      dashboard: { status: "Entwickelt", role: "Überwachungsdashboard für die Lackiererei und lokalen Sprachassistenten entwickelt" },
      cobots: { status: "Pilotserie", role: "Vorrichtungen konstruiert, Cobot-Bahnen und Dichtstoffzufuhr eingestellt", period: "Bericht vom 30. Juli 2026", sourceLabel: "Projektbericht" },
      cat: { status: "Zentrum 2025 eröffnet", role: "Projektinitiator und Leiter des ATC", period: "2021–2026", sourceLabel: "Entstehung des ATC" },
      judging: { status: "Expertentätigkeit", role: "Technische Bewertung von Ingenieurprojekten und Mentoring" },
    },
    caseStudy: {
      detailsSummary: "Projektdetails", imageAlt: "GAZ-Zentrum für additive Technologien", photoCredit: "Foto: Magazin „Время машин“",
      eyebrow: "Entwicklung des Zentrums · 2021–2026", title: "GAZ-Zentrum für additive Technologien",
      lead: `Ich habe das Zentrum gegründet und leite ein Team aus ${PROFILE_FACTS.teamSize} Fachkräften. Wir beliefern ${PROFILE_FACTS.customerDivisions} Abteilungen im Werk. Ersatzteile für Lackierroboter mit früheren Lieferzeiten von zwei bis sechs Monaten drucken wir heute in Stunden oder Tagen.`,
      chapters: [
        { title: "Die Produktionsaufgabe", body: "Ein verschlissener Kunststoffanschlag konnte einen Lackierroboter zum Stillstand bringen. Wegen der langen Lieferzeiten für Importteile musste die Lackiererei Ersatzteile vorhalten." },
        { title: "Meine Rolle und das Team", body: "Ich schlug vor, die Ersatzteile im Werk zu fertigen, stellte das Konzept für das Zentrum vor und baute das Team auf. Gemeinsam richteten wir ein Labor in der Werkhalle ein und nahmen die Fertigung auf." },
        { title: "Die technische Lösung", body: "Wir drucken nach gelieferten Modellen und konstruieren Teile nach Mustern oder Skizzen. Wir wählen die Werkstoffe je nach Einsatz aus. Für Cobot-Versuche an der Montagelinie entwickelte unser Team Vorrichtungen und Software." },
      ],
      timeline: [
        { year: "2021", text: "3D-Druck von Roboterersatzteilen vorgeschlagen und erste Muster gefertigt" },
        { year: "2022", text: "Zentrumskonzept vorgestellt und in der Wettbewerbsvorrunde der Sparte den ersten Platz in der Kategorie „Moderne Fertigungsverfahren“ belegt" },
        { year: "2025", text: "Zentrum gemeinsam mit dem Team eröffnet" },
        { year: "2026", text: "Roboter im Werk selbst integriert und für einen externen Landmaschinenhersteller den Prototyp einer chemikalienbeständigen Halterung gefertigt" },
      ],
      metrics: [{ value: `>${PROFILE_FACTS.annualSavingsMillionsRub} Mio. ₽`, label: "wirtschaftlicher Nutzen pro Jahr" }, { value: `bis zu ${PROFILE_FACTS.sparePartsCoveragePercent}%`, label: "Abdeckung des Spektrums an Kunststoff-Hilfsteilen für Lackierroboter" }, { value: `${PROFILE_FACTS.serialPositions}+`, label: "Teiletypen in Serienfertigung" }],
      sourceNote: `Das Zentrum meldete im Dezember ${PROFILE_FACTS.referenceYear} insgesamt ${designs("de")} verschiedene Teiletypen im Fertigungsspektrum und über ${printed("de")} gedruckte Teile.`,
      sourceLabel: "Die ATC-Geschichte bei Upravlenie Proizvodstvom",
    },
  }),
  fr: withSource({
    nav: { label: "Rubriques du portfolio", projects: "Projets", demo: "Démo 3D", about: "À propos", contact: "Contact" },
    contact: { telegram: "Écrire sur Telegram", email: "Envoyer un e-mail", profilePdf: "Profil résumé · PDF", pdfNote: "Version russe à partager avec vos collègues" },
    press: { eyebrow: "Regards extérieurs", title: "Mon travail dans la presse", description: "Articles sur le centre de technologies additives, la robotique et mon parcours chez GAZ.", all: "Toutes les publications", readArticle: "Lire l’article" },
    projectLabels: { status: "État", role: "Ma contribution", period: "Période", evidence: "En savoir plus" },
    projectEvidence: {
      dashboard: { status: "Développé", role: "Développement du tableau de bord de l’atelier et d’un assistant vocal local" },
      cobots: { status: "Présérie", role: "Conception de l’outillage, réglage des trajectoires du cobot et du débit de mastic", period: "Article du 30 juillet 2026", sourceLabel: "Article sur le projet" },
      cat: { status: "Centre ouvert en 2025", role: "Initiateur du projet et responsable du centre", period: "2021–2026", sourceLabel: "Création du centre" },
      judging: { status: "Activité d’expertise", role: "Évaluation technique de projets d’ingénierie et mentorat" },
    },
    caseStudy: {
      detailsSummary: "Détails du projet", imageAlt: "Centre de technologies additives de GAZ", photoCredit: "Photo : magazine « Время машин »",
      eyebrow: "Développement du centre · 2021–2026", title: "Centre de technologies additives de GAZ",
      lead: `J’ai créé le centre et je dirige une équipe de ${PROFILE_FACTS.teamSize} spécialistes au service de ${PROFILE_FACTS.customerDivisions} départements de l’usine. Nous imprimons en quelques heures ou quelques jours des pièces de robots de peinture dont la livraison prenait de deux à six mois.`,
      chapters: [
        { title: "Le besoin industriel", body: "L’usure d’une petite butée en plastique pouvait immobiliser un robot de peinture. Les délais d’importation obligeaient l’atelier à conserver un stock de pièces de rechange." },
        { title: "Mon rôle et l’équipe", body: "J’ai proposé de fabriquer les pièces sur place, défendu le projet de centre et constitué l’équipe. Ensemble, nous avons aménagé un laboratoire dans l’atelier et lancé la production." },
        { title: "La solution technique", body: "Nous imprimons à partir de modèles fournis et concevons des pièces à partir de croquis ou d’échantillons. Nous choisissons le matériau selon l’usage. Nos ingénieurs ont conçu l’outillage et écrit le logiciel pour les essais du cobot sur la ligne d’assemblage." },
      ],
      timeline: [
        { year: "2021", text: "Proposition d’imprimer en 3D des pièces de robots et réalisation des premiers échantillons" },
        { year: "2022", text: "Présentation du projet de centre et première place dans la catégorie « Procédés de fabrication modernes » à l’étape du concours de la division" },
        { year: "2025", text: "Ouverture du centre avec l’équipe" },
        { year: "2026", text: "Intégration de robots en interne et fabrication d’un prototype de fixation résistant aux produits chimiques pour un constructeur externe de matériel agricole" },
      ],
      metrics: [{ value: `>${PROFILE_FACTS.annualSavingsMillionsRub} M₽`, label: "d’effet économique annuel" }, { value: `jusqu’à ${PROFILE_FACTS.sparePartsCoveragePercent}%`, label: "Couverture des références de pièces auxiliaires plastiques des robots de peinture" }, { value: `${PROFILE_FACTS.serialPositions}+`, label: "références produites en série" }],
      sourceNote: `En décembre ${PROFILE_FACTS.referenceYear}, le centre comptait ${designs("fr")} références dans sa gamme de fabrication et plus de ${printed("fr")} pièces imprimées.`,
      sourceLabel: "L’histoire du centre dans Upravlenie Proizvodstvom",
    },
  }),
  es: withSource({
    nav: { label: "Secciones del portafolio", projects: "Proyectos", demo: "Demo 3D", about: "Sobre mí", contact: "Contacto" },
    contact: { telegram: "Escribir por Telegram", email: "Enviar un correo", profilePdf: "Perfil breve · PDF", pdfNote: "Versión rusa para compartir con colegas" },
    press: { eyebrow: "Mirada externa", title: "Mi trabajo en la prensa", description: "Publicaciones sobre el centro de fabricación aditiva, robótica y mi trayectoria en GAZ.", all: "Todas las publicaciones", readArticle: "Leer artículo" },
    projectLabels: { status: "Estado", role: "Mi contribución", period: "Periodo", evidence: "Detalles" },
    projectEvidence: {
      dashboard: { status: "Desarrollado", role: "Desarrollé el panel del taller de pintura y un asistente de voz local" },
      cobots: { status: "Lote piloto", role: "Diseñé el utillaje y ajusté las trayectorias del cobot y el caudal de sellador", period: "Artículo del 30 de julio de 2026", sourceLabel: "Artículo del proyecto" },
      cat: { status: "Centro abierto en 2025", role: "Impulsor del proyecto y responsable del centro", period: "2021–2026", sourceLabel: "Creación del centro" },
      judging: { status: "Actividad como experto", role: "Evaluación técnica de proyectos de ingeniería y mentoría" },
    },
    caseStudy: {
      detailsSummary: "Detalles del proyecto", imageAlt: "Centro de fabricación aditiva de GAZ", photoCredit: "Foto: revista «Время машин»",
      eyebrow: "Evolución del centro · 2021–2026", title: "Centro de fabricación aditiva de GAZ",
      lead: `Fundé el centro y dirijo un equipo de ${PROFILE_FACTS.teamSize} especialistas que atiende a ${PROFILE_FACTS.customerDivisions} departamentos de la planta. Ahora imprimimos en horas o días los repuestos para robots de pintura que antes tardaban de dos a seis meses en llegar.`,
      chapters: [
        { title: "El problema de producción", body: "El desgaste de un pequeño tope de plástico podía detener un robot de pintura. Los plazos de importación obligaban al taller a mantener una reserva de repuestos." },
        { title: "Mi papel y el equipo", body: "Propuse fabricar los repuestos en planta, defendí el proyecto del centro y formé el equipo. Juntos instalamos un laboratorio en el taller y pusimos en marcha la producción." },
        { title: "La solución técnica", body: "Imprimimos a partir de modelos facilitados por los clientes y diseñamos piezas a partir de muestras o bocetos. Elegimos el material para cada uso. Para las pruebas del cobot en la línea de montaje, nuestros ingenieros diseñaron el utillaje y desarrollaron el software." },
      ],
      timeline: [
        { year: "2021", text: "Propuse imprimir en 3D repuestos para robots y fabriqué las primeras muestras" },
        { year: "2022", text: "Defendí el proyecto del centro y obtuve el primer puesto en la categoría «Procesos de fabricación modernos» en la fase de la división" },
        { year: "2025", text: "Pusimos en marcha el centro con el equipo" },
        { year: "2026", text: "Integramos robots con recursos propios y fabricamos un prototipo de soporte resistente a productos químicos para un fabricante externo de maquinaria agrícola" },
      ],
      metrics: [{ value: `>${PROFILE_FACTS.annualSavingsMillionsRub} M₽`, label: "de efecto económico anual" }, { value: `hasta el ${PROFILE_FACTS.sparePartsCoveragePercent}%`, label: "Cobertura de referencias de piezas auxiliares plásticas de robots de pintura" }, { value: `${PROFILE_FACTS.serialPositions}+`, label: "referencias en producción en serie" }],
      sourceNote: `En diciembre de ${PROFILE_FACTS.referenceYear}, el centro registraba ${designs("es")} referencias en su gama de fabricación y más de ${printed("es")} piezas impresas.`,
      sourceLabel: "La historia del centro en Upravlenie Proizvodstvom",
    },
  }),
  pt: withSource({
    nav: { label: "Seções do portfólio", projects: "Projetos", demo: "Demo 3D", about: "Sobre mim", contact: "Contato" },
    contact: { telegram: "Enviar pelo Telegram", email: "Enviar e-mail", profilePdf: "Perfil resumido · PDF", pdfNote: "Versão em russo para compartilhar com colegas" },
    press: { eyebrow: "Visão externa", title: "Meu trabalho na imprensa", description: "Publicações sobre o centro de manufatura aditiva, robótica e minha trajetória na GAZ.", all: "Todas as publicações", readArticle: "Ler matéria" },
    projectLabels: { status: "Situação", role: "Minha contribuição", period: "Período", evidence: "Detalhes" },
    projectEvidence: {
      dashboard: { status: "Desenvolvido", role: "Desenvolvi o painel do setor de pintura e um assistente de voz local" },
      cobots: { status: "Lote piloto", role: "Projetei os dispositivos e ajustei as trajetórias do cobot e a vazão de selante", period: "Publicação de 30 de julho de 2026", sourceLabel: "Matéria sobre o projeto" },
      cat: { status: "Centro inaugurado em 2025", role: "Idealizador do projeto e líder do centro", period: "2021–2026", sourceLabel: "Criação do centro" },
      judging: { status: "Atuação como especialista", role: "Avaliação técnica de projetos de engenharia e mentoria" },
    },
    caseStudy: {
      detailsSummary: "Detalhes do projeto", imageAlt: "Centro de manufatura aditiva da GAZ", photoCredit: "Foto: revista «Время машин»",
      eyebrow: "Evolução do centro · 2021–2026", title: "Centro de manufatura aditiva da GAZ",
      lead: `Criei o centro e lidero uma equipe de ${PROFILE_FACTS.teamSize} especialistas que atende ${PROFILE_FACTS.customerDivisions} departamentos da fábrica. Hoje imprimimos em horas ou dias peças para robôs de pintura que antes levavam de dois a seis meses para chegar.`,
      chapters: [
        { title: "O problema de produção", body: "O desgaste de um pequeno batente de plástico podia paralisar um robô de pintura. Os prazos de importação exigiam um estoque permanente de peças de reposição." },
        { title: "Meu papel e a equipe", body: "Propus fabricar as peças na própria fábrica, defendi o projeto do centro e formei a equipe. Juntos, montamos um laboratório no setor de pintura e iniciamos a produção." },
        { title: "A solução técnica", body: "Imprimimos a partir de modelos fornecidos e projetamos peças com base em amostras e esboços. Escolhemos o material conforme a aplicação. Nossos engenheiros criaram os dispositivos e o software para testar o cobot na linha de montagem." },
      ],
      timeline: [
        { year: "2021", text: "Propus imprimir peças de reposição para robôs em 3D e produzi as primeiras amostras" },
        { year: "2022", text: "Defendi o projeto do centro e conquistei o primeiro lugar na categoria “Processos modernos de fabricação” na etapa da divisão" },
        { year: "2025", text: "Iniciamos as operações do centro em equipe" },
        { year: "2026", text: "Passamos a integrar robôs internamente e produzimos um protótipo de suporte resistente a produtos químicos para um fabricante externo de máquinas agrícolas" },
      ],
      metrics: [{ value: `>${PROFILE_FACTS.annualSavingsMillionsRub} mi ₽`, label: "de efeito econômico anual" }, { value: `até ${PROFILE_FACTS.sparePartsCoveragePercent}%`, label: "Cobertura da gama de peças auxiliares plásticas de robôs de pintura" }, { value: `${PROFILE_FACTS.serialPositions}+`, label: "tipos de peça em produção seriada" }],
      sourceNote: `Em dezembro de ${PROFILE_FACTS.referenceYear}, o centro registrava ${designs("pt")} tipos de peças em sua linha de produção e mais de ${printed("pt")} peças impressas.`,
      sourceLabel: "A história do centro em Upravlenie Proizvodstvom",
    },
  }),
  it: withSource({
    nav: { label: "Sezioni del portfolio", projects: "Progetti", demo: "Demo 3D", about: "Profilo", contact: "Contatti" },
    contact: { telegram: "Scrivi su Telegram", email: "Invia un’e-mail", profilePdf: "Profilo breve · PDF", pdfNote: "Versione russa da condividere con i colleghi" },
    press: { eyebrow: "Uno sguardo esterno", title: "Il mio lavoro sulla stampa", description: "Articoli sul centro di tecnologie additive, la robotica e il mio percorso in GAZ.", all: "Tutte le pubblicazioni", readArticle: "Leggi l’articolo" },
    projectLabels: { status: "Stato", role: "Il mio contributo", period: "Periodo", evidence: "Dettagli" },
    projectEvidence: {
      dashboard: { status: "Sviluppato", role: "Ho sviluppato il cruscotto del reparto verniciatura e un assistente vocale locale" },
      cobots: { status: "Lotto pilota", role: "Ho progettato le attrezzature e regolato le traiettorie del cobot e la portata del sigillante", period: "Articolo del 30 luglio 2026", sourceLabel: "Articolo sul progetto" },
      cat: { status: "Centro avviato nel 2025", role: "Promotore del progetto e responsabile del centro", period: "2021–2026", sourceLabel: "Come è nato il centro" },
      judging: { status: "Attività di esperto", role: "Valutazione tecnica di progetti ingegneristici e mentoring" },
    },
    caseStudy: {
      detailsSummary: "Dettagli del progetto", imageAlt: "Centro di tecnologie additive GAZ", photoCredit: "Foto: rivista «Время машин»",
      eyebrow: "Sviluppo del centro · 2021–2026", title: "Centro di tecnologie additive GAZ",
      lead: `Ho fondato il centro e dirigo un gruppo di ${PROFILE_FACTS.teamSize} specialisti che lavora per ${PROFILE_FACTS.customerDivisions} reparti dello stabilimento. Ora stampiamo in ore o giorni i ricambi per i robot di verniciatura che prima richiedevano da due a sei mesi di attesa.`,
      chapters: [
        { title: "Il problema produttivo", body: "L’usura di un piccolo fermo in plastica poteva bloccare un robot di verniciatura. I tempi di importazione imponevano al reparto di tenere una scorta di ricambi." },
        { title: "Il mio ruolo e il team", body: "Ho proposto di produrre i ricambi internamente, presentato il progetto del centro e formato il gruppo. Insieme abbiamo allestito un laboratorio in reparto e avviato la produzione." },
        { title: "La soluzione tecnica", body: "Stampiamo da modelli forniti e progettiamo pezzi a partire da campioni e schizzi. Scegliamo i materiali in base all’uso. I nostri ingegneri hanno realizzato le attrezzature e il software per le prove del cobot sulla linea di montaggio." },
      ],
      timeline: [
        { year: "2021", text: "Ho proposto di stampare in 3D i ricambi dei robot e realizzato i primi campioni" },
        { year: "2022", text: "Ho presentato il progetto del centro e ottenuto il primo posto nella categoria «Processi produttivi moderni» nella fase divisionale del concorso" },
        { year: "2025", text: "Ho avviato il centro con il gruppo di lavoro" },
        { year: "2026", text: "Abbiamo integrato i robot internamente e prodotto il prototipo di un supporto resistente agli agenti chimici per un costruttore esterno di macchine agricole" },
      ],
      metrics: [{ value: `>${PROFILE_FACTS.annualSavingsMillionsRub} mln ₽`, label: "di effetto economico annuo" }, { value: `fino al ${PROFILE_FACTS.sparePartsCoveragePercent}%`, label: "Copertura della gamma di componenti ausiliari plastici dei robot di verniciatura" }, { value: `${PROFILE_FACTS.serialPositions}+`, label: "tipi di componenti prodotti in serie" }],
      sourceNote: `A dicembre ${PROFILE_FACTS.referenceYear} il centro contava ${designs("it")} tipologie di pezzi nella propria gamma e oltre ${printed("it")} pezzi stampati.`,
      sourceLabel: "La storia del centro su Upravlenie Proizvodstvom",
    },
  }),
  tr: withSource({
    nav: { label: "Portföy bölümleri", projects: "Projeler", demo: "3D demo", about: "Hakkımda", contact: "İletişim" },
    contact: { telegram: "Telegram’dan yazın", email: "E-posta gönderin", profilePdf: "Kısa profil · PDF", pdfNote: "İş arkadaşlarıyla paylaşmak için Rusça sürüm" },
    press: { eyebrow: "Dışarıdan bakış", title: "Basında çalışmalarım", description: "Eklemeli teknolojiler merkezi, robotik ve GAZ’daki kariyerim hakkında yayınlar.", all: "Tüm yayınlar", readArticle: "Yazıyı okuyun" },
    projectLabels: { status: "Durum", role: "Katkım", period: "Dönem", evidence: "Ayrıntılar" },
    projectEvidence: {
      dashboard: { status: "Geliştirildi", role: "Boyahane izleme panelini ve yerel sesli asistanı geliştirdim" },
      cobots: { status: "Pilot parti", role: "Fikstür tasarladım, kobot yörüngelerini ve sızdırmazlık malzemesi akışını ayarladım", period: "30 Temmuz 2026 tarihli yayına göre", sourceLabel: "Proje yazısı" },
      cat: { status: "Merkez 2025’te açıldı", role: "Projenin başlatıcısı ve merkez yöneticisi", period: "2021–2026", sourceLabel: "Merkezin kuruluşu" },
      judging: { status: "Uzmanlık çalışmaları", role: "Mühendislik projelerinin teknik değerlendirmesi ve mentorluk" },
    },
    caseStudy: {
      detailsSummary: "Proje ayrıntıları", imageAlt: "GAZ Eklemeli Teknolojiler Merkezi", photoCredit: "Fotoğraf: «Время машин» dergisi",
      eyebrow: "Merkezin gelişimi · 2021–2026", title: "GAZ Eklemeli Teknolojiler Merkezi",
      lead: `Merkezi kurdum ve fabrikanın ${PROFILE_FACTS.customerDivisions} birimine hizmet veren ${PROFILE_FACTS.teamSize} kişilik uzman ekibi yönetiyorum. Eskiden teslimatı iki ila altı ay süren boya robotu yedek parçalarını artık saatler veya günler içinde basıyoruz.`,
      chapters: [
        { title: "Üretim sorunu", body: "Küçük bir plastik dayamanın aşınması boya robotunu durdurabiliyordu. İthalat uzun sürdüğü için boyahane sürekli yedek parça stoğu tutmak zorundaydı." },
        { title: "Benim rolüm ve ekip", body: "Yedek parçaların fabrikada üretilmesini önerdim, merkez projesini sundum ve ekibi kurdum. Birlikte boyahanede bir laboratuvar kurup üretime başladık." },
        { title: "Teknik çözüm", body: "Hazır modellerden baskı yapıyor, numune ve eskizlerden parça tasarlıyoruz. Malzemeyi kullanım amacına göre seçiyoruz. Montaj hattındaki kobot denemeleri için mühendislerimiz fikstür ve yazılım geliştirdi." },
      ],
      timeline: [
        { year: "2021", text: "Robot yedek parçalarının 3D baskıyla üretilmesini önerdim ve ilk numuneleri hazırladım" },
        { year: "2022", text: "Merkez projesini sundum ve yarışmanın bölüm etabında “Modern üretim süreçleri” kategorisinde birinci oldum" },
        { year: "2025", text: "Merkezi ekibimle birlikte faaliyete geçirdim" },
        { year: "2026", text: "Robotları kendi ekibimizle entegre ettik. Şirket dışından bir tarım makineleri üreticisi için kimyasallara dayanıklı bağlantı parçası prototipi ürettik" },
      ],
      metrics: [{ value: `>${PROFILE_FACTS.annualSavingsMillionsRub} milyon ₽`, label: "yıllık ekonomik etki" }, { value: `%${PROFILE_FACTS.sparePartsCoveragePercent}’e kadar`, label: "Boyama robotlarının plastik yardımcı parça çeşitlerinin kapsamı" }, { value: `${PROFILE_FACTS.serialPositions}+`, label: "seri üretimdeki parça çeşidi" }],
      sourceNote: `Merkezin Aralık ${PROFILE_FACTS.referenceYear} verilerine göre üretim kapsamına ${designs("tr")} parça çeşidi alındı. Basılan parça sayısı ${printed("tr")} eşiğini aştı.`,
      sourceLabel: "Upravlenie Proizvodstvom’da merkezin hikâyesi",
    },
  }),
  zh: withSource({
    nav: { label: "作品集导航", projects: "项目", demo: "3D 演示", about: "关于我", contact: "联系我" },
    contact: { telegram: "通过 Telegram 联系", email: "发送邮件", profilePdf: "个人简介 · PDF", pdfNote: "俄语版，可转发给同事" },
    press: { eyebrow: "外部报道", title: "关于我的工作", description: "有关 GAZ 增材技术中心、机器人应用与职业发展的报道。", all: "所有报道", readArticle: "阅读报道" },
    projectLabels: { status: "状态", role: "我的贡献", period: "时间", evidence: "了解更多" },
    projectEvidence: {
      dashboard: { status: "已开发", role: "开发涂装车间监控面板和本地语音助手" },
      cobots: { status: "试制批次", role: "设计工装，调整协作机器人的轨迹和密封胶供给量", period: "据 2026 年 7 月 30 日报道", sourceLabel: "项目报道" },
      cat: { status: "中心于 2025 年投入运行", role: "项目发起人及中心负责人", period: "2021–2026", sourceLabel: "中心创建历程" },
      judging: { status: "专家评审实践", role: "工程项目技术评审与指导" },
    },
    caseStudy: {
      detailsSummary: "项目详情", imageAlt: "GAZ 增材技术中心", photoCredit: "图片：《Время машин》杂志",
      eyebrow: "中心发展历程 · 2021–2026", title: "GAZ 增材技术中心",
      lead: `我创建了增材技术中心，带领 ${PROFILE_FACTS.teamSize} 名专业人员为工厂的 ${PROFILE_FACTS.customerDivisions} 个部门提供服务。过去，涂装机器人备件的交货期长达两至六个月。如今我们只需几小时到几天就能打印出来。`,
      chapters: [
        { title: "生产中的问题", body: "一个小小的塑料限位块磨损就可能导致涂装机器人停机。由于进口耗时，车间必须常备库存。" },
        { title: "我的职责与团队", body: "我提议在厂内生产备件，完成了中心项目答辩并组建了团队。我们一起在车间建成实验室，启动了生产。" },
        { title: "技术方案", body: "团队既能根据客户提供的模型打印，也能从实物或草图出发设计零件，并按用途选材。为在装配线上测试协作机器人，中心工程师自行设计了工装并编写了软件。" },
      ],
      timeline: [
        { year: "2021", text: "提议用 3D 打印生产机器人备件，制成首批样品" },
        { year: "2022", text: "完成中心项目答辩，在事业部阶段的“现代制造工艺”组获得第一名" },
        { year: "2025", text: "与团队共同启动中心运营" },
        { year: "2026", text: "自主开展机器人集成，为外部农机制造商试制耐化学腐蚀的固定件" },
      ],
      metrics: [{ value: `>${PROFILE_FACTS.annualSavingsMillionsRub}00 万₽`, label: "年度经济效益" }, { value: `最高 ${PROFILE_FACTS.sparePartsCoveragePercent}%`, label: "喷涂机器人塑料辅助零件的品种覆盖率" }, { value: `${PROFILE_FACTS.serialPositions}+`, label: "种量产零件" }],
      sourceNote: `据中心截至 ${PROFILE_FACTS.referenceYear} 年 12 月的统计，已掌握 ${designs("zh")} 种产品的制造工艺，累计打印超过 ${printed("zh")} 件。`,
      sourceLabel: "《生产管理》中的中心报道",
    },
  }),
  ko: withSource({
    nav: { label: "포트폴리오 탐색", projects: "프로젝트", demo: "3D 데모", about: "소개", contact: "연락" },
    contact: { telegram: "Telegram으로 연락", email: "이메일 보내기", profilePdf: "프로필 요약 · PDF", pdfNote: "동료에게 공유할 수 있는 러시아어 버전" },
    press: { eyebrow: "외부 보도", title: "업무 관련 기사", description: "GAZ의 적층 기술 센터 설립, 로봇화와 경력에 관한 기사입니다.", all: "전체 기사", readArticle: "기사 읽기" },
    projectLabels: { status: "상태", role: "기여", period: "기간", evidence: "자세히 보기" },
    projectEvidence: {
      dashboard: { status: "개발 완료", role: "도장 공장 모니터링 대시보드와 로컬 음성 비서 개발" },
      cobots: { status: "시범 생산분", role: "치공구 설계, 협동로봇 경로 및 실란트 공급량 조정", period: "2026년 7월 30일 기사 기준", sourceLabel: "프로젝트 기사" },
      cat: { status: "2025년 센터 가동", role: "프로젝트 제안자 및 센터 책임자", period: "2021–2026", sourceLabel: "센터 설립 이야기" },
      judging: { status: "전문가 활동", role: "엔지니어링 프로젝트 기술 심사 및 멘토링" },
    },
    caseStudy: {
      detailsSummary: "프로젝트 세부 내용", imageAlt: "GAZ 적층 기술 센터", photoCredit: "사진: 「Время машин」 잡지",
      eyebrow: "센터 성장 과정 · 2021–2026", title: "GAZ 적층 기술 센터",
      lead: `센터를 설립하고 전문가 ${PROFILE_FACTS.teamSize}명으로 구성된 팀을 이끌며 공장 내 ${PROFILE_FACTS.customerDivisions}개 부서의 주문을 처리하고 있습니다. 이전에는 도장 로봇 부품을 받기까지 두 달에서 여섯 달이 걸렸지만 지금은 수 시간에서 수일 안에 출력합니다.`,
      chapters: [
        { title: "생산 과제", body: "작은 플라스틱 스토퍼가 마모돼도 도장 로봇이 멈출 수 있었습니다. 수입에 시간이 오래 걸려 도장 공장은 예비 부품을 상시 비축해야 했습니다." },
        { title: "역할과 팀", body: "로봇 부품의 자체 생산을 제안하고 센터 설립안을 발표한 뒤 팀을 구성했습니다. 동료들과 함께 공장 안에 실험실을 갖추고 생산을 시작했습니다." },
        { title: "기술적 해결", body: "제공받은 모델을 출력하거나 실물과 스케치로 부품을 설계하고 용도에 맞는 소재를 선정합니다. 조립 라인에서 협동로봇을 시험하기 위해 센터 엔지니어들이 치공구와 소프트웨어를 직접 개발했습니다." },
      ],
      timeline: [
        { year: "2021", text: "로봇 부품의 3D 프린팅을 제안하고 첫 시제품 제작" },
        { year: "2022", text: "센터 설립안 발표 및 사업부 경진대회 ‘현대 생산 공정’ 부문 1위" },
        { year: "2025", text: "팀과 함께 센터 가동 시작" },
        { year: "2026", text: "자체 로봇 통합 작업 수행 및 외부 농기계 제조사를 위한 내화학성 고정 부품 시제품 제작" },
      ],
      metrics: [{ value: `>${PROFILE_FACTS.annualSavingsMillionsRub}00만 ₽`, label: "연간 경제 효과" }, { value: `최대 ${PROFILE_FACTS.sparePartsCoveragePercent}%`, label: "도장 로봇 플라스틱 보조 부품의 품목 범위" }, { value: `${PROFILE_FACTS.serialPositions}+`, label: "종의 부품 양산" }],
      sourceNote: `센터의 ${PROFILE_FACTS.referenceYear}년 12월 집계 기준, 생산 기술을 확보한 품목은 ${designs("ko")}종이며 누적 출력 수량은 ${printed("ko")}개를 넘었습니다.`,
      sourceLabel: "‘생산 관리’의 센터 기사",
    },
  }),
  hi: withSource({
    nav: { label: "पोर्टफोलियो नेविगेशन", projects: "परियोजनाएँ", demo: "3D डेमो", about: "परिचय", contact: "संपर्क" },
    contact: { telegram: "Telegram पर संपर्क करें", email: "ईमेल भेजें", profilePdf: "संक्षिप्त प्रोफाइल · PDF", pdfNote: "सहकर्मियों के साथ साझा करने के लिए रूसी संस्करण" },
    press: { eyebrow: "बाहरी दृष्टिकोण", title: "मेरे काम पर प्रकाशन", description: "GAZ में एडिटिव टेक्नोलॉजी सेंटर की स्थापना, रोबोटीकरण और पेशेवर यात्रा पर लेख।", all: "सभी प्रकाशन", readArticle: "लेख पढ़ें" },
    projectLabels: { status: "स्थिति", role: "मेरा योगदान", period: "अवधि", evidence: "विस्तार से" },
    projectEvidence: {
      dashboard: { status: "विकसित", role: "पेंट शॉप का मॉनिटरिंग डैशबोर्ड और स्थानीय वॉइस असिस्टेंट विकसित किए" },
      cobots: { status: "पायलट बैच", role: "टूलिंग का डिज़ाइन बनाया, कोबोट के पथ और सीलेंट की आपूर्ति को समायोजित किया", period: "30 जुलाई 2026 के प्रकाशन के अनुसार", sourceLabel: "परियोजना पर लेख" },
      cat: { status: "सेंटर 2025 में शुरू हुआ", role: "परियोजना के प्रस्तावक और सेंटर प्रमुख", period: "2021–2026", sourceLabel: "सेंटर की स्थापना" },
      judging: { status: "विशेषज्ञ कार्य", role: "इंजीनियरिंग परियोजनाओं का तकनीकी मूल्यांकन और मार्गदर्शन" },
    },
    caseStudy: {
      detailsSummary: "परियोजना का विवरण", imageAlt: "GAZ एडिटिव टेक्नोलॉजी सेंटर", photoCredit: "फ़ोटो: «Время машин» पत्रिका",
      eyebrow: "केंद्र का विकास · 2021–2026", title: "GAZ एडिटिव टेक्नोलॉजी सेंटर",
      lead: `मैंने केंद्र की स्थापना की और अब ${PROFILE_FACTS.teamSize} विशेषज्ञों की टीम का नेतृत्व करता हूँ। हम कारखाने के ${PROFILE_FACTS.customerDivisions} विभागों के ऑर्डर पूरे करते हैं। पेंटिंग रोबोट के जिन पुर्ज़ों को आने में दो से छह महीने लगते थे, उन्हें अब हम कुछ घंटों या दिनों में प्रिंट करते हैं।`,
      chapters: [
        { title: "उत्पादन की समस्या", body: "एक छोटे से प्लास्टिक स्टॉपर के घिसने पर पेंटिंग रोबोट रुक सकता था। आयात में समय लगने के कारण पेंट शॉप को अतिरिक्त पुर्ज़े हमेशा स्टॉक में रखने पड़ते थे।" },
        { title: "मेरी भूमिका और टीम", body: "मैंने कारखाने में ही पुर्ज़े बनाने का सुझाव दिया, केंद्र की योजना प्रस्तुत की और टीम बनाई। हमने मिलकर वर्कशॉप में प्रयोगशाला तैयार की और उत्पादन शुरू किया।" },
        { title: "तकनीकी समाधान", body: "हम तैयार मॉडल से प्रिंट करते हैं और नमूनों या रेखाचित्रों से पुर्ज़े डिज़ाइन करते हैं। सामग्री उपयोग के अनुसार चुनते हैं। असेंबली लाइन पर कोबोट के परीक्षण के लिए हमारे इंजीनियरों ने टूलिंग और सॉफ़्टवेयर तैयार किए।" },
      ],
      timeline: [
        { year: "2021", text: "रोबोट के पुर्ज़ों की 3D प्रिंटिंग का प्रस्ताव दिया और पहले नमूने बनाए" },
        { year: "2022", text: "केंद्र की परियोजना प्रस्तुत की और प्रतियोगिता के डिविज़न स्तर पर ‘आधुनिक उत्पादन प्रक्रियाएँ’ श्रेणी में पहला स्थान पाया" },
        { year: "2025", text: "टीम के साथ केंद्र का संचालन शुरू किया" },
        { year: "2026", text: "रोबोट का एकीकरण अपनी टीम ने किया। एक बाहरी कृषि मशीनरी निर्माता के लिए रसायनरोधी माउंट का नमूना बनाया" },
      ],
      metrics: [{ value: `>${PROFILE_FACTS.annualSavingsMillionsRub * 10} लाख ₽`, label: "वार्षिक आर्थिक प्रभाव" }, { value: `अधिकतम ${PROFILE_FACTS.sparePartsCoveragePercent}%`, label: "पेंटिंग रोबोट के प्लास्टिक सहायक पार्ट्स के प्रकारों का कवरेज" }, { value: `${PROFILE_FACTS.serialPositions}+`, label: "प्रकार के पुर्ज़ों का नियमित उत्पादन" }],
      sourceNote: `दिसंबर ${PROFILE_FACTS.referenceYear} तक केंद्र के आँकड़ों के अनुसार, हमने ${designs("hi")} तरह के पुर्ज़े बनाने की क्षमता हासिल की और ${printed("hi")} से अधिक वस्तुएँ प्रिंट कीं।`,
      sourceLabel: "‘उत्पादन प्रबंधन’ में सेंटर की कहानी",
    },
  }),
  ja: withSource({
    nav: { label: "ポートフォリオの案内", projects: "プロジェクト", demo: "3D デモ", about: "プロフィール", contact: "連絡" },
    contact: { telegram: "Telegram で連絡", email: "メールを送る", profilePdf: "プロフィール概要 · PDF", pdfNote: "同僚への共有用ロシア語版" },
    press: { eyebrow: "外部メディア", title: "取り組みに関する記事", description: "GAZ の積層造形技術センター設立、ロボット化、キャリアを紹介した記事です。", all: "すべての記事", readArticle: "記事を読む" },
    projectLabels: { status: "状況", role: "担当・貢献", period: "時期", evidence: "詳細" },
    projectEvidence: {
      dashboard: { status: "開発済み", role: "塗装工場の監視ダッシュボードとローカル音声アシスタントを開発" },
      cobots: { status: "試作ロット", role: "治具の設計、協働ロボットの軌道とシーリング材の供給量の調整", period: "2026年7月30日掲載記事時点", sourceLabel: "プロジェクトの記事" },
      cat: { status: "2025年にセンター稼働", role: "プロジェクト発案者・センター責任者", period: "2021–2026", sourceLabel: "センター設立の経緯" },
      judging: { status: "専門家としての活動", role: "技術プロジェクトの審査と指導" },
    },
    caseStudy: {
      detailsSummary: "プロジェクトの詳細", imageAlt: "GAZ 積層造形技術センター", photoCredit: "写真：雑誌「Время машин」",
      eyebrow: "センターの歩み · 2021–2026", title: "GAZ 積層造形技術センター",
      lead: `センターを設立し、現在は${PROFILE_FACTS.teamSize}名の専門スタッフを率いて工場内の${PROFILE_FACTS.customerDivisions}部門からの依頼に対応しています。調達に2か月から6か月かかっていた塗装ロボットの補修部品を、今では数時間から数日で造形しています。`,
      chapters: [
        { title: "生産現場の課題", body: "小さな樹脂製ストッパーの摩耗でも塗装ロボットが停止することがあります。輸入に時間がかかるため、塗装工場では常に補修部品を備蓄していました。" },
        { title: "役割とチーム", body: "補修部品の内製化を提案し、センター設立の計画を発表してチームを編成しました。メンバーと工場内にラボを整備し、生産を始めました。" },
        { title: "技術的な解決策", body: "支給されたモデルによる造形のほか、現物やスケッチからの部品設計、用途に応じた材料選定も行います。組立ラインで協働ロボットを試験するため、センターの技術者が治具とソフトウェアを開発しました。" },
      ],
      timeline: [
        { year: "2021", text: "ロボットの補修部品を3Dプリンターで製造することを提案し、最初の試作品を製作" },
        { year: "2022", text: "センター設立計画を発表し、事業部大会の「先進生産プロセス」部門で1位を獲得" },
        { year: "2025", text: "チームとともにセンターの操業を開始" },
        { year: "2026", text: "自社でロボットのシステム統合を実施。社外の農機メーカー向けに耐薬品性のある固定具を試作" },
      ],
      metrics: [{ value: `>${PROFILE_FACTS.annualSavingsMillionsRub}00万 ₽`, label: "年間経済効果" }, { value: `最大${PROFILE_FACTS.sparePartsCoveragePercent}%`, label: "塗装ロボット用樹脂補助部品の品目カバー率" }, { value: `${PROFILE_FACTS.serialPositions}+`, label: "品目を量産" }],
      sourceNote: `センターの集計によると、${PROFILE_FACTS.referenceYear}年12月時点で製造に対応した品目は${designs("ja")}種類、累計造形数は${printed("ja")}点を超えています。`,
      sourceLabel: "「生産管理」掲載のセンター紹介記事",
    },
  }),
  ar: withSource({
    nav: { label: "أقسام الملف المهني", projects: "المشاريع", demo: "عرض ثلاثي الأبعاد", about: "نبذة عني", contact: "تواصل" },
    contact: { telegram: "تواصل عبر Telegram", email: "أرسل بريدًا إلكترونيًا", profilePdf: "ملف مهني موجز · PDF", pdfNote: "نسخة باللغة الروسية لمشاركتها مع الزملاء" },
    press: { eyebrow: "من الصحافة", title: "منشورات عن عملي", description: "مواد عن تأسيس مركز التقنيات الإضافية والروبوتات والمسار المهني في GAZ.", all: "جميع المنشورات", readArticle: "قراءة المقال" },
    projectLabels: { status: "الحالة", role: "مساهمتي", period: "الفترة", evidence: "المزيد" },
    projectEvidence: {
      dashboard: { status: "اكتمل التطوير", role: "طوّرت لوحة متابعة ورشة الطلاء ومساعدًا صوتيًا يعمل محليًا" },
      cobots: { status: "دفعة تجريبية", role: "صممت أدوات التثبيت وضبطت مسارات الروبوت التعاوني ومعدل تدفق مادة الإحكام", period: "وفقًا لمنشور 30 يوليو 2026", sourceLabel: "مقال عن المشروع" },
      cat: { status: "بدأ المركز العمل في 2025", role: "صاحب مبادرة المشروع ومدير المركز", period: "2021–2026", sourceLabel: "قصة تأسيس المركز" },
      judging: { status: "ممارسة مهنية", role: "التقييم التقني للمشاريع الهندسية والإرشاد" },
    },
    caseStudy: {
      detailsSummary: "تفاصيل المشروع", imageAlt: "مركز التقنيات الإضافية في GAZ", photoCredit: "الصورة: مجلة «Время машин»",
      eyebrow: "تطور المركز · 2021–2026", title: "مركز التقنيات الإضافية في GAZ",
      lead: `أسست المركز وأقود فريقًا من ${PROFILE_FACTS.teamSize} متخصصين. نلبّي معًا طلبات ${PROFILE_FACTS.customerDivisions} أقسام في المصنع. كانت قطع غيار روبوتات الطلاء تستغرق من شهرين إلى ستة أشهر لتصل إلينا. اليوم نطبعها خلال ساعات أو أيام.`,
      chapters: [
        { title: "مشكلة الإنتاج", body: "كان تآكل قطعة إيقاف بلاستيكية صغيرة يكفي لتعطيل روبوت الطلاء. وكان طول مدة الاستيراد يفرض على الورشة الاحتفاظ بمخزون دائم من قطع الغيار." },
        { title: "دوري والفريق", body: "اقترحت تصنيع قطع الغيار في المصنع، وعرضت مشروع المركز وشكّلت الفريق. جهزنا معًا مختبرًا داخل الورشة وبدأنا الإنتاج." },
        { title: "الحل التقني", body: "نطبع القطع وفق النماذج المقدمة ونصممها انطلاقًا من عينات أو رسومات أولية، ونختار المواد حسب الاستخدام. صمم مهندسو المركز أدوات التثبيت وطوّروا البرمجيات لاختبار الروبوت التعاوني على خط التجميع." },
      ],
      timeline: [
        { year: "2021", text: "اقترحت طباعة قطع غيار الروبوتات بتقنية الطباعة ثلاثية الأبعاد وصنعت العينات الأولى" },
        { year: "2022", text: "عرضت مشروع المركز وحصلت على المركز الأول في فئة «عمليات التصنيع الحديثة» في مرحلة المسابقة على مستوى قطاع الشركة" },
        { year: "2025", text: "بدأت تشغيل المركز مع الفريق" },
        { year: "2026", text: "تولّينا دمج الروبوتات بأنفسنا وصنعنا نموذجًا أوليًا لحامل مقاوم للمواد الكيميائية لشركة خارجية تصنّع الآلات الزراعية" },
      ],
      metrics: [{ value: `>${PROFILE_FACTS.annualSavingsMillionsRub} ملايين ₽`, label: "الأثر الاقتصادي السنوي" }, { value: `حتى ${PROFILE_FACTS.sparePartsCoveragePercent}%`, label: "تغطية أصناف القطع البلاستيكية المساعدة لروبوتات الطلاء" }, { value: `${PROFILE_FACTS.serialPositions}+`, label: "صنفًا يُنتج على نطاق واسع" }],
      sourceNote: `وفقًا لبيانات المركز حتى ديسمبر ${PROFILE_FACTS.referenceYear}، أتقن الفريق تصنيع ${designs("ar")} صنفًا وطبع أكثر من ${printed("ar")} قطعة.`,
      sourceLabel: "قصة المركز في مجلة «إدارة الإنتاج»",
    },
  }),
  en: withSource({
    nav: { label: "Portfolio sections", projects: "Projects", demo: "3D demo", about: "About", contact: "Contact" },
    contact: { telegram: "Message on Telegram", email: "Send an email", profilePdf: "Brief profile · PDF", pdfNote: "Russian edition to share with colleagues" },
    press: { eyebrow: "Independent coverage", title: "My work in the press", description: "Reporting on the Additive Technology Center, robotics and my career at GAZ.", all: "All publications", readArticle: "Read article" },
    projectLabels: { status: "Status", role: "My contribution", period: "Period", evidence: "Details" },
    projectEvidence: {
      dashboard: { status: "Developed", role: "Built the paint shop dashboard and a local voice assistant" },
      cobots: { status: "Pilot batch", role: "Designed the tooling and adjusted the cobot paths and sealant flow", period: "Reported on 30 July 2026", sourceLabel: "Project coverage" },
      cat: { status: "Center launched in 2025", role: "Project initiator and ATC lead", period: "2021–2026", sourceLabel: "How the ATC was created" },
      judging: { status: "Expert practice", role: "Technical assessment of engineering projects and mentoring" },
    },
    caseStudy: {
      detailsSummary: "Project details", imageAlt: "GAZ Additive Technology Center", photoCredit: "Photo: «Время машин» magazine",
      eyebrow: "Development of the center · 2021–2026", title: "GAZ Additive Technology Center",
      lead: `I founded the center and lead a team of ${PROFILE_FACTS.teamSize} specialists serving ${PROFILE_FACTS.customerDivisions} plant departments. We now print spare parts for paint robots in hours or days. Deliveries used to take two to six months.`,
      chapters: [
        { title: "The production problem", body: "A worn plastic stop could bring a paint robot to a halt. Long lead times for imported spares meant the shop had to keep replacements in stock." },
        { title: "My role and the team", body: "I proposed making spares on site, presented the case for the center and assembled the team. Together we fitted out a lab in the shop and started production." },
        { title: "The technical approach", body: "We print from supplied models and design parts from samples or sketches, selecting materials for each application. Our engineers built the tooling and wrote the software for cobot trials on the assembly line." },
      ],
      timeline: [
        { year: "2021", text: "Proposed 3D printing robot spares and made the first samples" },
        { year: "2022", text: "Presented the center project and took first place in the Modern Manufacturing Processes category at the divisional round" },
        { year: "2025", text: "Opened the center with my team" },
        { year: "2026", text: "Brought robot integration in-house and made a prototype chemical-resistant mount for an external farm equipment manufacturer" },
      ],
      metrics: [{ value: `>₽${PROFILE_FACTS.annualSavingsMillionsRub}M`, label: "annual economic impact" }, { value: `up to ${PROFILE_FACTS.sparePartsCoveragePercent}%`, label: "Coverage of plastic auxiliary part types for paint robots" }, { value: `${PROFILE_FACTS.serialPositions}+`, label: "part types in series production" }],
      sourceNote: `As of December ${PROFILE_FACTS.referenceYear}, the center reported ${designs("en")} distinct part types in its manufacturing range and over ${printed("en")} items printed.`,
      sourceLabel: "Read the ATC story in Upravlenie Proizvodstvom",
    },
  }),
};
