import React from "react";
import {
  RiCloseLine,
  RiEyeLine,
  RiUserSharedLine,
  RiHeartLine,
  RiChat3Line,
  RiBookmarkLine,
  RiExternalLinkLine,
  RiSparklingLine,
  RiInstagramLine,
} from "react-icons/ri";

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
}

interface PostDetailModalProps {
  post: ModalPostItem | null;
  onClose: () => void;
  onOpenAiInsight?: (post: ModalPostItem) => void;
}

export const PostDetailModal: React.FC<PostDetailModalProps> = ({
  post,
  onClose,
  onOpenAiInsight,
}) => {
  if (!post) return null;

  const formatLabel =
    post.type.includes("Reel") || post.type.includes("Video")
      ? "Reels"
      : post.type.includes("Carousel")
      ? "Carousel"
      : "Gambar";

  return (
    <div
      className="fixed inset-0 bg-black/65 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded w-full max-w-4xl shadow-2xl border border-gray-200 overflow-hidden my-auto flex flex-col md:flex-row max-h-[92vh] md:h-[600px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="md:w-1/2 bg-neutral-950 flex flex-col items-center justify-center relative overflow-hidden select-none min-h-[300px] md:min-h-full">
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
        </div>

        <div className="md:w-1/2 bg-white flex flex-col h-full border-t md:border-t-0 md:border-l border-gray-200">
          <div className="px-5 py-3.5 border-b border-gray-200 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded bg-[#8B6914] text-white flex items-center justify-center text-xs font-bold shrink-0">
                BRM
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-gray-900">bumirekayasamandiri</span>
                  <span className="text-gray-400 text-xs">•</span>
                  <span className="text-[11px] font-semibold text-gray-600 bg-gray-100 px-1.5 py-0.5 rounded">
                    {formatLabel}
                  </span>
                </div>
                <div className="text-[11px] text-gray-400 mt-0.5">
                  {new Date(post.publishedAt).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}{" "}
                  •{" "}
                  {new Date(post.publishedAt).toLocaleTimeString("id-ID", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}{" "}
                  WIB
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-700 p-1.5 rounded cursor-pointer"
            >
              <RiCloseLine size={20} />
            </button>
          </div>

          <div className="p-4 border-b border-gray-100 bg-gray-50/60 shrink-0">
            <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2.5">
              Metrik Performa Konten
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-white p-2.5 rounded border border-gray-200 space-y-1">
                <div className="flex items-center gap-1.5 text-gray-500 text-[11px]">
                  <RiEyeLine size={13} className="text-indigo-600" />
                  <span>Tayangan (Views)</span>
                </div>
                <p className="text-sm font-bold text-gray-900">
                  {(post.views || 0).toLocaleString()}
                </p>
              </div>

              <div className="bg-white p-2.5 rounded border border-gray-200 space-y-1">
                <div className="flex items-center gap-1.5 text-gray-500 text-[11px]">
                  <RiUserSharedLine size={13} className="text-emerald-600" />
                  <span>Jangkauan (Reach)</span>
                </div>
                <p className="text-sm font-bold text-gray-900">
                  {(post.reach || 0).toLocaleString()}
                </p>
              </div>

              <div className="bg-white p-2.5 rounded border border-gray-200 space-y-1">
                <div className="flex items-center gap-1.5 text-gray-500 text-[11px]">
                  <RiHeartLine size={13} className="text-rose-600" />
                  <span>Suka</span>
                  <span className="text-gray-300">•</span>
                  <RiChat3Line size={13} className="text-blue-600" />
                  <span>Komen</span>
                </div>
                <p className="text-sm font-bold text-gray-900">
                  {post.likes.toLocaleString()}{" "}
                  <span className="text-xs font-normal text-gray-500">
                    ({post.comments})
                  </span>
                </p>
              </div>

              <div className="bg-white p-2.5 rounded border border-gray-200 space-y-1">
                <div className="flex items-center gap-1.5 text-gray-500 text-[11px]">
                  <RiBookmarkLine size={13} className="text-amber-600" />
                  <span>Disimpan</span>
                  <span className="text-gray-300">•</span>
                  <span>Dibagikan</span>
                </div>
                <p className="text-sm font-bold text-gray-900">
                  {(post.saved || 0).toLocaleString()}{" "}
                  <span className="text-xs font-normal text-gray-500">
                    ({(post.shares || 0).toLocaleString()} share)
                  </span>
                </p>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
              Caption Konten
            </p>
            <p className="text-xs text-gray-800 leading-relaxed whitespace-pre-line">
              {post.caption || "(Tanpa caption)"}
            </p>
          </div>

          <div className="p-4 border-t border-gray-200 bg-white shrink-0 flex items-center justify-between gap-2 flex-wrap">
            {onOpenAiInsight && (
              <button
                onClick={() => {
                  onClose();
                  onOpenAiInsight(post);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#8B6914]/10 hover:bg-[#8B6914] text-[#8B6914] hover:text-white text-xs font-semibold cursor-pointer transition-colors"
              >
                <RiSparklingLine size={13} />
                <span>Buka Insight AI</span>
              </button>
            )}

            {post.postUrl && (
              <a
                href={post.postUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold cursor-pointer transition-colors"
              >
                <span>Buka di Instagram</span>
                <RiExternalLinkLine size={13} />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
