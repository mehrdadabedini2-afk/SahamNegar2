const SahamOrderFlow = (() => {

  function analyze(data) {
    const required = [
      "individualBuyValue",
      "individualSellValue",
      "individualBuyCount",
      "individualSellCount",
      "totalVolume",
      "averageVolume20"
    ];

    if (!data || required.some(key =>
      !Number.isFinite(Number(data[key]))
    )) {
      return {
        available: false,
        message: "اطلاعات خام حقیقی و حقوقی کامل نیست."
      };
    }

    const buyValue = Number(data.individualBuyValue);
    const sellValue = Number(data.individualSellValue);
    const buyCount = Number(data.individualBuyCount);
    const sellCount = Number(data.individualSellCount);
    const volume = Number(data.totalVolume);
    const averageVolume = Number(data.averageVolume20);

    if (
      buyValue < 0 || sellValue < 0 ||
      buyCount <= 0 || sellCount <= 0 ||
      volume < 0 || averageVolume <= 0
    ) {
      return {
        available: false,
        message: "مقادیر دریافتی معتبر نیستند."
      };
    }

    const netMoney = buyValue - sellValue;
    const buyerAverage = buyValue / buyCount;
    const sellerAverage = sellValue / sellCount;

    const buyerPower = sellerAverage > 0
      ? buyerAverage / sellerAverage
      : null;

    const volumeRatio = volume / averageVolume;

    return {
      available: true,
      netMoney,
      buyerAverage,
      sellerAverage,
      buyerPower,
      volumeRatio,

      moneyFlow:
        netMoney > 0 ? "ورود پول حقیقی" :
        netMoney < 0 ? "خروج پول حقیقی" :
        "تعادل پول حقیقی",

      volumeStatus:
        volumeRatio >= 2 ? "حجم غیرعادی" :
        volumeRatio >= 1.5 ? "حجم بالاتر از میانگین" :
        "حجم عادی",

      buyerStatus:
        buyerPower === null ? "نامشخص" :
        buyerPower > 1.5 ? "قدرت خریدار بیشتر" :
        buyerPower < 0.67 ? "قدرت فروشنده بیشتر" :
        "تقریباً متعادل",

      warning: "این محاسبات به‌تنهایی سیگنال خرید یا فروش نیستند."
    };
  }

  return { analyze };

})();

if (typeof window !== "undefined") {
  window.SahamOrderFlow = SahamOrderFlow;
      }
