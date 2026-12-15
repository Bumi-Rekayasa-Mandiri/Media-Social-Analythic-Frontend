import React from "react";
import {
  RiCloseLine,
  RiHeartLine,
  RiChat3Line,
  RiSendPlaneLine,
  RiBookmarkLine,
  RiSparklingLine,
  RiExternalLinkLine,
  RiInstagramLine,
} from "react-icons/ri";

export interface PostInsightData {
  postId?: string;
  rating?: string;
  summary?: string;
  strength?: string;
  weakness?: string;
  recommendation?: string;
}

export interface ModalPostItem {
  id: string;
  shortcode: string;
  caption: string;
  type: string;
  publishedAt: string;
  likes: number;
  comments: number;
  views?: number;
  reach?: number;
  saved?: number;
  shares?: number;
  interactions?: number;
  imageUrl?: string;
  postUrl: string;
  aiInsight?: PostInsightData;
}

interface InstagramPostModalProps {
  post: ModalPostItem | null;
  insight: PostInsightData | null;
  loadingInsight?: boolean;
  onClose: () => void;
}

const formatTimeAgo = (dateStr: string): string => {
  try {
    const diffMs = Date.now() - new Date(dateStr).getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    if (diffHours < 24) return `${Math.max(1, diffHours)}j`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays}h`;
    const diffWeeks = Math.floor(diffDays / 7);
    return `${diffWeeks}m`;
  } catch {
    return "";
  }
};

export const InstagramPostModal: React.FC<InstagramPostModalProps> = ({
  post,
  insight,
  loadingInsight = false,
  onClose,
}) => {
  if (!post) return null;

  return (
    <div
      className="fixed inset-0 bg-black/65 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded w-full max-w-5xl shadow-2xl border border-gray-200 overflow-hidden my-auto flex flex-col md:flex-row max-h-[92vh] md:h-[640px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="md:w-7/12 bg-neutral-950 flex flex-col items-center justify-center relative overflow-hidden select-none min-h-[320px] md:min-h-full">
          {post.imageUrl ? (
            <img
              src={post.imageUrl}
              alt={post.shortcode}
              className="w-full h-full object-contain max-h-[50vh] md:max-h-full"
            />
          ) : (
            <div className="text-gray-400 text-xs font-medium flex flex-col items-center gap-2">
              <RiInstagramLine size={36} />
              <span>Media Instagram BRM</span>
            </div>
          )}
          {post.type.includes("Carousel") && (
            <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5 pointer-events-none">
              <span className="w-1.5 h-1.5 rounded bg-white shadow-xs"></span>
              <span className="w-1.5 h-1.5 rounded bg-white/50 shadow-xs"></span>
              <span className="w-1.5 h-1.5 rounded bg-white/50 shadow-xs"></span>
            </div>
          )}
        </div>

        <div className="md:w-5/12 bg-white flex flex-col h-full border-t md:border-t-0 md:border-l border-gray-200">
          <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded bg-[#8B6914] text-white flex items-center justify-center text-xs font-bold shrink-0">
                BRM
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-gray-900">bumirekayasamandiri</span>
                  <span className="text-gray-400 text-xs">•</span>
                  <span className="text-[11px] font-medium text-gray-500">{post.type}</span>
                </div>
                <span className="text-[11px] text-gray-400 font-mono">#{post.shortcode}</span>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <a
                href={post.postUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-gray-700 p-1.5 rounded"
                title="Buka Instagram Asli"
              >
                <RiExternalLinkLine size={16} />
              </a>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-700 p-1.5 rounded cursor-pointer"
              >
                <RiCloseLine size={20} />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs divide-y divide-gray-100">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded bg-gray-100 border border-gray-200 flex items-center justify-center shrink-0 text-[10px] font-bold text-gray-700">
                BRM
              </div>
              <div className="flex-1 space-y-1">
                <div className="text-xs">
                  <span className="font-bold text-gray-900 mr-2">bumirekayasamandiri</span>
                  <span className="text-gray-400 text-[11px]">
                    {formatTimeAgo(post.publishedAt)}
                  </span>
                </div>
                <p className="text-xs text-gray-800 leading-relaxed whitespace-pre-line">
                  {post.caption || "(Tanpa caption)"}
                </p>
              </div>
            </div>

            <div className="pt-3 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 font-bold text-gray-900">
                  <RiSparklingLine size={15} className="text-[#8B6914]" />
                  <span>Evaluasi AI Konten Ini</span>
                </div>
                {insight?.rating && (
                  <span className="text-[11px] font-bold text-emerald-700">
                    Rating: {insight.rating}
                  </span>
                )}
              </div>

              {loadingInsight ? (
                <div className="text-gray-400 animate-pulse text-xs py-2">
                  Memuat analisis performa AI...
                </div>
              ) : insight ? (
                <div className="space-y-2 text-xs leading-relaxed text-gray-700 pt-1">
                  <p className="font-medium text-gray-900">
                    {insight.summary}
                  </p>
                  <p>
                    <strong className="text-emerald-700">Yang Sudah Bagus: </strong>
                    <span>{insight.strength}</span>
                  </p>
                  <p>
                    <strong className="text-amber-700">Yang Masih Kurang: </strong>
                    <span>{insight.weakness}</span>
                  </p>
                  <p>
                    <strong className="text-[#8B6914]">Langkah Selanjutnya: </strong>
                    <span>{insight.recommendation}</span>
                  </p>
                </div>
              ) : (
                <div className="text-xs text-gray-400 italic py-1">
                  Evaluasi AI belum tersedia untuk konten ini.
                </div>
              )}
            </div>
          </div>

          <div className="p-3.5 border-t border-gray-200 space-y-2.5 bg-white shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 text-gray-800">
                <RiHeartLine size={22} className="cursor-pointer hover:text-rose-600 transition-colors" />
                <RiChat3Line size={21} className="cursor-pointer hover:text-blue-600 transition-colors" />
                <RiSendPlaneLine size={21} className="cursor-pointer hover:text-gray-600 transition-colors" />
              </div>
              <RiBookmarkLine size={21} className="cursor-pointer text-gray-800 hover:text-amber-700 transition-colors" />
            </div>

            <div className="space-y-1">
              <p className="text-xs font-bold text-gray-900">
                Disukai oleh {post.likes.toLocaleString()} orang
              </p>
              <div className="flex items-center gap-2 text-[11px] text-gray-600 font-medium flex-wrap">
                <span>{(post.views || 0).toLocaleString()} Views</span>
                <span>•</span>
                <span>{(post.reach || 0).toLocaleString()} Reach</span>
                <span>•</span>
                <span>{post.comments.toLocaleString()} Komentar</span>
                <span>•</span>
                <span>{(post.saved || 0).toLocaleString()} Disimpan</span>
                <span>•</span>
                <span>{(post.shares || 0).toLocaleString()} Dibagikan</span>
              </div>
              <p className="text-[10px] uppercase tracking-wider text-gray-400 pt-0.5">
                {new Date(post.publishedAt).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>

            <a
              href={post.postUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded bg-[#8B6914] hover:bg-[#6B5010] text-white text-xs font-semibold cursor-pointer transition-colors"
            >
              <span>Buka di Instagram</span>
              <RiExternalLinkLine size={13} />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
