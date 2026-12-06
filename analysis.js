
const SahamNegar = (() => {
  const avg = a => a.reduce((s,v)=>s+v,0)/a.length;

  function ema(a,p){
    if(a.length<p)return [];
    const k=2/(p+1);
    let out=[avg(a.slice(0,p))];
    for(let i=p;i<a.length;i++)
      out.push(a[i]*k+out[out.length-1]*(1-k));
    return out;
  }

  function rsi(a,p=14){
    if(a.length<=p)return null;
    let g=0,l=0;
    for(let i=1;i<=p;i++){
      const d=a[i]-a[i-1];
      g+=Math.max(d,0);
      l+=Math.max(-d,0);
    }
    g/=p;l/=p;
    for(let i=p+1;i<a.length;i++){
      const d=a[i]-a[i-1];
      g=(g*(p-1)+Math.max(d,0))/p;
      l=(l*(p-1)+Math.max(-d,0))/p;
    }
    if(l===0)return 100;
    return 100-100/(1+g/l);
  }

  function macd(a){
    const f=ema(a,12),s=ema(a,26);
    if(!f.length||!s.length)return null;
    const line=f.slice(f.length-s.length).map((v,i)=>v-s[i]);
    const signal=ema(line,9);
    if(!signal.length)return null;
    return {
      line:line.at(-1),
      signal:signal.at(-1),
      histogram:line.at(-1)-signal.at(-1)
    };
  }

  function bollinger(a,p=20){
    if(a.length<p)return null;
    const x=a.slice(-p),m=avg(x);
    const sd=Math.sqrt(avg(x.map(v=>(v-m)**2)));
    return {upper:m+2*sd,middle:m,lower:m-2*sd};
  }

  function atr(c,p=14){
    if(c.length<=p)return null;
    const tr=[];
    for(let i=1;i<c.length;i++){
      tr.push(Math.max(
        c[i].high-c[i].low,
        Math.abs(c[i].high-c[i-1].close),
        Math.abs(c[i].low-c[i-1].close)
      ));
    }
    return avg(tr.slice(-p));
  }

  function stochastic(c,p=14){
    if(c.length<p)return null;
    const x=c.slice(-p);
    const high=Math.max(...x.map(v=>v.high));
    const low=Math.min(...x.map(v=>v.low));
    if(high===low)return 50;
    return ((c.at(-1).close-low)/(high-low))*100;
  }

  function analyze(candles){
    if(!Array.isArray(candles)||candles.length<50)
      return {error:"حداقل ۵۰ کندل معتبر لازم است."};

    const valid=candles.every(c=>
      Number.isFinite(Number(c.close)) &&
      Number.isFinite(Number(c.high)) &&
      Number.isFinite(Number(c.low)) &&
      Number.isFinite(Number(c.volume)) &&
      Number(c.close)>0 &&
      Number(c.high)>=Number(c.low) &&
      Number(c.volume)>=0
    );

    if(!valid)return {error:"اطلاعات کندل نامعتبر است."};

    const c=candles.map(x=>({
      close:Number(x.close),
      high:Number(x.high),
      low:Number(x.low),
      volume:Number(x.volume)
    }));

    const closes=c.map(x=>x.close);
    const volumes=c.map(x=>x.volume);
    const price=closes.at(-1);

    const e20=ema(closes,20).at(-1);
    const e50=ema(closes,50).at(-1);
    const rv=rsi(closes);
    const mc=macd(closes);
    const bb=bollinger(closes);
    const av=avg(volumes.slice(-20));
    const vr=av>0?volumes.at(-1)/av:null;
    const volatility=atr(c);
    const st=stochastic(c);

    let score=0;
    const signals=[];

    if(price>e20){score+=15;signals.push("قیمت بالاتر از EMA20");}
    else {score-=10;signals.push("قیمت پایین‌تر از EMA20");}

    if(e20>e50){score+=15;signals.push("روند میان‌مدت مثبت");}
    else score-=10;

    if(rv>=50&&rv<=68){score+=15;signals.push("RSI مثبت");}
    else if(rv>75){score-=15;signals.push("احتمال اشباع خرید");}
    else if(rv<30){score+=5;signals.push("احتمال اشباع فروش");}

    if(mc.histogram>0){score+=20;signals.push("MACD مثبت");}
    else score-=10;

    if(price>bb.middle)score+=10;
    else score-=5;

    if(vr!==null&&vr>=1.5){
      score+=10;
      signals.push("حجم بالاتر از میانگین");
    }

    if(st!==null&&st>50&&st<80)score+=5;

    score=Math.max(0,Math.min(100,score));

    const recentLow=Math.min(...c.slice(-20).map(x=>x.low));
    const stop=Math.min(recentLow,price*0.97);
    const risk=price-stop;

    return {
      price,
      ema20:e20,
      ema50:e50,
      rsi:Number(rv.toFixed(2)),
      macd:mc,
      bollinger:bb,
      atr:volatility,
      stochastic:st,
      volumeRatio:vr,
      score,
      signals,
      trend:price>e20&&e20>e50?"صعودی":
            price<e20&&e20<e50?"نزولی":"خنثی",
      stopLoss:stop,
      targets:[
        price+risk,
        price+2*risk,
        price+3*risk
      ],
      status:score>=75?"فرصت قابل بررسی":
             score>=55?"نیازمند تأیید":"ضعیف",
      dataType:"تحلیل بر اساس کندل ورودی"
    };
  }

  return {analyze,ema,rsi,macd,bollinger,atr,stochastic};
})();

if(typeof window!=="undefined"){
  window.SahamNegar=SahamNegar;
}
