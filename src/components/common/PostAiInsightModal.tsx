import React from "react";
import {
  RiCloseLine,
  RiSparklingLine,
  RiExternalLinkLine,
  RiFileListLine,
  RiCheckLine,
  RiAlertLine,
  RiLightbulbLine,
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
  imageUrl?: string;
  postUrl: string;
}

interface PostAiInsightModalProps {
  post: ModalPostItem | null;
  insight: PostInsightData | null;
  loadingInsight?: boolean;
  onClose: () => void;
  onOpenDetail?: (post: ModalPostItem) => void;
}

interface ActionCategoryItem {
  label: string;
  text: string;
}

const parseBullets = (text?: string): string[] => {
  if (!text) return [];
  const trimmed = text.trim();
  if (trimmed.includes("\n")) {
    return trimmed
      .split("\n")
      .map((line) => line.replace(/^[\s•\-\*\d\.\)]+/, "").trim())
      .filter((line) => line.length > 0);
  }
  if (trimmed.includes("•")) {
    return trimmed
      .split("•")
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
  }
  const sentences = trimmed
    .split(/(?<=[.!?])\s+(?=[A-Z0-9])/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  return sentences.length > 0 ? sentences : [trimmed];
};

const parseActionCategories = (text?: string): ActionCategoryItem[] => {
  if (!text) return [];
  const rawItems = parseBullets(text);
  return rawItems.map((item) => {
    const explicit = item.match(
      /^(Visual|Tata Letak|Layout|Caption|Copywriting|Narasi|CTA|Call to Action|Hook)\s*[:\-]\s*(.*)$/i
    );
    if (explicit) {
      const rawLabel = explicit[1].toUpperCase();
      const label = rawLabel === "CTA" ? "Call to Action (CTA)" : explicit[1];
      return { label, text: explicit[2].trim() };
    }
    const lower = item.toLowerCase();
    if (
      lower.includes("cta") ||
      lower.includes("whatsapp") ||
      lower.includes("hubungi") ||
      lower.includes("kontak") ||
      lower.includes("link di bio")
    ) {
      const cleaned = item.replace(/^(Fokuskan\s+(satu\s+)?cta\s*:\s*)/i, "").trim();
      return { label: "Call to Action (CTA)", text: cleaned };
    }
    if (
      lower.includes("foto") ||
      lower.includes("gambar") ||
      lower.includes("visual") ||
      lower.includes("video") ||
      lower.includes("model") ||
      lower.includes("before-after") ||
      lower.includes("dokumentasi")
    ) {
      return { label: "Aset Visual", text: item };
    }
    if (
      lower.includes("kartu") ||
      lower.includes("layout") ||
      lower.includes("tata letak") ||
      lower.includes("grafis") ||
      lower.includes("header") ||
      lower.includes("footer") ||
      lower.includes("teks ganda")
    ) {
      return { label: "Tata Letak & Grafis", text: item };
    }
    if (
      lower.includes("caption") ||
      lower.includes("copy") ||
      lower.includes("narasi") ||
      lower.includes("hook") ||
      lower.includes("bahasa") ||
      lower.includes("kata") ||
      lower.includes("cerita")
    ) {
      return { label: "Copywriting & Narasi", text: item };
    }
    return { label: "Rekomendasi", text: item };
  });
};

export const PostAiInsightModal: React.FC<PostAiInsightModalProps> = ({
  post,
  insight,
  loadingInsight = false,
  onClose,
  onOpenDetail,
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
        className="bg-white rounded w-full max-w-2xl shadow-2xl border border-gray-200 overflow-hidden my-auto flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between shrink-0 bg-gray-50/70">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-gray-100 text-gray-700 flex items-center justify-center shrink-0 border border-gray-200">
              <RiSparklingLine size={17} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-900">
                Evaluasi AI Konten
              </h3>
              <p className="text-[11px] text-gray-500">
                {formatLabel} • Terbit {new Date(post.publishedAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 p-1.5 rounded cursor-pointer"
          >
            <RiCloseLine size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
          {loadingInsight ? (
            <div className="space-y-3 py-1">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="bg-gray-50/70 p-4 rounded border border-gray-200 space-y-2.5 animate-pulse"
                >
                  <div className="h-3.5 bg-gray-200 rounded w-36" />
                  <div className="h-3 bg-gray-200/70 rounded w-full" />
                  <div className="h-3 bg-gray-200/70 rounded w-4/5" />
                </div>
              ))}
            </div>
          ) : insight ? (
            <div className="space-y-3">
              <div className="bg-gray-50/70 p-4 rounded border border-gray-200 space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-900">
                  <span>Ringkasan Analisis</span>
                </div>
                <p className="text-xs text-gray-700 leading-relaxed font-normal">
                  {insight.summary}
                </p>
              </div>

              <div className="bg-gray-50/70 p-4 rounded border border-gray-200 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-900">
                  <RiCheckLine size={15} className="text-gray-500 shrink-0" />
                  <span>Yang Sudah Bagus</span>
                </div>
                <ul className="space-y-1.5 pl-0.5">
                  {parseBullets(insight.strength).map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-xs text-gray-700 leading-relaxed font-normal"
                    >
                      <span className="text-gray-400 mt-0.5 shrink-0">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-gray-50/70 p-4 rounded border border-gray-200 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-900">
                  <RiAlertLine size={15} className="text-gray-500 shrink-0" />
                  <span>Yang Masih Kurang</span>
                </div>
                <ul className="space-y-1.5 pl-0.5">
                  {parseBullets(insight.weakness).map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-xs text-gray-700 leading-relaxed font-normal"
                    >
                      <span className="text-gray-400 mt-0.5 shrink-0">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-gray-50/70 p-4 rounded border border-gray-200 space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-900">
                  <RiLightbulbLine size={15} className="text-gray-500 shrink-0" />
                  <span>Langkah Selanjutnya &amp; Ide Konten</span>
                </div>
                <div className="space-y-2">
                  {parseActionCategories(insight.recommendation).map((action, idx) => (
                    <div
                      key={idx}
                      className="bg-white p-2.5 rounded border border-gray-200/80 space-y-0.5 text-xs"
                    >
                      <span className="text-[11px] font-bold text-gray-900 uppercase tracking-wide block">
                        {action.label}
                      </span>
                      <p className="text-gray-700 leading-relaxed font-normal">
                        {action.text}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-400 space-y-1">
              <p className="text-xs">Evaluasi AI belum tersedia untuk konten ini.</p>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-gray-200 bg-gray-50/60 shrink-0 flex items-center justify-between gap-2">
          {onOpenDetail && (
            <button
              onClick={() => {
                onClose();
                onOpenDetail(post);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 text-xs font-semibold cursor-pointer transition-colors"
            >
              <RiFileListLine size={13} />
              <span>Lihat Detail Konten</span>
            </button>
          )}

          <div className="flex items-center gap-2">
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
            <button
              onClick={onClose}
              className="px-3 py-1.5 rounded bg-gray-800 hover:bg-gray-900 text-white text-xs font-semibold cursor-pointer transition-colors"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
