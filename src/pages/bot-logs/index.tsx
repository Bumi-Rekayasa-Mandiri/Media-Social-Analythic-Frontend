import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  RiWhatsappLine,
  RiRobotLine,
  RiUserLine,
  RiTimeLine,
  RiCheckboxCircleLine,
  RiAlertLine,
} from "react-icons/ri";
import { PageHeaderOrganism } from "../../components/common/PageHeaderOrganism";
import { useAuth, API_URL } from "../../providers/auth";
import { useToast } from "../../components/common/Toast";

interface BotLog {
  id: string;
  sender: string;
  query: string;
  toolCalled: string;
  responseSummary: string;
  timestamp: string;
  status: string;
}

export const BotLogsPage: React.FC = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const { user, isAdmin, authFetch } = useAuth();
  const [logs, setLogs] = useState<BotLog[]>([]);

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

  useEffect(() => {
    if (!isAdmin) return;
    authFetch(`${API_URL}/bot/logs`)
      .then((r) => r.json())
      .then((res) => {
        if (res.data) setLogs(res.data);
      })
      .catch(() => {
        toast.error("Gagal mengambil log bot WhatsApp.", "Koneksi Gagal");
      });
  }, [isAdmin, authFetch]);

  if (!isAdmin) {
    return (
      <div className="space-y-4">
        <PageHeaderOrganism
          prefix="Asisten"
          title="WhatsApp Bot &amp; Audit Log"
          subtitle={`${timeStr} • ${dateStr} • Otoritas Khusus Administrator`}
          subtitleIcon={<RiTimeLine size={14} />}
          showBack={true}
          backPath="/dashboard"
        />

        <div className="bg-white rounded border border-gray-200 p-8 text-center shadow shadow-gray-200 max-w-lg mx-auto space-y-4">
          <div className="w-14 h-14 rounded bg-rose-50 text-rose-600 mx-auto flex items-center justify-center">
            <RiAlertLine size={28} />
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-900">Akses Dibatasi Khusus Administrator</h2>
            <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
              Anda saat ini masuk dengan peran <span className="font-bold text-gray-800 uppercase">{user?.role || "Pengguna"}</span>. Halaman log dan monitoring bot WhatsApp hanya dapat diakses oleh Administrator Sistem PT BRM.
            </p>
          </div>
          <button
            onClick={() => navigate("/dashboard")}
            className="px-4 py-2 bg-[#8B6914] text-white hover:bg-[#6B5010] rounded text-xs font-semibold cursor-pointer transition-colors"
          >
            Kembali ke Dashboard Utama
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <PageHeaderOrganism
        prefix="Asisten"
        title="WhatsApp Bot &amp; Audit Log"
        subtitle={`${timeStr} • ${dateStr} • Monitoring Interaksi n8n Agentic Tool Calling`}
        subtitleIcon={<RiTimeLine size={14} />}
        showBack={true}
        backPath="/dashboard"
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white border border-gray-200 rounded p-4 shadow shadow-gray-200 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500">Total Interaksi Diproses</p>
            <p className="text-xl font-bold text-gray-900 mt-1">{logs.length}</p>
          </div>
          <div className="w-9 h-9 rounded bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <RiWhatsappLine size={18} />
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded p-4 shadow shadow-gray-200 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500">Respon AI Berhasil</p>
            <p className="text-xl font-bold text-gray-900 mt-1">
              {logs.filter((l) => l.status === "Sukses").length}
            </p>
          </div>
          <div className="w-9 h-9 rounded bg-blue-50 text-blue-600 flex items-center justify-center">
            <RiCheckboxCircleLine size={18} />
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded p-4 shadow shadow-gray-200 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500">Tool Calling Dieksekusi</p>
            <p className="text-xl font-bold text-gray-900 mt-1">
              {logs.filter((l) => l.toolCalled !== "LangChain Conversational Agent").length}
            </p>
          </div>
          <div className="w-9 h-9 rounded bg-[#8B6914]/10 text-[#8B6914] flex items-center justify-center">
            <RiRobotLine size={18} />
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-gray-800">
          Riwayat Audit Chat &amp; Tool Calling n8n
        </h3>

        {logs.map((log) => (
          <div
            key={log.id}
            className="bg-white border border-gray-200 rounded p-4 shadow shadow-gray-200 space-y-3"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-2">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded bg-gray-100 flex items-center justify-center text-gray-600">
                  <RiUserLine size={13} />
                </div>
                <span className="text-xs font-bold text-gray-800">{log.sender}</span>
              </div>
              <span className="text-[11px] text-gray-400 font-mono">
                {new Date(log.timestamp).toLocaleString("id-ID")}
              </span>
            </div>

            <div className="text-xs text-gray-700 bg-gray-50 p-3 rounded border border-gray-200/60">
              <span className="font-semibold text-gray-900">Pesan Masuk: </span>
              {log.query}
            </div>

            <div className="flex items-start gap-2.5 text-xs text-gray-800 bg-emerald-50/60 p-3 rounded border border-emerald-200/70">
              <RiRobotLine className="text-emerald-600 shrink-0 mt-0.5" size={16} />
              <div className="space-y-1">
                <div className="text-[10px] font-bold text-emerald-800 uppercase tracking-wide">
                  Eksekusi Tool: {log.toolCalled}
                </div>
                <p className="text-gray-700 leading-relaxed">{log.responseSummary}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
