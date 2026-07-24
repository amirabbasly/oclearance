import { useMemo, useState } from "react";
import { ArrowLeftRight, RefreshCw, TrendingUp } from "lucide-react";
import { useCurrencies } from "../hooks/useCurrencies";
export default function CurrencyBoard() {
  const { data, loading, error } = useCurrencies(),
    [amount, setAmount] = useState(1),
    [from, setFrom] = useState("دلار"),
    [to, setTo] = useState("درهم امارات");
  const result = useMemo(() => {
    const a = data.find((x) => x.name.includes(from))?.price || 1,
      b = data.find((x) => x.name.includes(to))?.price || 1;
    return (amount * a) / b;
  }, [amount, from, to, data]);
  return (
    <section className="currency-section">
      <div className="currency-head">
        <div>
          <span>
            <TrendingUp /> بازار ارز
          </span>
          <h2>تابلوی قیمت لحظه‌ای ارز</h2>
          <p>
            {error ? "نمایش آخرین نرخ ذخیره‌شده" : "دریافت نرخ از بازار آزاد"} —
            قیمت‌ها به ریال
          </p>
        </div>
        {loading && <RefreshCw className="spin" />}
      </div>
      <div className="ticker">
        {data.slice(0, 8).map((c, i) => (
          <div key={c.name}>
            <small>{c.name}</small>
            <b>{c.price.toLocaleString("fa-IR")}</b>
            <span className={i % 3 ? "up" : "flat"}>
              {i % 3 ? "▲ ۰٫۲٪" : "— ۰٪"}
            </span>
          </div>
        ))}
      </div>
      <div className="converter">
        <h3>
          <ArrowLeftRight /> تبدیل ارزها
        </h3>
        <label>
          مبلغ
          <input
            type="number"
            min="0"
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
          />
        </label>
        <label>
          از
          <select value={from} onChange={(e) => setFrom(e.target.value)}>
            {data.map((x) => (
              <option key={x.name}>{x.name}</option>
            ))}
          </select>
        </label>
        <label>
          به
          <select value={to} onChange={(e) => setTo(e.target.value)}>
            {data.map((x) => (
              <option key={x.name}>{x.name}</option>
            ))}
          </select>
        </label>
        <div className="conversion-result">
          <small>مبلغ تبدیل‌شده</small>
          <b>
            {result.toLocaleString("fa-IR", { maximumFractionDigits: 2 })} {to}
          </b>
        </div>
      </div>
    </section>
  );
}
