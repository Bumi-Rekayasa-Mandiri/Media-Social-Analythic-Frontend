import React, { useEffect, useState, useMemo } from "react";
import {
  RiTimeLine,
  RiRefreshLine,
  RiFocus3Line,
  RiPriceTag3Line,
  RiCalendarEventLine,
  RiTableLine,
  RiLineChartLine,
  RiBookmarkLine,
  RiFilmLine,
} from "react-icons/ri";
import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ReferenceLine,
  BarChart,
  Bar,
  AreaChart,
  Area,
  Line,
} from "recharts";
import { PageHeaderOrganism } from "../../components/common/PageHeaderOrganism";
import { ChartCardSkeleton, TableRowsSkeleton } from "../../components/common/Skeleton";
import { useAuth, API_URL } from "../../providers/auth";

interface FormatItem {
  format: string;
  count: number;
  percentage: number;
  avgLikes: number;
  avgComments: number;
  totalLikes?: number;
  totalComments?: number;
}

interface QuadrantItem {
  id: string;
  shortcode: string;
  title: string;
  type: string;
  reach: number;
  saved: number;
  saveRate: number;
  engagementRate: number;
  interactions: number;
  likes: number;
  comments: number;
  shares?: number;
  quadrant: string;
}

interface TopicItem {
  topic: string;
  posts: number;
  saved: number;
  interactions: number;
  avgInteractions: number;
}

interface HeatmapCell {
  day: string;
  slot: string;
  posts: number;
  avgInteractions: number;
  totalInteractions: number;
  intensity: number;
}

interface TimelineItem {
  period: string;
  posts: number;
  interactions: number;
  reach: number;
  likes?: number;
  comments?: number;
  saved?: number;
  shares?: number;
}

interface AnalyticsSummary {
  account: string;
  totalPosts: number;
  totalEngagement?: number;
  totalLikes?: number;
  totalComments?: number;
  totalSaved?: number;
  totalShares?: number;
  totalViews?: number;
  totalReach?: number;
  averageLikes: number;
  averageComments: number;
  distribution: {
    carousel: number;
    reels: number;
    singleImage: number;
  };
  formatBreakdown: FormatItem[];
  weeklyTrend: { day: string; posts: number; avgLikes: number; avgComments: number }[];
  timelineTrend?: TimelineItem[];
  quadrantData?: QuadrantItem[];
  topicPerformance?: TopicItem[];
  heatmapMatrix?: HeatmapCell[];
}

interface MetricConfig {
  key: "reach" | "interactions" | "likes" | "comments" | "saved" | "shares" | "posts";
  label: string;
  color: string;
  yAxisId: "left" | "right";
  type: "area" | "line";
}

const METRIC_OPTIONS: MetricConfig[] = [
  { key: "reach", label: "Jangkauan (Reach)", color: "#8B6914", yAxisId: "left", type: "area" },
  { key: "interactions", label: "Total Interaksi", color: "#2563EB", yAxisId: "right", type: "line" },
  { key: "likes", label: "Suka (Likes)", color: "#E11D48", yAxisId: "right", type: "line" },
  { key: "comments", label: "Komentar", color: "#D97706", yAxisId: "right", type: "line" },
  { key: "saved", label: "Disimpan (B2B)", color: "#059669", yAxisId: "right", type: "line" },
  { key: "shares", label: "Dibagikan (Shares)", color: "#0891B2", yAxisId: "right", type: "line" },
  { key: "posts", label: "Volume Konten", color: "#7C3AED", yAxisId: "right", type: "line" },
];

export const AnalyticsPage: React.FC = () => {
  const { authFetch } = useAuth();
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>(["reach", "interactions"]);
  const [granularity, setGranularity] = useState<"monthly" | "weekly" | "daily" | "custom">("monthly");
  const [customStartDate, setCustomStartDate] = useState<string>("2026-10-01");
  const [customEndDate, setCustomEndDate] = useState<string>("2026-11-19");

  const { timeStr, dateStr } = useMemo(() => {
    const now = new Date();
    return {
      timeStr: now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
      dateStr: now.toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
    };
  }, []);

  const fetchAnalytics = async (
    g: "monthly" | "weekly" | "daily" | "custom" = granularity,
    start: string = customStartDate,
    end: string = customEndDate
  ) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (g === "custom") {
        params.append("granularity", "daily");
        if (start) params.append("startDate", start);
        if (end) params.append("endDate", end);
      } else {
        params.append("granularity", g);
      }
      const qs = params.toString() ? `?${params.toString()}` : "";
      const res = await authFetch(`${API_URL}/analytics/summary${qs}`);
      const json = await res.json();
      if (json.data) setSummary(json.data);
    } catch {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const handleGranularityChange = (newG: "monthly" | "weekly" | "daily" | "custom") => {
    setGranularity(newG);
    if (newG === "custom") {
      fetchAnalytics("custom", customStartDate, customEndDate);
    } else {
      fetchAnalytics(newG);
    }
  };

  const handleApplyCustomDate = () => {
    if (customStartDate && customEndDate) {
      fetchAnalytics("custom", customStartDate, customEndDate);
    }
  };

  const toggleMetric = (key: string) => {
    setSelectedMetrics((prev) => {
      if (prev.includes(key)) {
        if (prev.length === 1) return prev;
        return prev.filter((k) => k !== key);
      }
      return [...prev, key];
    });
  };

  const formatStats = useMemo(() => {
    if (summary?.formatBreakdown && summary.formatBreakdown.length > 0) {
      return summary.formatBreakdown.map((item) => ({
        ...item,
        totalLikes: item.totalLikes ?? item.count * item.avgLikes,
        totalComments: item.totalComments ?? item.count * item.avgComments,
      }));
    }
    return [];
  }, [summary]);

  const formatComparison = useMemo(() => {
    return formatStats.map((item) => {
      const totalEng = (item.totalLikes || 0) + (item.totalComments || 0);
      return {
        format: item.format,
        count: item.count,
        share: `${item.percentage}%`,
        avgLikes: item.avgLikes,
        avgComments: item.avgComments,
        totalEngagement: `${totalEng.toLocaleString("id-ID")} Interaksi`,
        note:
          item.format === "Video Reels"
            ? `Format dengan jangkauan tertinggi per post (rata-rata ${item.avgLikes} suka). Sangat cocok untuk dokumentasi inspeksi fisik lapangan dan proses pengerjaan konstruksi riil.`
            : item.format === "Carousel Slide"
            ? "Format dengan rasio simpan paling stabil. Efektif untuk edukasi teknis bertahap, panduan standar ISO, dan checklist pemeliharaan pabrik."
            : `Volume publikasi sebesar ${item.percentage}%. Disarankan dikurangi dan dialihkan ke Carousel atau Reels dokumentasi riil agar interaksi lebih optimal.`,
      };
    });
  }, [formatStats]);

  const { carouselScatter, reelsScatter, imageScatter } = useMemo(() => {
    const list = summary?.quadrantData || [];
    const carousel: QuadrantItem[] = [];
    const reels: QuadrantItem[] = [];
    const image: QuadrantItem[] = [];

    list.forEach((item) => {
      const t = (item.type || "").toLowerCase();
      if (t.includes("carousel")) carousel.push(item);
      else if (t.includes("reel") || t.includes("video")) reels.push(item);
      else image.push(item);
    });

    return { carouselScatter: carousel, reelsScatter: reels, imageScatter: image };
  }, [summary]);

  const quadrantCounts = useMemo(() => {
    const list = summary?.quadrantData || [];
    let star = 0;
    let niche = 0;
    let broad = 0;
    let evalCount = 0;

    list.forEach((item) => {
      if (item.quadrant === "Konten Bintang") star++;
      else if (item.quadrant === "Niche B2B Tertarget") niche++;
      else if (item.quadrant === "Jangkauan Luas") broad++;
      else evalCount++;
    });

    return { star, niche, broad, evalCount, total: list.length };
  }, [summary]);

  const heatmapGrouped = useMemo(() => {
    const matrix = summary?.heatmapMatrix || [];
    const days = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
    const slots = ["08:00 - 11:00", "11:00 - 14:00", "14:00 - 17:00", "17:00 - 21:00"];

    return days.map((day) => {
      const dayCells = matrix.filter((m) => m.day === day);
      return {
        day,
        slots: slots.map((slot) => {
          const match = dayCells.find((c) => c.slot === slot);
          return (
            match || {
              day,
              slot,
              posts: 0,
              avgInteractions: 0,
              totalInteractions: 0,
              intensity: 0,
            }
          );
        }),
      };
    });
  }, [summary]);

  const strategicMetrics = useMemo(() => {
    const trend = summary?.timelineTrend || [];
    const last = trend[trend.length - 1];
    const prev = trend.length > 1 ? trend[trend.length - 2] : null;

    let growthLabel = "0.0%";
    let growthDesc = "Stabil";
    if (prev && prev.reach > 0 && last) {
      const diff = last.reach - prev.reach;
      const rate = ((diff / prev.reach) * 100).toFixed(1);
      growthLabel = Number(rate) >= 0 ? `+${rate}%` : `${rate}%`;
      growthDesc = `Dari ${prev.reach.toLocaleString("id-ID")} ke ${last.reach.toLocaleString("id-ID")} reach`;
    }

    const totalReach = summary?.totalReach || 1;
    const totalSaved = summary?.totalSaved || 0;
    const saveRatePct = ((totalSaved / totalReach) * 100).toFixed(2);

    const totalPosts = summary?.totalPosts || 1;
    const totalEng = summary?.totalEngagement || 0;
    const engDensity = (totalEng / totalPosts).toFixed(1);

    const reelsItem = summary?.formatBreakdown?.find((f) => f.format.includes("Reel"));
    const reelsAvg = reelsItem ? reelsItem.avgLikes : 0;
    const overallAvg = summary?.averageLikes || 1;
    const multiplier = (reelsAvg / overallAvg).toFixed(1);

    return {
      growthLabel,
      growthDesc,
      saveRatePct,
      totalSaved,
      totalReach,
      engDensity,
      multiplier,
      reelsAvg,
    };
  }, [summary]);

  const dynamicTimelineConclusion = useMemo(() => {
    const trend = summary?.timelineTrend || [];
    if (trend.length === 0) {
      return "Data tren belum cukup tersedia untuk dianalisis.";
    }

    const peakReachItem = [...trend].sort((a, b) => (b.reach || 0) - (a.reach || 0))[0];
    const lastItem = trend[trend.length - 1];
    const prevItem = trend.length > 1 ? trend[trend.length - 2] : null;

    let growthText = "";
    if (prevItem && prevItem.reach > 0) {
      const growthRate = (((lastItem.reach - prevItem.reach) / prevItem.reach) * 100).toFixed(1);
      const isPositive = Number(growthRate) >= 0;
      growthText = isPositive ? `tumbuh +${growthRate}%` : `mengalami penyesuaian ${growthRate}%`;
    }

    const topFormat =
      summary?.formatBreakdown?.reduce(
        (top, curr) => (curr.avgLikes > top.avgLikes ? curr : top),
        summary.formatBreakdown[0]
      )?.format || "Video Reels";

    return `Puncak jangkauan tertinggi tercatat pada periode ${peakReachItem.period} (${(peakReachItem.reach || 0).toLocaleString("id-ID")} reach dari ${peakReachItem.posts} postingan). Pada periode terkini (${lastItem.period}), jangkauan ${growthText ? `${growthText} dibanding bulan sebelumnya` : `mencapai ${(lastItem.reach || 0).toLocaleString("id-ID")} reach`} dengan akumulasi ${(lastItem.interactions || 0).toLocaleString("id-ID")} interaksi, ditopang efisiensi tinggi dari format ${topFormat}.`;
  }, [summary]);

  const dynamicQuadrantConclusion = useMemo(() => {
    const star = quadrantCounts.star;
    const niche = quadrantCounts.niche;
    const totalHighIntent = star + niche;
    const total = quadrantCounts.total || 1;
    const pct = Math.round((totalHighIntent / total) * 100);
    return `Terdapat ${totalHighIntent} dari ${total} postingan (${pct}%) yang masuk kuadran efisiensi B2B tinggi (Save Rate >= 2.0%). Konten dalam kategori ini menjadi aset referensi teknis yang paling banyak diarsipkan oleh calon mitra dan manajer pabrik.`;
  }, [quadrantCounts]);

  const dynamicTopicConclusion = useMemo(() => {
    const list = summary?.topicPerformance || [];
    if (list.length === 0) return "Belum ada data topik hashtag.";
    const topTopic = list[0];
    return `Layanan dengan minat B2B tertinggi adalah #${topTopic.topic} dengan ${topTopic.saved} kali disimpan dan rata-rata ${topTopic.avgInteractions} interaksi per post. Portofolio ini menjadi prioritas utama kalender rilis mendatang.`;
  }, [summary]);

  const dynamicHeatmapConclusion = useMemo(() => {
    const matrix = summary?.heatmapMatrix || [];
    if (matrix.length === 0) return "Belum ada data jadwal interaksi.";
    const peak = [...matrix].sort((a, b) => b.totalInteractions - a.totalInteractions)[0];
    return `Interaksi paling padat terkonsentrasi pada hari ${peak.day} di slot jam ${peak.slot} (total ${peak.totalInteractions} interaksi dari ${peak.posts} post). Rilis materi 30 menit sebelum slot waktu ini untuk hasil optimal.`;
  }, [summary]);

  return (
    <div className="space-y-5">
      <PageHeaderOrganism
        prefix="Grafik"
        title="Tren &amp; Analitika Konten Instagram BRM"
        subtitle={`${timeStr} • ${dateStr} • Diagnostik Strategis Efisiensi Konten, Minat Pasar B2B dan Waktu Rilis Optimal`}
        subtitleIcon={<RiTimeLine size={14} />}
        showBack={false}
        actions={
          <button
            onClick={() => fetchAnalytics()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 text-gray-700 hover:border-[#8B6914] hover:text-[#8B6914] rounded text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          >
            <RiRefreshLine size={14} className={loading ? "animate-spin" : ""} />
            <span>Segarkan Data</span>
          </button>
        }
      />

      {loading ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white p-4 rounded border border-gray-200 h-24 animate-pulse" />
            ))}
          </div>
          <ChartCardSkeleton />
          <ChartCardSkeleton />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <ChartCardSkeleton />
            <ChartCardSkeleton />
          </div>
          <div className="bg-white shadow-xs rounded border border-gray-200 p-4">
            <TableRowsSkeleton rows={3} cols={7} />
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-white p-4 rounded border border-gray-200 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                  Pertumbuhan Jangkauan (MoM)
                </p>
                <p className="text-xl font-bold text-gray-900 mt-0.5">
                  {strategicMetrics.growthLabel}
                </p>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  {strategicMetrics.growthDesc}
                </p>
              </div>
              <div className="w-10 h-10 rounded bg-gray-100 text-gray-700 flex items-center justify-center shrink-0 border border-gray-200">
                <RiLineChartLine size={20} />
              </div>
            </div>

            <div className="bg-white p-4 rounded border border-gray-200 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                  Indeks Minat B2B (Save Rate)
                </p>
                <p className="text-xl font-bold text-gray-900 mt-0.5">
                  {strategicMetrics.saveRatePct}%
                </p>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  {strategicMetrics.totalSaved.toLocaleString("id-ID")} disimpan dari {strategicMetrics.totalReach.toLocaleString("id-ID")} reach
                </p>
              </div>
              <div className="w-10 h-10 rounded bg-gray-100 text-gray-700 flex items-center justify-center shrink-0 border border-gray-200">
                <RiBookmarkLine size={20} />
              </div>
            </div>

            <div className="bg-white p-4 rounded border border-gray-200 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                  Kepadatan Interaksi / Post
                </p>
                <p className="text-xl font-bold text-gray-900 mt-0.5">
                  {strategicMetrics.engDensity}
                </p>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  Rata-rata interaksi per konten terbit
                </p>
              </div>
              <div className="w-10 h-10 rounded bg-gray-100 text-gray-700 flex items-center justify-center shrink-0 border border-gray-200">
                <RiFocus3Line size={20} />
              </div>
            </div>

            <div className="bg-white p-4 rounded border border-gray-200 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                  Format Jawara Ungkitan
                </p>
                <p className="text-xl font-bold text-gray-900 mt-0.5">
                  Video Reels
                </p>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  {strategicMetrics.reelsAvg} likes/post ({strategicMetrics.multiplier}x rata-rata)
                </p>
              </div>
              <div className="w-10 h-10 rounded bg-gray-100 text-gray-700 flex items-center justify-center shrink-0 border border-gray-200">
                <RiFilmLine size={20} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded p-5 border border-gray-200 shadow-xs space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between pb-3 border-b border-gray-100 gap-3">
              <div className="space-y-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded bg-gray-100 text-gray-700 flex items-center justify-center shrink-0 border border-gray-200">
                    <RiLineChartLine size={18} />
                  </div>
                  <h2 className="text-sm font-bold text-gray-900">
                    1. Tren Pertumbuhan &amp; Dinamika Waktu
                  </h2>
                </div>

                <div className="flex items-center flex-wrap gap-1.5">
                  {METRIC_OPTIONS.map((m) => {
                    const active = selectedMetrics.includes(m.key);
                    return (
                      <button
                        type="button"
                        key={m.key}
                        onClick={() => toggleMetric(m.key)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border text-xs font-medium cursor-pointer transition-colors select-none ${
                          active
                            ? "bg-gray-50 border-gray-300 text-gray-900 font-semibold"
                            : "bg-white border-gray-200 text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 text-white transition-colors"
                          style={{
                            backgroundColor: active ? m.color : "#FFFFFF",
                            borderColor: m.color,
                          }}
                        >
                          {active && (
                            <svg className="w-2.5 h-2.5 fill-current" viewBox="0 0 20 20">
                              <path d="M0 11l2-2 5 5L18 3l2 2L7 18z" />
                            </svg>
                          )}
                        </span>
                        <span>{m.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col items-start lg:items-end gap-2 shrink-0">
                <div className="inline-flex rounded border border-gray-200 bg-gray-50 p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => handleGranularityChange("monthly")}
                    className={`px-2.5 py-1 rounded transition-colors font-medium ${
                      granularity === "monthly"
                        ? "bg-white text-gray-900 shadow-xs font-semibold"
                        : "text-gray-500 hover:text-gray-900"
                    }`}
                  >
                    Per Bulan
                  </button>
                  <button
                    type="button"
                    onClick={() => handleGranularityChange("weekly")}
                    className={`px-2.5 py-1 rounded transition-colors font-medium ${
                      granularity === "weekly"
                        ? "bg-white text-gray-900 shadow-xs font-semibold"
                        : "text-gray-500 hover:text-gray-900"
                    }`}
                  >
                    Per Minggu
                  </button>
                  <button
                    type="button"
                    onClick={() => handleGranularityChange("daily")}
                    className={`px-2.5 py-1 rounded transition-colors font-medium ${
                      granularity === "daily"
                        ? "bg-white text-gray-900 shadow-xs font-semibold"
                        : "text-gray-500 hover:text-gray-900"
                    }`}
                  >
                    Per Hari
                  </button>
                  <button
                    type="button"
                    onClick={() => handleGranularityChange("custom")}
                    className={`px-2.5 py-1 rounded transition-colors font-medium ${
                      granularity === "custom"
                        ? "bg-white text-gray-900 shadow-xs font-semibold"
                        : "text-gray-500 hover:text-gray-900"
                    }`}
                  >
                    Rentang Tanggal
                  </button>
                </div>

                {granularity === "custom" && (
                  <div className="flex items-center gap-1.5 text-xs text-gray-600 bg-gray-50 p-1.5 rounded border border-gray-200">
                    <span className="text-[11px] font-medium text-gray-500">Dari:</span>
                    <input
                      type="date"
                      value={customStartDate}
                      onChange={(e) => setCustomStartDate(e.target.value)}
                      className="px-2 py-0.5 rounded border border-gray-300 bg-white text-xs text-gray-800 focus:outline-none focus:border-[#8B6914]"
                    />
                    <span className="text-[11px] font-medium text-gray-500">s/d</span>
                    <input
                      type="date"
                      value={customEndDate}
                      onChange={(e) => setCustomEndDate(e.target.value)}
                      className="px-2 py-0.5 rounded border border-gray-300 bg-white text-xs text-gray-800 focus:outline-none focus:border-[#8B6914]"
                    />
                    <button
                      type="button"
                      onClick={handleApplyCustomDate}
                      className="px-2.5 py-0.5 rounded bg-[#8B6914] text-white font-medium hover:bg-[#725510] transition-colors"
                    >
                      Terapkan
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="h-72 w-full pt-1">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={summary?.timelineTrend || []}
                  margin={{ top: 15, right: 25, bottom: 10, left: 0 }}
                >
                  <defs>
                    <linearGradient id="metricReachGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8B6914" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#8B6914" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="metricInteractionsGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563EB" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
                  <XAxis
                    dataKey="period"
                    tick={{ fontSize: 11, fill: "#4B5563" }}
                    axisLine={{ stroke: "#E5E7EB" }}
                    tickLine={false}
                  />
                  <YAxis
                    yAxisId="left"
                    tick={{ fontSize: 11, fill: "#4B5563" }}
                    axisLine={{ stroke: "#E5E7EB" }}
                    tickLine={false}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    tick={{ fontSize: 11, fill: "#4B5563" }}
                    axisLine={{ stroke: "#E5E7EB" }}
                    tickLine={false}
                  />
                  <RechartsTooltip
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        const p = payload[0].payload as TimelineItem;
                        return (
                          <div className="bg-gray-900 text-white text-xs p-3 rounded shadow-lg space-y-1">
                            <p className="font-bold border-b border-gray-700 pb-1 text-amber-300">
                              Periode: {label}
                            </p>
                            <p className="text-gray-200">Volume Rilis: {p.posts} postingan</p>
                            {selectedMetrics.includes("reach") && (
                              <p className="text-amber-400 font-semibold">
                                Jangkauan: {Number(p.reach || 0).toLocaleString("id-ID")}
                              </p>
                            )}
                            {selectedMetrics.includes("interactions") && (
                              <p className="text-blue-300 font-semibold">
                                Total Interaksi: {Number(p.interactions || 0).toLocaleString("id-ID")}
                              </p>
                            )}
                            {selectedMetrics.includes("likes") && (
                              <p className="text-rose-300">
                                Suka: {Number(p.likes || 0).toLocaleString("id-ID")}
                              </p>
                            )}
                            {selectedMetrics.includes("comments") && (
                              <p className="text-amber-300">
                                Komentar: {Number(p.comments || 0).toLocaleString("id-ID")}
                              </p>
                            )}
                            {selectedMetrics.includes("saved") && (
                              <p className="text-emerald-300">
                                Disimpan: {Number(p.saved || 0).toLocaleString("id-ID")}
                              </p>
                            )}
                            {selectedMetrics.includes("shares") && (
                              <p className="text-cyan-300">
                                Dibagikan: {Number(p.shares || 0).toLocaleString("id-ID")}
                              </p>
                            )}
                          </div>
                        );
                      }
                      return null;
                    }}
                  />


                  {selectedMetrics.includes("reach") && (
                    <Area
                      yAxisId="left"
                      type="monotone"
                      dataKey="reach"
                      name="Jangkauan (Reach)"
                      stroke="#8B6914"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#metricReachGrad)"
                    />
                  )}
                  {selectedMetrics.includes("interactions") && (
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="interactions"
                      name="Total Interaksi"
                      stroke="#2563EB"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                  )}
                  {selectedMetrics.includes("likes") && (
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="likes"
                      name="Suka (Likes)"
                      stroke="#E11D48"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                  )}
                  {selectedMetrics.includes("comments") && (
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="comments"
                      name="Komentar"
                      stroke="#D97706"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                  )}
                  {selectedMetrics.includes("saved") && (
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="saved"
                      name="Disimpan (B2B)"
                      stroke="#059669"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                  )}
                  {selectedMetrics.includes("shares") && (
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="shares"
                      name="Dibagikan (Shares)"
                      stroke="#0891B2"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                  )}
                  {selectedMetrics.includes("posts") && (
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="posts"
                      name="Volume Konten"
                      stroke="#7C3AED"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                  )}
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="p-3.5 rounded bg-gray-50 border border-gray-200 text-xs text-gray-700 leading-relaxed">
              <span className="font-bold text-gray-900">Kesimpulan Tren Dinamis:</span> {dynamicTimelineConclusion}
            </div>
          </div>

          <div className="bg-white rounded p-5 border border-gray-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-gray-100 gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded bg-gray-100 text-gray-700 flex items-center justify-center shrink-0 border border-gray-200">
                  <RiFocus3Line size={18} />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-gray-900">
                    2. Matriks Efisiensi Konten 4-Kuadran (Reach vs Rasio Simpan B2B)
                  </h2>
                  <p className="text-xs text-gray-500">
                    Sumbu X = Jangkauan (Reach) • Sumbu Y = Rasio Disimpan (Save Rate %) • Ukuran Titik = Total Interaksi.
                  </p>
                </div>
              </div>
              <div className="text-xs text-gray-500 self-start sm:self-auto text-right">
                <span className="font-semibold text-gray-700">Total Sampel:</span> {quadrantCounts.total} Postingan
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div className="p-3 rounded border border-gray-200 bg-gray-50">
                <p className="font-bold text-gray-900">Kuadran I: Konten Bintang</p>
                <p className="text-gray-600 text-[11px] mt-0.5">
                  {quadrantCounts.star} konten • Jangkauan luas &amp; simpanan tinggi
                </p>
              </div>
              <div className="p-3 rounded border border-gray-200 bg-gray-50">
                <p className="font-bold text-gray-900">Kuadran II: Niche Tertarget</p>
                <p className="text-gray-600 text-[11px] mt-0.5">
                  {quadrantCounts.niche} konten • Simpanan tinggi, spesifik industri
                </p>
              </div>
              <div className="p-3 rounded border border-gray-200 bg-gray-50">
                <p className="font-bold text-gray-900">Kuadran III: Jangkauan Luas</p>
                <p className="text-gray-600 text-[11px] mt-0.5">
                  {quadrantCounts.broad} konten • Brand awareness tinggi, simpanan rendah
                </p>
              </div>
              <div className="p-3 rounded border border-gray-200 bg-gray-50">
                <p className="font-bold text-gray-900">Kuadran IV: Evaluasi Format</p>
                <p className="text-gray-600 text-[11px] mt-0.5">
                  {quadrantCounts.evalCount} konten • Perlu perombakan visual &amp; pesan
                </p>
              </div>
            </div>

            <div className="h-72 w-full pt-1">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 15, right: 20, bottom: 15, left: -10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                  <XAxis
                    type="number"
                    dataKey="reach"
                    name="Reach"
                    tick={{ fontSize: 11, fill: "#4B5563" }}
                    axisLine={{ stroke: "#E5E7EB" }}
                    tickLine={false}
                    unit=" reach"
                  />
                  <YAxis
                    type="number"
                    dataKey="saveRate"
                    name="Save Rate"
                    tick={{ fontSize: 11, fill: "#4B5563" }}
                    axisLine={{ stroke: "#E5E7EB" }}
                    tickLine={false}
                    unit="%"
                  />
                  <ZAxis type="number" dataKey="interactions" range={[80, 450]} name="Total Interaksi" />
                  <RechartsTooltip
                    cursor={{ strokeDasharray: "3 3", stroke: "#9CA3AF" }}
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const item = payload[0].payload as QuadrantItem;
                        return (
                          <div className="bg-gray-900 text-white text-xs p-3 rounded shadow-lg max-w-xs space-y-1">
                            <p className="font-bold border-b border-gray-700 pb-1 text-amber-300">
                              {item.title}
                            </p>
                            <p className="text-gray-300">Format: {item.type}</p>
                            <p className="text-gray-300">
                              Jangkauan: {Number(item.reach || 0).toLocaleString("id-ID")}
                            </p>
                            <p className="text-amber-400 font-semibold">
                              Minat B2B: {item.saveRate}% ({item.saved} kali disimpan)
                            </p>
                            <p className="text-blue-300">
                              Total Interaksi: {Number(item.interactions || 0).toLocaleString("id-ID")}
                            </p>
                            <p className="text-gray-200 font-semibold pt-1 border-t border-gray-700">
                              Status: {item.quadrant}
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />

                  <Legend
                    verticalAlign="top"
                    align="right"
                    iconType="circle"
                    wrapperStyle={{ paddingBottom: 10, fontSize: 12 }}
                  />
                  <ReferenceLine
                    x={1000}
                    stroke="#D1D5DB"
                    strokeDasharray="3 3"
                    label={{ value: "Ambang Reach (1.000)", fill: "#6B7280", fontSize: 10, position: "insideTopLeft" }}
                  />
                  <ReferenceLine
                    y={2.0}
                    stroke="#D1D5DB"
                    strokeDasharray="3 3"
                    label={{ value: "Target Simpan (2.0%)", fill: "#6B7280", fontSize: 10, position: "insideBottomRight" }}
                  />
                  <Scatter name="Carousel Slide" data={carouselScatter} fill="#8B6914" />
                  <Scatter name="Video Reels" data={reelsScatter} fill="#2563EB" />
                  <Scatter name="Gambar Tunggal" data={imageScatter} fill="#64748B" />
                </ScatterChart>
              </ResponsiveContainer>
            </div>

            <div className="p-3.5 rounded bg-gray-50 border border-gray-200 text-xs text-gray-700 leading-relaxed">
              <span className="font-bold text-gray-900">Kesimpulan Kuadran Dinamis:</span> {dynamicQuadrantConclusion}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-white rounded p-5 border border-gray-200 shadow-xs flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-gray-100 gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded bg-gray-100 text-gray-700 flex items-center justify-center shrink-0 border border-gray-200">
                      <RiPriceTag3Line size={18} />
                    </div>
                    <div>
                      <h2 className="text-sm font-bold text-gray-900">
                        3. Portofolio Layanan Terfavorit (B2B Interest)
                      </h2>
                      <p className="text-xs text-gray-500">
                        Perbandingan Bookmark / Disimpan vs Total Interaksi per Tag Layanan.
                      </p>
                    </div>
                  </div>
                  <div className="text-xs text-gray-500">
                    <span className="font-semibold text-gray-700">Top 8</span> Topik
                  </div>
                </div>

                <div className="h-64 w-full mt-3">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      layout="vertical"
                      data={summary?.topicPerformance || []}
                      margin={{ top: 5, right: 15, left: 30, bottom: 5 }}
                      barGap={4}
                    >
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F3F4F6" />
                      <XAxis
                        type="number"
                        tick={{ fontSize: 10, fill: "#6B7280" }}
                        axisLine={{ stroke: "#E5E7EB" }}
                        tickLine={false}
                      />
                      <YAxis
                        type="category"
                        dataKey="topic"
                        tick={{ fontSize: 11, fill: "#374151", fontWeight: 500 }}
                        axisLine={false}
                        tickLine={false}
                        width={95}
                      />
                      <RechartsTooltip
                        cursor={{ fill: "rgba(0, 0, 0, 0.03)" }}
                        content={({ active, payload, label }) => {
                          if (active && payload && payload.length) {
                            return (
                              <div className="bg-gray-900 text-white text-xs px-3 py-2 rounded shadow-lg space-y-1">
                                <p className="font-bold border-b border-gray-700 pb-1 text-amber-300">#{label}</p>
                                <p className="text-amber-400 font-medium">
                                  Disimpan (Minat B2B): {Number(payload[0]?.value || 0).toLocaleString("id-ID")} kali
                                </p>
                                <p className="text-blue-300">
                                  Total Interaksi: {Number(payload[1]?.value || 0).toLocaleString("id-ID")}
                                </p>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Legend
                        verticalAlign="top"
                        align="right"
                        iconType="circle"
                        wrapperStyle={{ paddingBottom: 10, fontSize: 12 }}
                      />
                      <Bar dataKey="saved" name="Disimpan (B2B)" fill="#8B6914" radius={[0, 2, 2, 0]} barSize={11} />
                      <Bar dataKey="interactions" name="Total Interaksi" fill="#2563EB" radius={[0, 2, 2, 0]} barSize={11} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="p-3.5 rounded bg-gray-50 border border-gray-200 text-xs text-gray-700 leading-relaxed">
                <span className="font-bold text-gray-900">Kesimpulan Topik Dinamis:</span> {dynamicTopicConclusion}
              </div>
            </div>

            <div className="bg-white rounded p-5 border border-gray-200 shadow-xs flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-gray-100 gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded bg-gray-100 text-gray-700 flex items-center justify-center shrink-0 border border-gray-200">
                      <RiCalendarEventLine size={18} />
                    </div>
                    <div>
                      <h2 className="text-sm font-bold text-gray-900">
                        4. Heatmap Jadwal Interaksi Audiens B2B
                      </h2>
                      <p className="text-xs text-gray-500">
                        Peta intensitas interaksi: Hari Kerja × 4 Slot Jam Publikasi.
                      </p>
                    </div>
                  </div>
                  <div className="text-xs text-gray-500">
                    <span className="font-semibold text-gray-700">7 Hari</span> × 4 Sesi
                  </div>
                </div>

                <div className="mt-3 overflow-x-auto">
                  <div className="min-w-[340px] space-y-1 text-xs">
                    <div className="grid grid-cols-5 text-gray-500 font-semibold text-[11px] pb-1 border-b border-gray-100 text-center">
                      <div className="text-left">Hari</div>
                      <div>08:00 - 11:00</div>
                      <div>11:00 - 14:00</div>
                      <div>14:00 - 17:00</div>
                      <div>17:00 - 21:00</div>
                    </div>
                    {heatmapGrouped.map((row) => (
                      <div key={row.day} className="grid grid-cols-5 items-center text-center gap-1 py-0.5">
                        <div className="text-left font-medium text-gray-700 text-xs">{row.day}</div>
                        {row.slots.map((s) => {
                          const bgStyle =
                            s.intensity > 70
                              ? "bg-[#8B6914] text-white font-bold"
                              : s.intensity > 40
                              ? "bg-[#8B6914]/40 text-gray-900 font-semibold"
                              : s.intensity > 15
                              ? "bg-[#8B6914]/15 text-gray-800"
                              : s.posts > 0
                              ? "bg-gray-100 text-gray-600"
                              : "bg-gray-50 text-gray-300";

                          return (
                            <div
                              key={s.slot}
                              title={`${row.day} ${s.slot}: ${s.posts} post, rata-rata ${s.avgInteractions} interaksi`}
                              className={`h-8 rounded flex flex-col items-center justify-center text-[10px] transition-colors cursor-default ${bgStyle}`}
                            >
                              <span>{s.posts > 0 ? `${s.avgInteractions}` : "-"}</span>
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded bg-gray-50 border border-gray-200 text-xs text-gray-700 leading-relaxed">
                <span className="font-bold text-gray-900">Kesimpulan Jadwal Dinamis:</span> {dynamicHeatmapConclusion}
              </div>
            </div>
          </div>

          <div className="bg-white rounded border border-gray-200 shadow-xs overflow-hidden space-y-0">
            <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded bg-gray-100 text-gray-700 flex items-center justify-center shrink-0 border border-gray-200">
                  <RiTableLine size={18} />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-gray-900">
                    5. Matriks Komparasi Granular Format Media &amp; Rekomendasi Alokasi
                  </h2>
                  <p className="text-xs text-gray-500">
                    Perbandingan efisiensi beban kerja produksi dengan hasil interaksi nyata per format konten.
                  </p>
                </div>
              </div>
              <div className="text-xs text-gray-500">
                Data Akurat Meta Graph API
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-max w-full text-xs">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50/70 text-gray-600">
                    <th className="px-4 py-3 text-left font-bold uppercase tracking-wider">
                      Format Media
                    </th>
                    <th className="px-4 py-3 text-center font-bold uppercase tracking-wider">
                      Jumlah Konten
                    </th>
                    <th className="px-4 py-3 text-center font-bold uppercase tracking-wider">
                      Porsi (%)
                    </th>
                    <th className="px-4 py-3 text-center font-bold uppercase tracking-wider">
                      Rata-rata Suka
                    </th>
                    <th className="px-4 py-3 text-center font-bold uppercase tracking-wider">
                      Rata-rata Komen
                    </th>
                    <th className="px-4 py-3 text-center font-bold uppercase tracking-wider">
                      Total Interaksi
                    </th>
                    <th className="px-4 py-3 text-left font-bold uppercase tracking-wider">
                      Rekomendasi Tindakan Tim Produksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {formatComparison.map((f, idx) => (
                    <tr
                      key={f.format}
                      className={idx % 2 === 0 ? "bg-white" : "bg-gray-50/40"}
                    >
                      <td className="px-4 py-3 font-semibold text-gray-900">{f.format}</td>
                      <td className="px-4 py-3 text-center text-gray-700 font-medium">{f.count} post</td>
                      <td className="px-4 py-3 text-center text-gray-700 font-medium">{f.share}</td>
                      <td className="px-4 py-3 text-center text-gray-700 font-medium">{f.avgLikes}</td>
                      <td className="px-4 py-3 text-center text-gray-700 font-medium">{f.avgComments}</td>
                      <td className="px-4 py-3 text-center text-gray-700 font-medium">{f.totalEngagement}</td>
                      <td className="px-4 py-3 text-gray-600 font-normal max-w-md leading-relaxed">{f.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
