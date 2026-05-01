import { Router } from "express";
import { db } from "@workspace/db";
import { reviewsTable, contactLeadsTable, insertContactLeadSchema } from "@workspace/db";
import { SubmitContactBody } from "@workspace/api-zod";

const router = Router();

router.get("/trading/live-stats", (_req, res) => {
  const now = new Date();
  const winRate = 94.3 + Math.random() * 1.0;
  const profitToday = 284000 + Math.random() * 50000;
  const activeTrades = 1247 + Math.floor(Math.random() * 100);

  res.json({
    winRate: parseFloat(winRate.toFixed(1)),
    totalProfit: 847230000,
    activeTrades,
    profitToday: parseFloat(profitToday.toFixed(2)),
    profitThisMonth: 6840000 + Math.random() * 200000,
    successfulTrades: 2847391,
    averageROI: 31.7,
    lastUpdated: now.toISOString(),
  });
});

router.get("/trading/performance", (_req, res) => {
  const months = [
    { month: "Jan 24", profit: 128400, trades: 4210, winRate: 92.1 },
    { month: "Feb 24", profit: 187300, trades: 4890, winRate: 93.4 },
    { month: "Mar 24", profit: 224100, trades: 5340, winRate: 94.2 },
    { month: "Apr 24", profit: 198700, trades: 4970, winRate: 93.8 },
    { month: "Mai 24", profit: 267800, trades: 5610, winRate: 94.7 },
    { month: "Jun 24", profit: 312400, trades: 6020, winRate: 95.1 },
    { month: "Jul 24", profit: 289600, trades: 5780, winRate: 94.9 },
    { month: "Aug 24", profit: 334200, trades: 6240, winRate: 95.3 },
    { month: "Sep 24", profit: 378900, trades: 6590, winRate: 95.8 },
    { month: "Okt 24", profit: 421500, trades: 7010, winRate: 96.1 },
    { month: "Nov 24", profit: 467300, trades: 7280, winRate: 96.4 },
    { month: "Dez 24", profit: 512800, trades: 7640, winRate: 96.7 },
  ];

  res.json({
    data: months,
    totalReturn: 347.2,
  });
});

router.get("/trading/ai-signals", (_req, res) => {
  const assets = [
    "BTC/EUR", "ETH/EUR", "EUR/USD", "GBP/EUR", "DAX 40",
    "S&P 500", "Gold/EUR", "Apple Inc.", "NVIDIA", "Tesla Inc.",
    "Siemens AG", "Deutsche Bank", "EUR/JPY", "XRP/EUR",
  ];

  const signals = Array.from({ length: 12 }, (_, i) => {
    const asset = assets[i % assets.length];
    const actions = ["BUY", "SELL", "HOLD"] as const;
    const action = actions[Math.floor(Math.random() * 3)];
    const base = 100 + Math.random() * 900;
    const confidence = 78 + Math.random() * 20;
    const expectedReturn = 1.5 + Math.random() * 12;
    const timeframes = ["15min", "1h", "4h", "1d", "1w"];

    return {
      id: `sig-${i + 1}`,
      asset,
      action,
      confidence: parseFloat(confidence.toFixed(1)),
      targetPrice: parseFloat((base * (1 + expectedReturn / 100)).toFixed(2)),
      currentPrice: parseFloat(base.toFixed(2)),
      expectedReturn: parseFloat(expectedReturn.toFixed(2)),
      timeframe: timeframes[Math.floor(Math.random() * timeframes.length)],
      timestamp: new Date(Date.now() - i * 180000).toISOString(),
    };
  });

  res.json({ signals });
});

router.get("/trading/portfolio-growth", (_req, res) => {
  const days = 365;
  const initialInvestment = 10000;
  let aiValue = initialInvestment;
  let benchmarkValue = initialInvestment;

  const data = Array.from({ length: days }, (_, i) => {
    const aiDailyReturn = (0.0008 + Math.random() * 0.0012) * (Math.random() > 0.05 ? 1 : -0.3);
    const benchmarkDailyReturn = (0.0002 + Math.random() * 0.0006) * (Math.random() > 0.15 ? 1 : -0.5);

    aiValue *= (1 + aiDailyReturn);
    benchmarkValue *= (1 + benchmarkDailyReturn);

    return {
      day: i + 1,
      value: parseFloat(aiValue.toFixed(2)),
      benchmark: parseFloat(benchmarkValue.toFixed(2)),
    };
  });

  const currentValue = data[data.length - 1].value;
  const totalReturn = ((currentValue - initialInvestment) / initialInvestment) * 100;

  res.json({
    data,
    initialInvestment,
    currentValue: parseFloat(currentValue.toFixed(2)),
    totalReturn: parseFloat(totalReturn.toFixed(1)),
  });
});

router.get("/stats/platform", (_req, res) => {
  res.json({
    totalUsers: 84312,
    totalProfitGenerated: 847230000,
    averageWinRate: 94.7,
    countriesServed: 18,
    yearsActive: 6,
    totalTrades: 28473910,
    averageMonthlyReturn: 31.7,
    assetsTraded: 2847,
  });
});

router.get("/reviews", async (req, res) => {
  try {
    const reviews = await db.select().from(reviewsTable).orderBy(reviewsTable.createdAt);

    const mapped = reviews.map((r) => ({
      id: String(r.id),
      name: r.name,
      city: r.city,
      country: r.country,
      rating: r.rating,
      text: r.reviewText,
      profitMade: parseFloat(String(r.profitMade)),
      monthsUsing: r.monthsUsing,
      verified: r.verified,
      avatarInitials: r.avatarInitials,
      date: r.reviewDate,
    }));

    const total = mapped.length;
    const avgRating = total > 0 ? mapped.reduce((s, r) => s + r.rating, 0) / total : 4.9;

    res.json({
      reviews: mapped,
      averageRating: parseFloat(avgRating.toFixed(1)),
      totalReviews: total,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get reviews");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/contact", async (req, res) => {
  const parsed = SubmitContactBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid form data", details: parsed.error.message });
    return;
  }

  try {
    const [inserted] = await db
      .insert(contactLeadsTable)
      .values({
        firstName: parsed.data.firstName,
        lastName: parsed.data.lastName,
        email: parsed.data.email,
        phone: parsed.data.phone ?? null,
        country: parsed.data.country,
        investmentAmount: parsed.data.investmentAmount ?? null,
        message: parsed.data.message ?? null,
      })
      .returning();

    res.json({
      success: true,
      message: "Ihre Anfrage wurde erfolgreich übermittelt. Wir melden uns innerhalb von 24 Stunden bei Ihnen.",
      id: String(inserted.id),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to save contact lead");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
