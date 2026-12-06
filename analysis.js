
const SahamNegar = (() => {
  const average = a => a.reduce((s, v) => s + v, 0) / a.length;

  function ema(values, period) {
    if (values.length < period) return [];
    const k = 2 / (period + 1);
    let result = [average(values.slice(0, period))];
    for (let i = period; i < values.length; i++) {
      result.push(values[i] * k + result.at(-1) * (1 - k));
    }
    return result;
  }

  function rsi(values, period = 14) {
    if (values.length <= period) return null;
    let gain = 0, loss = 0;
    for (let i = 1; i <= period; i++) {
      const change = values[i] - values[i - 1];
      gain += Math.max(change, 0);
      loss += Math.max(-change, 0);
    }
    let avgGain = gain / period;
    let avgLoss = loss / period;

    for (let i = period + 1; i < values.length; i++) {
      const change = values[i] - values[i - 1];
      avgGain = (avgGain * (period - 1) + Math.max(change, 0)) / period;
      avgLoss = (avgLoss * (period - 1) + Math.max(-change, 0)) / period;
    }

    if (avgLoss === 0) return 100;
    return 100 - 100 / (1 + avgGain / avgLoss);
  }

  function macd(values) {
    const fast = ema(values, 12);
    const slow = ema(values, 26);
    if (!fast.length || !slow.length) return null;

    const line = fast.slice(fast.length - slow.length)
      .map((v, i) => v - slow[i]);

    const signal = ema(line, 9);
    return {
      line: line.at(-1),
      signal: signal.at(-1),
      histogram: line.at(-1) - signal.at(-1)
    };
  }

  function bollinger(values, period = 20) {
    if (values.length < period) return null;
    const sample = values.slice(-period);
    const mid = average(sample);
    const variance = average(sample.map(v => (v - mid) ** 2));
    const sd = Math.sqrt(variance);
    return {
      upper: mid + 2 * sd,
      middle: mid,
      lower: mid - 2 * sd
    };
  }

  function analyze(candles) {
    if (!Array.isArray(candles) || candles.length < 35) {
      return { error: "حداقل ۳۵ کندل معتبر لازم است." };
    }

    const closes = candles.map(c => Number(c.close));
    const highs = candles.map(c => Number(c.high));
    const lows = candles.map(c => Number(c.low));
    const volumes = candles.map(c => Number(c.volume));

    if ([...closes, ...highs, ...lows, ...volumes].some(v => !Number.isFinite(v) || v < 0)) {
      return { error: "اطلاعات کندل نامعتبر است." };
    }

    const price = closes.at(-1);
    if (price <= 0) return { error: "قیمت پایانی نامعتبر است." };

    const ema20 = ema(closes, 20).at(-1);
    const ema50 = ema(closes, 50).at(-1);
    const rsiValue = rsi(closes);
    const macdValue = macd(closes);
    const bands = bollinger(closes);
    const avgVolume = average(volumes.slice(-20));
    const volumeRatio = avgVolume > 0 ? volumes.at(-1) / avgVolume : null;

    let score = 0;
    const signals = [];

    if (price > ema20) {
      score += 15;
      signals.push("قیمت بالاتر از EMA20");
    } else {
      score -= 10;
      signals.push("قیمت پایین‌تر از EMA20");
    }

    if (price > ema50) score += 15;
    else score -= 10;

    if (rsiValue >= 50 && rsiValue <= 68) {
      score += 20;
      signals.push("RSI در محدوده مثبت");
    } else if (rsiValue > 75) {
      score -= 15;
      signals.push("احتمال اشباع خرید");
    } else if (rsiValue < 30) {
      score += 5;
      signals.push("احتمال اشباع فروش");
    }

    if (macdValue.histogram > 0) {
      score += 20;
      signals.push("هیستوگرام MACD مثبت");
    } else {
      score -= 10;
      signals.push("هیستوگرام MACD منفی");
    }

    if (price > bands.middle) score += 10;
    else score -= 5;

    if (volumeRatio !== null && volumeRatio >= 1.5) {
      score += 10;
      signals.push("حجم بالاتر از میانگین");
    }

    score = Math.max(0, Math.min(100, score));

    const recentLow = Math.min(...lows.slice(-20));
    const stop = recentLow < price ? recentLow : price * 0.97;
    const risk = price - stop;

    return {
      price,
      rsi: Number(rsiValue.toFixed(2)),
      macd: macdValue,
      ema20,
      ema50,
      bollinger: bands,
      volumeRatio,
      score,
      signals,
      trend: price > ema20 && ema20 > ema50 ? "صعودی" :
             price < ema20 && ema20 < ema50 ? "نزولی" : "خنثی",
      stopLoss: stop,
      targets: [
        price + risk,
        price + risk * 2,
        price + risk * 3
      ],
      status: score >= 75 ? "بررسی برای خرید" :
              score >= 55 ? "در انتظار تأیید" : "ضعیف"
    };
  }

  return { analyze, ema, rsi, macd, bollinger };
})();

if (typeof module !== "undefined") module.exports = SahamNegar;
