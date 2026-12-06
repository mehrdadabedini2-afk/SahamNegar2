
const SahamScanner = (() => {

  function scanMarket(marketData) {
    if (!Array.isArray(marketData)) {
      return { error: "ساختار اطلاعات بازار نامعتبر است.", results: [] };
    }

    const results = [];

    for (const stock of marketData) {
      if (!stock.symbol || !Array.isArray(stock.candles)) continue;

      const analysis = SahamNegar.analyze(stock.candles);

      if (analysis.error) continue;

      results.push({
        symbol: stock.symbol,
        name: stock.name || stock.symbol,
        price: analysis.price,
        score: analysis.score,
        trend: analysis.trend,
        rsi: analysis.rsi,
        stopLoss: analysis.stopLoss,
        targets: analysis.targets,
        status: analysis.status,
        signals: analysis.signals
      });
    }

    results.sort((a, b) => b.score - a.score);

    return {
      total: results.length,
      opportunities: results.filter(x => x.score >= 75),
      waiting: results.filter(x => x.score >= 55 && x.score < 75),
      weak: results.filter(x => x.score < 55),
      results
    };
  }

  return { scanMarket };
})();

if (typeof window !== "undefined") {
  window.SahamScanner = SahamScanner;
}
