import express from "express";
import cors from "cors";

const app = express();
app.use(cors());

const API_KEY = "SUA_API_ALPHA_VANTAGE";

const EMPRESAS = [
  { nome:"Petrobras", ticker:"PETR4.SA" },
  { nome:"Vale", ticker:"VALE3.SA" },
  { nome:"Itaú", ticker:"ITUB4.SA" }
];

app.get("/empresa/:ticker", async (req, res) => {
  try {
    const ticker = req.params.ticker;
    const url = `https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=${ticker}&apikey=${API_KEY}`;

    const r = await fetch(url);
    const data = await r.json();
    const series = data["Time Series (Daily)"];

    if (!series) {
      return res.json({ erro: "Limite da API ou ticker inválido" });
    }

    const datas = Object.keys(series);
    const atual = parseFloat(series[datas[0]]["4. close"]);
    const seisMesesIndex = Math.min(120, datas.length - 1);
    const seisMeses = parseFloat(series[datas[seisMesesIndex]]["4. close"]);

    const ganho = (((atual - seisMeses) / seisMeses) * 100).toFixed(2);

    res.json({
      ticker,
      valor: atual,
      ganho6m: ganho,
      status: ganho > 0 ? "Alta 📈" : "Baixa 📉"
    });

  } catch (e) {
    res.status(500).json({ erro: "Erro interno" });
  }
});

app.listen(3000, () => {
  console.log("🦔 Tatú API rodando na porta 3000");
});
