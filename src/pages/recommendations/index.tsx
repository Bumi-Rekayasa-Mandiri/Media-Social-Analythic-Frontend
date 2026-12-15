import React, { useEffect, useState, useMemo } from "react";
import {
  RiSparklingLine,
  RiTimeLine,
  RiRefreshLine,
  RiVideoLine,
  RiCalendarEventLine,
  RiFileCopyLine,
  RiCheckLine,
  RiExternalLinkLine,
} from "react-icons/ri";
import { PageHeaderOrganism } from "../../components/common/PageHeaderOrganism";
import { useToast } from "../../components/common/Toast";
import { useAuth, API_URL } from "../../providers/auth";
import { Skeleton } from "../../components/common/Skeleton";

export interface ContentIdea {
  priority: string;
  title: string;
  recommendedFormat: string;
  suggestedDay: string;
  hook?: string;
  visualDirection?: string;
  callToAction?: string;
  rationale: string;
  referencePostId?: string;
  referencePostUrl?: string;
}

export interface AIRecommendations {
  accountScore: string;
  executiveSummary: string;
  nextContentIdeas: ContentIdea[];
}

export const RecommendationsPage: React.FC = () => {
  const toast = useToast();
  const { authFetch } = useAuth();
  const [data, setData] = useState<AIRecommendations | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [generating, setGenerating] = useState<boolean>(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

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

  const fetchRecommendations = async () => {
    setLoading(true);
    try {
      const res = await authFetch(`${API_URL}/analytics/recommendations`);
      const json = await res.json();
      if (res.ok && json.success && json.data) {
        setData(json.data);
      } else {
        toast.error(json.message || "Gagal memuat rekomendasi strategi konten.", "Gagal Memuat");
      }
    } catch {
      toast.error("Gagal memuat rekomendasi strategi konten.", "Koneksi Gagal");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const handleGenerateIdeas = async () => {
    setGenerating(true);
    try {
      const res = await authFetch(`${API_URL}/analytics/generate`, {
        method: "POST",
      });
      const json = await res.json();
      if (res.ok && json.success && json.data) {
        setData(json.data);
        toast.success(json.message || "Model LLM Gemini berhasil merumuskan ide draf konten baru!", "Ide Baru Tersedia");
      } else {
        toast.error(json.message || "Gagal merumuskan rekomendasi konten dari AI.", "Eksekusi Gagal");
      }
    } catch {
      toast.error("Gagal memicu generator LLM Gemini.", "Eksekusi Gagal");
    } finally {
      setGenerating(false);
    }
  };

  const handleCopyIdea = (idea: ContentIdea, index: number) => {
    const lines = [
      `BRIEF PRODUKSI KONTEN PT BRM`,
      `Judul: ${idea.title}`,
      `Format: ${idea.recommendedFormat}`,
      `Prioritas: ${idea.priority}`,
      `Jadwal Terbit: ${idea.suggestedDay}`,
      ``,
      `HOOK 3 DETIK PERTAMA:`,
      `"${idea.hook || '-'}"`,
      ``,
      `ARAHAN PENGAMBILAN VISUAL LAPANGAN:`,
      idea.visualDirection || '-',
      ``,
      `PEMANTIK KOMENTAR (CALL TO ACTION):`,
      `"${idea.callToAction || '-'}"`,
      ``,
      `RASIONAL DATA:`,
      idea.rationale,
    ];
    if (idea.referencePostUrl) {
      lines.push(`Referensi Postingan: ${idea.referencePostUrl}`);
    }
    navigator.clipboard.writeText(lines.join("\n"));
    setCopiedIndex(index);
    toast.success("Brief produksi konten lengkap disalin ke clipboard.", "Tersalin");
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="space-y-4">
      <PageHeaderOrganism
        prefix="Rekomendasi"
        title="AI Content Strategy &amp; Ideation"
        subtitle={`${timeStr} • ${dateStr} • Rekomendasi Topik Berbasis Analisis Riwayat Postingan Instagram`}
        subtitleIcon={<RiTimeLine size={14} />}
        showBack={true}
        backPath="/dashboard"
        actions={
          <button
            onClick={handleGenerateIdeas}
            disabled={generating || loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#8B6914] text-white hover:bg-[#6B5010] rounded text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          >
            <RiRefreshLine size={14} className={generating ? "animate-spin" : ""} />
            <span>{generating ? "Menganalisis Data..." : "Generate Ide Baru (LLM)"}</span>
          </button>
        }
      />

      {loading ? (
        <div className="space-y-4">
          <div className="bg-white shadow shadow-gray-300 rounded overflow-hidden p-6 space-y-4 border border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Skeleton className="w-10 h-10 rounded shrink-0" />
                <div className="space-y-1.5">
                  <Skeleton className="h-4 w-60" />
                  <Skeleton className="h-3 w-40" />
                </div>
              </div>
              <Skeleton className="h-6 w-32" />
            </div>
            <Skeleton className="h-20 w-full" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="bg-white border border-gray-200 rounded p-5 shadow shadow-gray-200 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <Skeleton className="h-4 w-16" />
                  <Skeleton className="h-4 w-20" />
                </div>
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-8 w-full mt-4" />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="bg-white shadow shadow-gray-300 rounded overflow-hidden p-6 space-y-4 border border-gray-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded bg-[#8B6914] text-white flex items-center justify-center shrink-0">
                  <RiSparklingLine size={20} />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-gray-900">
                    Strategic Intelligence &amp; Executive Summary
                  </h2>
                  <p className="text-xs text-gray-500">
                    Hasil sintesis pola keterlibatan audiens akun @bumirekayasamandiri
                  </p>
                </div>
              </div>
              <span className="self-start sm:self-auto px-3 py-1 rounded text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
                {data?.accountScore || "Kesehatan Akun: 88/100 (Optimal)"}
              </span>
            </div>

            <p className="text-xs text-gray-700 leading-relaxed bg-amber-50/60 border border-amber-200/70 rounded p-4">
              {data?.executiveSummary || "Memuat ringkasan performa konten akun PT Bumi Rekayasa Mandiri..."}
            </p>
          </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-gray-800">
            Usulan Topik &amp; Konsep Konten Berikutnya ({data?.nextContentIdeas?.length || 0})
          </h3>
          <span className="text-xs text-gray-500">Model: Gemini AI</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {(data?.nextContentIdeas || []).map((idea, idx) => (
            <div
              key={idx}
              className="bg-white border border-gray-200 rounded p-5 shadow shadow-gray-200 flex flex-col justify-between space-y-4 hover:border-[#8B6914] transition-all"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      idea.priority === "Tinggi"
                        ? "bg-rose-100 text-rose-700 border border-rose-200"
                        : idea.priority === "Sedang"
                        ? "bg-amber-100 text-amber-800 border border-amber-200"
                        : "bg-blue-100 text-blue-700 border border-blue-200"
                    }`}
                  >
                    Prioritas {idea.priority}
                  </span>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-700">
                    <RiVideoLine size={14} className="text-[#8B6914]" />
                    <span>{idea.recommendedFormat}</span>
                  </div>
                </div>

                <h4 className="text-sm font-bold text-gray-900 leading-snug">
                  {idea.title}
                </h4>

                {idea.hook && (
                  <div className="p-3 rounded bg-amber-50/70 border border-amber-200/80 space-y-1">
                    <span className="text-[11px] font-bold text-[#8B6914] block">
                      Hook 3 Detik Pertama (Penahan Scroll):
                    </span>
                    <p className="text-xs text-gray-800 italic leading-relaxed">
                      "{idea.hook}"
                    </p>
                  </div>
                )}

                {idea.visualDirection && (
                  <div className="p-3 rounded bg-gray-50 border border-gray-200 space-y-1">
                    <span className="text-[11px] font-bold text-gray-800 block">
                      Arahan Visual &amp; Syuting Proyek:
                    </span>
                    <p className="text-xs text-gray-700 leading-relaxed">
                      {idea.visualDirection}
                    </p>
                  </div>
                )}

                {idea.callToAction && (
                  <div className="p-2.5 rounded bg-blue-50/60 border border-blue-200/60 space-y-0.5">
                    <span className="text-[10px] font-bold text-blue-700 block">
                      Pemantik Komentar (Call to Action):
                    </span>
                    <p className="text-xs text-blue-900 font-medium leading-relaxed">
                      "{idea.callToAction}"
                    </p>
                  </div>
                )}

                <div className="pt-1 space-y-1">
                  <p className="text-xs text-gray-600 leading-relaxed">
                    <strong className="text-gray-800">Rasional Data: </strong>
                    {idea.rationale}
                  </p>
                  {idea.referencePostUrl && (
                    <a
                      href={idea.referencePostUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-[#8B6914] hover:underline font-semibold pt-0.5"
                    >
                      <span>Lihat Postingan Acuan Riil</span>
                      <RiExternalLinkLine size={13} />
                    </a>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="flex items-center gap-1.5 text-xs text-gray-600">
                  <RiCalendarEventLine size={14} className="text-[#8B6914]" />
                  <span>Jadwal Terbit: <strong className="text-gray-900">{idea.suggestedDay}</strong></span>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopyIdea(idea, idx)}
                  className="inline-flex items-center justify-center gap-1.5 py-1.5 px-3 border border-gray-300 hover:bg-gray-50 text-gray-700 rounded text-xs font-semibold cursor-pointer transition-colors"
                >
                  {copiedIndex === idx ? (
                    <>
                      <RiCheckLine size={14} className="text-emerald-600" />
                      <span className="text-emerald-600">Brief Tersalin!</span>
                    </>
                  ) : (
                    <>
                      <RiFileCopyLine size={14} />
                      <span>Salin Brief Produksi</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  )}
</div>
  );
};
