import React, { useEffect, useState, useMemo } from "react";
import {
  RiInstagramLine,
  RiTimeLine,
  RiRefreshLine,
  RiHeartLine,
  RiChat3Line,
  RiBarChartLine,
  RiEyeLine,
  RiVideoLine,
  RiGalleryLine,
  RiImageLine,
  RiUserSharedLine,
  RiLineChartLine,
  RiCalendarEventLine,
  RiBookmarkLine,
} from "react-icons/ri";
import { PageHeaderOrganism } from "../../components/common/PageHeaderOrganism";
import { useToast } from "../../components/common/Toast";
import { useAuth, API_URL } from "../../providers/auth";
import { StatCardSkeleton } from "../../components/common/Skeleton";

interface AnalyticsSummary {
  account: string;
  totalPosts: number;
  totalFollowers: number;
  totalLikes?: number;
  totalComments?: number;
  totalSaved?: number;
  totalShares?: number;
  totalEngagement?: number;
  totalViews?: number;
  totalReach?: number;
  averageLikes: number;
  averageComments: number;
  distribution: {
    carousel: number;
    reels: number;
    singleImage: number;
  };
  timelineTrend?: { period: string; posts: number; interactions: number; reach: number }[];
}

export const DashboardOverview: React.FC = () => {
  const toast = useToast();
  const { authFetch } = useAuth();
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [syncingScraper, setSyncingScraper] = useState(false);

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

  const loadData = async (isInitial = false) => {
    if (isInitial) setLoading(true);
    try {
      const res = await authFetch(`${API_URL}/analytics/summary`);
      const json = await res.json();
      if (json.data) setSummary(json.data);
    } catch {
    } finally {
      if (isInitial) setLoading(false);
    }
  };

  useEffect(() => {
    loadData(true);
  }, []);

  const handleTriggerScrape = async () => {
    setSyncingScraper(true);
    try {
      const res = await authFetch(`${API_URL}/sync/scrape`, { method: "POST" });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success(data.message || "Pipeline scraping n8n berhasil dipicu.", "Sinkronisasi Data");
        await loadData();
      } else {
        toast.error(data.message || "Gagal memicu sinkronisasi scraper n8n.", "Sinkronisasi Gagal");
      }
    } catch {
      toast.error("Gagal memicu sinkronisasi scraper n8n.", "Sinkronisasi Gagal");
    } finally {
      setSyncingScraper(false);
    }
  };

  const totalPostsCount = summary?.totalPosts ?? 0;
  const avgViewsPerPost = Math.round((summary?.totalViews || 0) / (totalPostsCount || 1));
  const currentMonthReach = summary?.timelineTrend?.slice(-1)[0]?.reach ?? 0;

  return (
    <div className="space-y-4">
      <PageHeaderOrganism
        prefix="Dashboard"
        title="Bumi Rekayasa Mandiri"
        subtitle={`${timeStr} • ${dateStr} • Analitik Instagram & Integrasi Bot WhatsApp`}
        subtitleIcon={<RiTimeLine size={14} />}
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={handleTriggerScrape}
              disabled={syncingScraper}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#8B6914] text-white hover:bg-[#6B5010] rounded text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <RiRefreshLine size={14} className={syncingScraper ? "animate-spin" : ""} />
              <span>{syncingScraper ? "Menyinkronkan..." : "Tarik Data Instagram"}</span>
            </button>
          </div>
        }
      />

      {loading ? (
        <StatCardSkeleton />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="bg-white shadow shadow-gray-300 rounded overflow-hidden p-5 border border-gray-200 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h2 className="text-sm font-semibold text-gray-800">1. Produksi Konten</h2>
                  <p className="text-xs text-gray-500 mt-0.5">Inventaris jumlah konten terbit berdasarkan format media</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded p-3 bg-blue-50 border border-blue-100 flex flex-col">
                  <div className="flex items-center mb-1">
                    <div className="w-7 h-7 rounded bg-white flex items-center justify-center mr-2 text-blue-600 shadow-2xs">
                      <RiInstagramLine size={15} />
                    </div>
                    <p className="text-xs text-gray-700 font-medium">Total Postingan</p>
                  </div>
                  <p className="text-xl font-bold text-gray-800 mt-1">{totalPostsCount}</p>
                  <p className="text-xs text-gray-500 mt-0.5">Semua konten terbit</p>
                </div>

                <div className="rounded p-3 bg-purple-50 border border-purple-100 flex flex-col">
                  <div className="flex items-center mb-1">
                    <div className="w-7 h-7 rounded bg-white flex items-center justify-center mr-2 text-purple-600 shadow-2xs">
                      <RiVideoLine size={15} />
                    </div>
                    <p className="text-xs text-gray-700 font-medium">Video Reels</p>
                  </div>
                  <p className="text-xl font-bold text-gray-800 mt-1">
                    {summary?.distribution?.reels ?? 0}
                    <span className="text-xs font-normal text-gray-500 ml-1.5">
                      ({totalPostsCount ? Math.round(((summary?.distribution?.reels || 0) / totalPostsCount) * 100) : 0}%)
                    </span>
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">Video vertikal</p>
                </div>

                <div className="rounded p-3 bg-amber-50 border border-amber-100 flex flex-col">
                  <div className="flex items-center mb-1">
                    <div className="w-7 h-7 rounded bg-white flex items-center justify-center mr-2 text-amber-700 shadow-2xs">
                      <RiGalleryLine size={15} />
                    </div>
                    <p className="text-xs text-gray-700 font-medium">Carousel Slide</p>
                  </div>
                  <p className="text-xl font-bold text-gray-800 mt-1">
                    {summary?.distribution?.carousel ?? 0}
                    <span className="text-xs font-normal text-gray-500 ml-1.5">
                      ({totalPostsCount ? Math.round(((summary?.distribution?.carousel || 0) / totalPostsCount) * 100) : 0}%)
                    </span>
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">Multi-slide materi</p>
                </div>

                <div className="rounded p-3 bg-gray-50 border border-gray-200 flex flex-col">
                  <div className="flex items-center mb-1">
                    <div className="w-7 h-7 rounded bg-white flex items-center justify-center mr-2 text-gray-600 shadow-2xs">
                      <RiImageLine size={15} />
                    </div>
                    <p className="text-xs text-gray-700 font-medium">Gambar Tunggal</p>
                  </div>
                  <p className="text-xl font-bold text-gray-800 mt-1">
                    {summary?.distribution?.singleImage ?? 0}
                    <span className="text-xs font-normal text-gray-500 ml-1.5">
                      ({totalPostsCount ? Math.round(((summary?.distribution?.singleImage || 0) / totalPostsCount) * 100) : 0}%)
                    </span>
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">Foto tunggal feed</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white shadow shadow-gray-300 rounded overflow-hidden p-5 border border-gray-200 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h2 className="text-sm font-semibold text-gray-800">2. Jangkauan & Penayangan</h2>
                  <p className="text-xs text-gray-500 mt-0.5">Volume paparan konten akun ke layar penonton</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded p-3 bg-indigo-50 border border-indigo-100 flex flex-col">
                  <div className="flex items-center mb-1">
                    <div className="w-7 h-7 rounded bg-white flex items-center justify-center mr-2 text-indigo-600 shadow-2xs">
                      <RiEyeLine size={15} />
                    </div>
                    <p className="text-xs text-gray-700 font-medium">Total Tayangan</p>
                  </div>
                  <p className="text-xl font-bold text-gray-800 mt-1">
                    {(summary?.totalViews ?? 0).toLocaleString("id-ID")}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">Akumulasi impresi organik</p>
                </div>

                <div className="rounded p-3 bg-sky-50 border border-sky-100 flex flex-col">
                  <div className="flex items-center mb-1">
                    <div className="w-7 h-7 rounded bg-white flex items-center justify-center mr-2 text-sky-600 shadow-2xs">
                      <RiUserSharedLine size={15} />
                    </div>
                    <p className="text-xs text-gray-700 font-medium">Total Jangkauan</p>
                  </div>
                  <p className="text-xl font-bold text-gray-800 mt-1">
                    {(summary?.totalReach ?? 0).toLocaleString("id-ID")}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">Akun unik yang melihat</p>
                </div>

                <div className="rounded p-3 bg-teal-50 border border-teal-100 flex flex-col">
                  <div className="flex items-center mb-1">
                    <div className="w-7 h-7 rounded bg-white flex items-center justify-center mr-2 text-teal-600 shadow-2xs">
                      <RiLineChartLine size={15} />
                    </div>
                    <p className="text-xs text-gray-700 font-medium">Rata-rata Tayangan</p>
                  </div>
                  <p className="text-xl font-bold text-gray-800 mt-1">
                    {avgViewsPerPost.toLocaleString("id-ID")}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">per postingan konten</p>
                </div>

                <div className="rounded p-3 bg-blue-50 border border-blue-100 flex flex-col">
                  <div className="flex items-center mb-1">
                    <div className="w-7 h-7 rounded bg-white flex items-center justify-center mr-2 text-blue-600 shadow-2xs">
                      <RiCalendarEventLine size={15} />
                    </div>
                    <p className="text-xs text-gray-700 font-medium">Jangkauan Bulan Ini</p>
                  </div>
                  <p className="text-xl font-bold text-gray-800 mt-1">
                    {currentMonthReach.toLocaleString("id-ID")}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">Bulan berjalan</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white shadow shadow-gray-300 rounded overflow-hidden p-5 border border-gray-200 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h2 className="text-sm font-semibold text-gray-800">3. Interaksi Penonton</h2>
                  <p className="text-xs text-gray-500 mt-0.5">Respon dan tindakan aktif dari penonton akun</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded p-3 bg-emerald-50 border border-emerald-100 flex flex-col">
                  <div className="flex items-center mb-1">
                    <div className="w-7 h-7 rounded bg-white flex items-center justify-center mr-2 text-emerald-600 shadow-2xs">
                      <RiBarChartLine size={15} />
                    </div>
                    <p className="text-xs text-gray-700 font-medium">Total Interaksi</p>
                  </div>
                  <p className="text-xl font-bold text-gray-800 mt-1">
                    {(summary?.totalEngagement ?? 0).toLocaleString("id-ID")}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Termasuk {(summary?.totalShares ?? 0).toLocaleString("id-ID")} dibagikan
                  </p>
                </div>

                <div className="rounded p-3 bg-rose-50 border border-rose-100 flex flex-col">
                  <div className="flex items-center mb-1">
                    <div className="w-7 h-7 rounded bg-white flex items-center justify-center mr-2 text-rose-600 shadow-2xs">
                      <RiHeartLine size={15} />
                    </div>
                    <p className="text-xs text-gray-700 font-medium">Total Suka (Likes)</p>
                  </div>
                  <p className="text-xl font-bold text-gray-800 mt-1">
                    {(summary?.totalLikes ?? 0).toLocaleString("id-ID")}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">Tanda suka konten</p>
                </div>

                <div className="rounded p-3 bg-amber-50 border border-amber-100 flex flex-col">
                  <div className="flex items-center mb-1">
                    <div className="w-7 h-7 rounded bg-white flex items-center justify-center mr-2 text-amber-600 shadow-2xs">
                      <RiChat3Line size={15} />
                    </div>
                    <p className="text-xs text-gray-700 font-medium">Total Komentar</p>
                  </div>
                  <p className="text-xl font-bold text-gray-800 mt-1">
                    {(summary?.totalComments ?? 0).toLocaleString("id-ID")}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">Diskusi di komentar</p>
                </div>

                <div className="rounded p-3 bg-orange-50 border border-orange-100 flex flex-col">
                  <div className="flex items-center mb-1">
                    <div className="w-7 h-7 rounded bg-white flex items-center justify-center mr-2 text-orange-600 shadow-2xs">
                      <RiBookmarkLine size={15} />
                    </div>
                    <p className="text-xs text-gray-700 font-medium">Total Disimpan</p>
                  </div>
                  <p className="text-xl font-bold text-gray-800 mt-1">
                    {(summary?.totalSaved ?? 0).toLocaleString("id-ID")}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">Disimpan referensi</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
