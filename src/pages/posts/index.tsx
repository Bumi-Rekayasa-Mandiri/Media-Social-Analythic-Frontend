import React, { useEffect, useState, useMemo } from "react";
import {
  RiSearchLine,
  RiFilter3Line,
  RiCloseLine,
  RiHeartLine,
  RiChat3Line,
  RiLayoutGridLine,
  RiTableLine,
  RiArrowLeftSLine,
  RiArrowRightSLine,
  RiArrowUpDownLine,
  RiInboxLine,
  RiEyeLine,
  RiUserSharedLine,
  RiSparklingLine,
  RiBookmarkLine,
  RiSendPlaneLine,
  RiExternalLinkLine,
  RiFileExcelLine,
} from "react-icons/ri";
import { PageHeaderOrganism } from "../../components/common/PageHeaderOrganism";
import { PostDetailModal } from "../../components/common/PostDetailModal";
import { PostAiInsightModal } from "../../components/common/PostAiInsightModal";
import { TableRowsSkeleton, Skeleton } from "../../components/common/Skeleton";
import { useToast } from "../../components/common/Toast";
import { useAuth, API_URL } from "../../providers/auth";

export interface PostInsight {
  rating: string;
  summary: string;
  strength: string;
  weakness: string;
  recommendation: string;
}

interface PostItem {
  id: string;
  shortcode: string;
  type: string;
  caption: string;
  postUrl: string;
  imageUrl: string;
  likes: number;
  comments: number;
  views?: number;
  reach?: number;
  saved?: number;
  shares?: number;
  interactions?: number;
  publishedAt: string;
  tags?: string[];
  aiInsight?: PostInsight;
}

const PAGE_SIZE_OPTIONS = [10, 25, 50, 75, 100];

function getPageNumbers(pageCount: number, pageIndex: number): (number | "...")[] {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, i) => i);

  const pages: (number | "...")[] = [];
  const current = pageIndex;
  const last = pageCount - 1;

  pages.push(0);

  const start = Math.max(1, current - 1);
  const end = Math.min(last - 1, current + 1);

  if (start > 1) {
    pages.push("...");
  }

  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  if (end < last - 1) {
    pages.push("...");
  }

  pages.push(last);
  return pages;
}

export const PostsPage: React.FC = () => {
  const toast = useToast();
  const { authFetch } = useAuth();
  const [loading, setLoading] = useState<boolean>(true);
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<string>("ALL");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "likes" | "comments">("newest");
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [detailModalPost, setDetailModalPost] = useState<PostItem | null>(null);
  const [aiModalPost, setAiModalPost] = useState<PostItem | null>(null);
  const [activeInsight, setActiveInsight] = useState<PostInsight | null>(null);
  const [loadingInsight, setLoadingInsight] = useState<boolean>(false);

  const loadPosts = () => {
    setLoading(true);
    authFetch(`${API_URL}/posts`)
      .then((r) => r.json())
      .then((res) => {
        if (res.data) setPosts(res.data);
      })
      .catch(() => {
        toast.error("Gagal mengambil data postingan Instagram.", "Koneksi Gagal");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const handleOpenDetail = (post: PostItem) => {
    setDetailModalPost(post);
  };

  const handleOpenAiInsight = async (post: PostItem) => {
    setAiModalPost(post);
    if (post.aiInsight) {
      setActiveInsight(post.aiInsight);
      return;
    }

    setLoadingInsight(true);
    setActiveInsight(null);
    try {
      const res = await authFetch(`${API_URL}/analytics/posts/${post.id}/insight`);
      const json = await res.json();
      if (json.data) {
        setActiveInsight(json.data);
      }
    } catch {
      setActiveInsight(null);
    } finally {
      setLoadingInsight(false);
    }
  };

  const processedPosts = useMemo(() => {
    const filtered = posts.filter((p) => {
      const matchSearch =
        p.caption.toLowerCase().includes(search.toLowerCase()) ||
        p.shortcode.toLowerCase().includes(search.toLowerCase()) ||
        p.id.toLowerCase().includes(search.toLowerCase());
      const matchType =
        filterType === "ALL"
          ? true
          : filterType === "REELS"
          ? p.type.includes("Reel") || p.type.includes("Video")
          : filterType === "CAROUSEL"
          ? p.type.includes("Carousel")
          : p.type.includes("Image") || (!p.type.includes("Reel") && !p.type.includes("Carousel"));
      return matchSearch && matchType;
    });

    return filtered.sort((a, b) => {
      if (sortBy === "newest") {
        return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
      }
      if (sortBy === "oldest") {
        return new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime();
      }
      if (sortBy === "likes") {
        return b.likes - a.likes;
      }
      if (sortBy === "comments") {
        return b.comments - a.comments;
      }
      return 0;
    });
  }, [posts, search, filterType, sortBy]);

  const totalRows = processedPosts.length;
  const pageCount = Math.max(1, Math.ceil(totalRows / pageSize));
  const pageIndex = Math.min(currentPage - 1, pageCount - 1);

  const paginatedPosts = useMemo(() => {
    const start = pageIndex * pageSize;
    return processedPosts.slice(start, start + pageSize);
  }, [processedPosts, pageIndex, pageSize]);

  const from = totalRows === 0 ? 0 : pageIndex * pageSize + 1;
  const to = Math.min((pageIndex + 1) * pageSize, totalRows);

  const handleExportExcel = async () => {
    try {
      const res = await authFetch(`${API_URL}/posts/export-excel`);
      if (!res.ok) throw new Error("Export failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "Laporan_Analitik_Instagram_BRM.xlsx";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      toast.error("Gagal mengekspor laporan Excel.", "Ekspor Gagal");
    }
  };

  const handleResetFilters = () => {
    setSearch("");
    setFilterType("ALL");
    setSortBy("newest");
    setCurrentPage(1);
  };

  return (
    <div className="space-y-4">
      <PageHeaderOrganism
        prefix="Konten"
        title="Daftar Postingan Instagram"
        subtitle="Pantau performa penayangan, jangkauan, dan interaksi dari seluruh postingan akun @bumirekayasamandiri."
        showBack={false}
        actions={
          <button
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#8B6914] text-white hover:bg-[#6B5010] rounded text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          >
            <RiFileExcelLine size={14} />
            <span>Ekspor Excel</span>
          </button>
        }
      />

      <div className="bg-white border border-gray-200 rounded p-4 shadow shadow-gray-200 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <RiSearchLine className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="text"
              placeholder="Cari caption, ID, atau shortcode..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-9 pr-3 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-[#8B6914] bg-white placeholder-gray-400 text-gray-800"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <RiCloseLine size={14} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded p-1 text-xs">
              <RiFilter3Line className="text-gray-400 ml-1" size={14} />
              {(["ALL", "REELS", "CAROUSEL", "IMAGE"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => {
                    setFilterType(t);
                    setCurrentPage(1);
                  }}
                  className={`px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
                    filterType === t
                      ? "bg-[#8B6914] text-white font-semibold"
                      : "text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {t === "ALL" ? "Semua" : t === "REELS" ? "Reels" : t === "CAROUSEL" ? "Carousel" : "Gambar"}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded px-2 py-1 text-xs text-gray-600">
              <RiArrowUpDownLine size={13} className="text-gray-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-transparent font-medium text-xs focus:outline-none cursor-pointer pr-1"
              >
                <option value="newest">Terbaru</option>
                <option value="oldest">Terlama</option>
                <option value="likes">Likes Terbanyak</option>
                <option value="comments">Komentar Terbanyak</option>
              </select>
            </div>

            <div className="flex items-center border border-gray-200 rounded overflow-hidden">
              <button
                onClick={() => setViewMode("table")}
                className={`p-1.5 transition-colors cursor-pointer ${
                  viewMode === "table" ? "bg-[#8B6914] text-white" : "bg-white text-gray-600 hover:bg-gray-50"
                }`}
                title="Tampilan Tabel"
              >
                <RiTableLine size={16} />
              </button>
              <button
                onClick={() => setViewMode("grid")}
                className={`p-1.5 transition-colors cursor-pointer ${
                  viewMode === "grid" ? "bg-[#8B6914] text-white" : "bg-white text-gray-600 hover:bg-gray-50"
                }`}
                title="Tampilan Grid"
              >
                <RiLayoutGridLine size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded border border-gray-200 overflow-hidden shadow shadow-gray-300">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-4 w-24" />
          </div>
          <TableRowsSkeleton rows={pageSize} cols={7} />
        </div>
      ) : paginatedPosts.length === 0 ? (
        <div className="bg-white rounded border border-gray-200 py-12 px-4 text-center shadow shadow-gray-200">
          <div className="text-gray-300 text-6xl mb-4 flex justify-center">
            <RiInboxLine size={48} />
          </div>
          <p className="text-gray-900 font-semibold text-lg mb-2">
            Tidak ada postingan yang sesuai
          </p>
          <p className="text-gray-500 text-sm mb-6 max-w-md mx-auto">
            Tidak ditemukan konten dengan filter atau kata kunci pencarian yang Anda masukkan.
          </p>
          <button
            onClick={handleResetFilters}
            className="px-3.5 py-2 bg-[#8B6914] text-white hover:bg-[#6B5010] rounded text-xs font-semibold cursor-pointer transition-colors shadow-xs"
          >
            Bersihkan Filter
          </button>
        </div>
      ) : viewMode === "table" ? (
        <div className="flex flex-col shadow shadow-gray-300">
          <div className="rounded-t border border-gray-200 overflow-hidden bg-white">
            <div className="overflow-x-auto">
              <table className="min-w-max w-full text-sm">
                <thead>
                  <tr className="border-b-2 border-gray-200 bg-gray-50">
                    <th className="px-4 py-3 text-center text-xs font-bold uppercase tracking-wider text-gray-500 select-none whitespace-nowrap">
                      Konten
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-bold uppercase tracking-wider text-gray-500 select-none whitespace-nowrap">
                      Tanggal Terbit
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-bold uppercase tracking-wider text-gray-500 select-none whitespace-nowrap">
                      Penayangan
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-bold uppercase tracking-wider text-gray-500 select-none whitespace-nowrap">
                      Interaksi
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-bold uppercase tracking-wider text-gray-500 select-none whitespace-nowrap">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedPosts.map((post, rowIdx) => (
                    <tr
                      key={post.id}
                      onClick={() => handleOpenDetail(post)}
                      className={`border-b border-gray-100 last:border-0 transition-colors hover:bg-blue-50/30 cursor-pointer ${
                        rowIdx % 2 === 0 ? "bg-white" : "bg-gray-50/50"
                      }`}
                    >
                      <td className="px-4 py-3 min-w-[320px] max-w-md">
                        <div className="flex items-center gap-3">
                          <div className="flex flex-col items-center gap-1.5 shrink-0 w-14">
                            {post.imageUrl ? (
                              <img
                                src={post.imageUrl}
                                alt={post.shortcode}
                                className="w-14 h-14 object-cover rounded border border-gray-200 bg-gray-100"
                              />
                            ) : (
                              <div className="w-14 h-14 bg-gray-200 rounded flex items-center justify-center text-gray-400 text-xs font-bold">
                                IG
                              </div>
                            )}
                            <span
                              className={`w-full text-center px-1 py-0.5 rounded text-[10px] font-semibold ${
                                post.type.includes("Reel") || post.type.includes("Video")
                                  ? "bg-blue-50 text-blue-700 border border-blue-200"
                                  : post.type.includes("Carousel")
                                  ? "bg-amber-50 text-amber-800 border border-amber-200"
                                  : "bg-gray-100 text-gray-700 border border-gray-200"
                              }`}
                            >
                              {post.type.includes("Reel") || post.type.includes("Video")
                                ? "Reels"
                                : post.type.includes("Carousel")
                                ? "Carousel"
                                : "Gambar"}
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="line-clamp-3 text-xs text-gray-800 leading-relaxed font-normal">
                              {post.caption || "(Tanpa caption)"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-xs text-center">
                        <div className="text-gray-800 font-medium">
                          {new Date(post.publishedAt).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </div>
                        <div className="text-[11px] text-gray-400 mt-0.5">
                          {new Date(post.publishedAt).toLocaleTimeString("id-ID", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}{" "}
                          WIB
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-xs text-center space-y-1">
                        <div className="flex items-center justify-center gap-1.5 text-gray-800">
                          <RiEyeLine size={13} className="text-indigo-600 shrink-0" />
                          <span className="font-semibold">{(post.views || 0).toLocaleString()}</span>
                          <span className="text-[11px] text-gray-500">Tayangan</span>
                        </div>
                        <div className="flex items-center justify-center gap-1.5 text-gray-600">
                          <RiUserSharedLine size={13} className="text-emerald-600 shrink-0" />
                          <span className="font-semibold">{(post.reach || 0).toLocaleString()}</span>
                          <span className="text-[11px] text-gray-500">Jangkauan</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-xs text-center space-y-1">
                        <div className="flex items-center justify-center gap-2.5">
                          <span className="inline-flex items-center gap-1 text-rose-600 font-medium" title="Suka">
                            <RiHeartLine size={13} />
                            <span className="text-gray-800 font-semibold">{post.likes.toLocaleString()}</span>
                          </span>
                          <span className="inline-flex items-center gap-1 text-blue-600 font-medium" title="Komentar">
                            <RiChat3Line size={13} />
                            <span className="text-gray-700 font-semibold">{post.comments.toLocaleString()}</span>
                          </span>
                          <span className="inline-flex items-center gap-1 text-amber-600 font-medium" title="Disimpan">
                            <RiBookmarkLine size={13} />
                            <span className="text-gray-700 font-semibold">{(post.saved || 0).toLocaleString()}</span>
                          </span>
                          <span className="inline-flex items-center gap-1 text-cyan-600 font-medium" title="Dibagikan">
                            <RiSendPlaneLine size={13} />
                            <span className="text-gray-700 font-semibold">{(post.shares || 0).toLocaleString()}</span>
                          </span>
                        </div>
                        <div className="text-[11px] text-gray-400 text-center">
                          Total {(post.interactions ?? ((post.likes || 0) + (post.comments || 0) + (post.saved || 0) + (post.shares || 0))).toLocaleString()} interaksi
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center whitespace-nowrap text-xs">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenDetail(post);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded transition-colors cursor-pointer"
                            title="Lihat Detail Postingan"
                          >
                            <RiEyeLine size={13} />
                            <span>Detail</span>
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenAiInsight(post);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#8B6914] bg-[#8B6914]/10 hover:bg-[#8B6914] hover:text-white rounded transition-colors cursor-pointer"
                            title="Lihat Evaluasi AI"
                          >
                            <RiSparklingLine size={12} />
                            <span>Insight AI</span>
                          </button>
                          {post.postUrl && (
                            <a
                              href={post.postUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              title="Buka di Instagram"
                              className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors cursor-pointer inline-flex items-center justify-center"
                            >
                              <RiExternalLinkLine size={14} />
                            </a>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-4 bg-white border-t border-gray-200 rounded-b">
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">Tampilkan</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-[#8B6914] bg-white cursor-pointer"
              >
                {PAGE_SIZE_OPTIONS.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
              <span className="text-xs text-gray-500">baris</span>
            </div>

            <div className="text-xs text-gray-500">
              {`Menampilkan ${from}-${to} dari ${totalRows} data`}
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                disabled={currentPage === 1}
                className="w-8 h-8 flex items-center justify-center rounded border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <RiArrowLeftSLine className="w-4 h-4" />
              </button>

              {getPageNumbers(pageCount, pageIndex).map((page, idx) =>
                page === "..." ? (
                  <span key={`el-${idx}`} className="w-8 h-8 flex items-center justify-center text-gray-400 text-xs">
                    ...
                  </span>
                ) : (
                  <button
                    key={page}
                    onClick={() => setCurrentPage((page as number) + 1)}
                    className={`w-8 h-8 rounded border text-xs font-medium transition-colors cursor-pointer ${
                      pageIndex === (page as number)
                        ? "bg-[#8B6914] border-[#8B6914] text-white font-semibold"
                        : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    {(page as number) + 1}
                  </button>
                )
              )}

              <button
                onClick={() => setCurrentPage((p) => Math.min(p + 1, pageCount))}
                disabled={currentPage === pageCount}
                className="w-8 h-8 flex items-center justify-center rounded border border-gray-200 bg-white text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <RiArrowRightSLine className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {processedPosts.map((post) => (
              <div
                key={post.id}
                onClick={() => handleOpenDetail(post)}
                className="bg-white border border-gray-200 rounded overflow-hidden shadow shadow-gray-200 flex flex-col justify-between hover:shadow-md transition-shadow cursor-pointer"
              >
                <div>
                  <div className="relative aspect-video w-full bg-gray-100 overflow-hidden">
                    {post.imageUrl ? (
                      <img
                        src={post.imageUrl}
                        alt={post.shortcode}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gray-200 text-gray-500 text-xs font-semibold">
                        Thumbnail Instagram
                      </div>
                    )}
                    <div className="absolute top-2 left-2 flex gap-1">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold shadow-xs ${
                          post.type.includes("Reel") || post.type.includes("Video")
                            ? "bg-blue-600 text-white"
                            : post.type.includes("Carousel")
                            ? "bg-[#8B6914] text-white"
                            : "bg-gray-600 text-white"
                        }`}
                      >
                        {post.type}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 space-y-2">
                    <p className="text-xs text-gray-800 line-clamp-3 leading-relaxed font-medium">
                      {post.caption || "(Tanpa caption)"}
                    </p>
                    <div className="text-[11px] text-gray-400 pt-1">
                      {new Date(post.publishedAt).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </div>
                  </div>
                </div>

                <div className="p-4 pt-0">
                  <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5">
                      <span className="flex items-center gap-1 font-semibold text-rose-600" title="Suka">
                        <RiHeartLine size={13} />
                        <span className="text-gray-800">{post.likes.toLocaleString()}</span>
                      </span>
                      <span className="flex items-center gap-1 text-blue-600" title="Komentar">
                        <RiChat3Line size={13} />
                        <span className="text-gray-700">{post.comments.toLocaleString()}</span>
                      </span>
                      <span className="flex items-center gap-1 text-amber-600" title="Disimpan">
                        <RiBookmarkLine size={13} />
                        <span className="text-gray-700">{(post.saved || 0).toLocaleString()}</span>
                      </span>
                      <span className="flex items-center gap-1 text-cyan-600" title="Dibagikan">
                        <RiSendPlaneLine size={13} />
                        <span className="text-gray-700">{(post.shares || 0).toLocaleString()}</span>
                      </span>
                      <span className="flex items-center gap-1 text-indigo-600" title="Tayangan">
                        <RiEyeLine size={13} />
                        <span className="text-gray-700">{(post.views || 0).toLocaleString()}</span>
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenDetail(post);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded transition-colors cursor-pointer"
                        title="Lihat Detail Postingan"
                      >
                        <RiEyeLine size={13} />
                        <span>Detail</span>
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenAiInsight(post);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#8B6914] bg-[#8B6914]/10 hover:bg-[#8B6914] hover:text-white rounded transition-colors cursor-pointer"
                        title="Lihat Evaluasi AI"
                      >
                        <RiSparklingLine size={12} />
                        <span>Insight AI</span>
                      </button>
                      {post.postUrl && (
                        <a
                          href={post.postUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          title="Buka di Instagram"
                          className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors cursor-pointer inline-flex items-center justify-center"
                        >
                          <RiExternalLinkLine size={14} />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <PostDetailModal
        post={detailModalPost}
        onClose={() => setDetailModalPost(null)}
        onOpenAiInsight={(post) => handleOpenAiInsight(post as PostItem)}
      />

      <PostAiInsightModal
        post={aiModalPost}
        insight={activeInsight}
        loadingInsight={loadingInsight}
        onClose={() => setAiModalPost(null)}
        onOpenDetail={(post) => handleOpenDetail(post as PostItem)}
      />
    </div>
  );
};
