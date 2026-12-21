import type { Locale } from "./locale";

type MesCopy = {
  demo: string;
  next: string;
  restart: string;
  labels: readonly [string, string, string, string, string];
  quantity: string;
  grams: string;
  captions: readonly [string, string, string, string, string];
};

export const MES_COPY: Record<Locale, MesCopy> = {
  ru: {
    demo: "Демонстрация · условные данные", next: "Далее", restart: "Сначала",
    labels: ["Заявка", "Материал", "Планирование", "Печать", "Отгрузка"],
    quantity: "12 втулок", grams: "г",
    captions: [
      "В заявке указываем деталь и размер партии.",
      "На одну втулку уходит 18 г пластика. Рассчитываем расход на всю партию.",
      "В расписании принтера P-02 выделяем четыре часа на заказ.",
      "Восемь втулок готовы. Ещё четыре в работе.",
      "Вся партия изготовлена и отгружена заказчику.",
    ],
  },
  en: {
    demo: "Demo · sample data", next: "Next", restart: "Restart",
    labels: ["Request", "Material", "Scheduling", "Printing", "Dispatch"],
    quantity: "12 bushings", grams: "g",
    captions: [
      "We specify the part and batch size in the request.",
      "Each bushing takes 18 g of plastic. We calculate the total for the batch.",
      "We reserve four hours on printer P-02 for the order.",
      "Eight bushings are ready. Four are still in production.",
      "The full batch has been printed and dispatched to the customer.",
    ],
  },
  zh: {
    demo: "流程演示 · 示例数据", next: "下一步", restart: "重新开始",
    labels: ["申请", "用料", "排产", "打印", "发货"],
    quantity: "12 个轴套", grams: "克",
    captions: [
      "在申请单中注明零件名称和批量。",
      "每个轴套需要 18 克塑料，据此计算整批用料。",
      "为这笔订单预留 P-02 打印机的四小时机时。",
      "已完成八个轴套，另四个正在生产中。",
      "整批轴套已打印完成并发往客户。",
    ],
  },
  ko: {
    demo: "시연 · 예시 데이터", next: "다음", restart: "처음부터",
    labels: ["신청", "소재", "일정 계획", "출력", "출하"],
    quantity: "부싱 12개", grams: "g",
    captions: [
      "신청서에 부품명과 주문 수량을 입력합니다.",
      "부싱 한 개에 플라스틱 18g이 필요합니다. 전체 소요량을 계산합니다.",
      "P-02 프린터에서 주문 작업에 네 시간을 배정합니다.",
      "부싱 여덟 개가 완성됐고 네 개는 생산 중입니다.",
      "주문 수량 전부를 출력해 고객에게 출하했습니다.",
    ],
  },
  de: {
    demo: "Demo · Beispieldaten", next: "Weiter", restart: "Neustart",
    labels: ["Auftrag", "Material", "Planung", "Druck", "Versand"],
    quantity: "12 Buchsen", grams: "g",
    captions: [
      "Wir erfassen das Bauteil und die Losgröße im Auftrag.",
      "Eine Buchse benötigt 18 g Kunststoff. Wir berechnen den Gesamtbedarf.",
      "Für diesen Auftrag reservieren wir vier Stunden auf Drucker P-02.",
      "Acht Buchsen sind fertig, vier weitere in Arbeit.",
      "Alle Buchsen sind gedruckt und an den Kunden versandt.",
    ],
  },
  fr: {
    demo: "Démonstration · données fictives", next: "Suivant", restart: "Revoir",
    labels: ["Demande", "Matière", "Planning", "Impression", "Expédition"],
    quantity: "12 bagues", grams: "g",
    captions: [
      "Nous précisons la pièce et la quantité dans la demande.",
      "Chaque bague nécessite 18 g de plastique. Nous calculons le total pour le lot.",
      "Nous réservons quatre heures sur l’imprimante P-02.",
      "Huit bagues sont prêtes. Quatre sont en cours de fabrication.",
      "Le lot complet a été imprimé et expédié au client.",
    ],
  },
  hi: {
    demo: "डेमो · काल्पनिक डेटा", next: "आगे", restart: "फिर से",
    labels: ["अनुरोध", "सामग्री", "योजना", "प्रिंटिंग", "प्रेषण"],
    quantity: "12 बुशिंग", grams: "ग्राम",
    captions: [
      "अनुरोध में पुर्ज़े का नाम और संख्या दर्ज करते हैं।",
      "एक बुशिंग में 18 ग्राम प्लास्टिक लगता है। पूरे बैच की ज़रूरत की गणना करते हैं।",
      "इस ऑर्डर के लिए प्रिंटर P-02 पर चार घंटे तय करते हैं।",
      "आठ बुशिंग तैयार हैं और चार बन रही हैं।",
      "पूरा बैच प्रिंट करके ग्राहक को भेज दिया गया है।",
    ],
  },
  ja: {
    demo: "デモ · サンプルデータ", next: "次へ", restart: "最初から",
    labels: ["依頼", "材料", "生産計画", "造形", "出荷"],
    quantity: "ブッシュ 12 個", grams: "g",
    captions: [
      "依頼書に部品名と数量を入力します。",
      "ブッシュ 1 個に必要な樹脂は 18 g。ロット全体の使用量を計算します。",
      "この注文のためにプリンター P-02 を 4 時間確保します。",
      "8 個が完成し、残り 4 個を製造中です。",
      "すべての造形を終え、顧客に出荷しました。",
    ],
  },
  es: {
    demo: "Demostración · datos ficticios", next: "Siguiente", restart: "Reiniciar",
    labels: ["Solicitud", "Material", "Planificación", "Impresión", "Envío"],
    quantity: "12 casquillos", grams: "g",
    captions: [
      "Indicamos la pieza y el tamaño del lote en la solicitud.",
      "Cada casquillo requiere 18 g de plástico. Calculamos el consumo total del lote.",
      "Reservamos cuatro horas en la impresora P-02 para este pedido.",
      "Hay ocho casquillos terminados y cuatro en fabricación.",
      "El lote completo se ha impreso y enviado al cliente.",
    ],
  },
  pt: {
    demo: "Demonstração · dados fictícios", next: "Próximo", restart: "Reiniciar",
    labels: ["Pedido", "Material", "Planejamento", "Impressão", "Expedição"],
    quantity: "12 buchas", grams: "g",
    captions: [
      "Informamos a peça e o tamanho do lote no pedido.",
      "Cada bucha usa 18 g de plástico. Calculamos o consumo total do lote.",
      "Reservamos quatro horas na impressora P-02 para o pedido.",
      "Oito buchas estão prontas e quatro estão em produção.",
      "O lote completo foi impresso e enviado ao cliente.",
    ],
  },
  it: {
    demo: "Dimostrazione · dati di esempio", next: "Avanti", restart: "Ricomincia",
    labels: ["Richiesta", "Materiale", "Pianificazione", "Stampa", "Spedizione"],
    quantity: "12 boccole", grams: "g",
    captions: [
      "Indichiamo il componente e le dimensioni del lotto nella richiesta.",
      "Ogni boccola richiede 18 g di plastica. Calcoliamo il fabbisogno totale.",
      "Riserviamo quattro ore sulla stampante P-02 per questo ordine.",
      "Otto boccole sono pronte, altre quattro sono in lavorazione.",
      "L’intero lotto è stato stampato e spedito al cliente.",
    ],
  },
  tr: {
    demo: "Demo · örnek veriler", next: "İleri", restart: "Başa dön",
    labels: ["Talep", "Malzeme", "Planlama", "Baskı", "Sevkiyat"],
    quantity: "12 burç", grams: "g",
    captions: [
      "Talepte parçayı ve parti büyüklüğünü belirtiyoruz.",
      "Her burç için 18 g plastik gerekiyor. Toplam malzeme ihtiyacını hesaplıyoruz.",
      "Bu sipariş için P-02 yazıcısında dört saat ayırıyoruz.",
      "Sekiz burç hazır, dördünün üretimi sürüyor.",
      "Tüm parti basıldı ve müşteriye gönderildi.",
    ],
  },
  ar: {
    demo: "عرض توضيحي · بيانات افتراضية", next: "التالي", restart: "من البداية",
    labels: ["الطلب", "المواد", "الجدولة", "الطباعة", "الشحن"],
    quantity: "12 جلبة", grams: "غ",
    captions: [
      "نحدد في الطلب نوع القطعة وحجم الدفعة.",
      "تحتاج كل جلبة إلى 18 غ من البلاستيك. نحسب الكمية المطلوبة للدفعة كاملة.",
      "نخصص أربع ساعات لهذا الطلب على الطابعة P-02.",
      "ثماني جلب جاهزة وأربع قيد التصنيع.",
      "اكتملت طباعة الدفعة وشُحنت بالكامل إلى العميل.",
    ],
  },
};
