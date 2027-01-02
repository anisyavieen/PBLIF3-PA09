import { useEffect, useState } from "react";

// "100,0%" -> 100 (untuk lebar progress bar)
const keAngka = (teks) => {
  const angka = parseFloat(String(teks ?? "").replace(",", "."));
  return Number.isFinite(angka) ? Math.min(100, Math.max(0, angka)) : 0;
};

import { useBahasa } from '../i18n/BahasaContext.jsx'

function PopUpHasilSimulasi({ open, onClose, hasilSimulasi }) {
  const [loading, setLoading] = useState(false);
  const { t } = useBahasa();

  // Tutup dengan tombol Esc
  useEffect(() => {
    if (!open) return undefined;

    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || !hasilSimulasi) return null;

  const h = hasilSimulasi;
  const progres = keAngka(h.progresPembakaran);

  // Baris tabel "Parameter Pengujian" (juga dipakai untuk file CSV)
  const parameter = [
    { label: "Koefisien laju bakar (a)", nilai: h.koefisien },
    { label: "Eksponen tekanan (n)", nilai: h.eksponenTekanan },
    { label: "Tekanan (P)", nilai: h.tekanan },
  ];

  // Mengunduh hasil simulasi dalam format CSV
  const handleDownloadCSV = () => {
    if (loading) return;

    setLoading(true);

    const csvContent = [
      [t("Parameter"), t("Hasil")],
      [t("Laju bakar propelan"), h.lajuBakar ?? "-"],
      [t("Rumus"), h.rumus ?? "-"],
      [t("Progres pembakaran"), h.progresPembakaran ?? "-"],
      ...parameter.map(({ label, nilai }) => [t(label), nilai ?? "-"]),
    ]
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "Hasil_Simulasi_VLabVerse.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => {
      URL.revokeObjectURL(url);
      setLoading(false);
    }, 1000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-blue-950/60 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="judul-hasil-simulasi"
        className="relative my-auto w-full max-w-lg rounded-3xl bg-white p-6 font-sans text-slate-600 shadow-2xl shadow-blue-950/30 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          aria-label={t('Tutup')}
          onClick={onClose}
          className="absolute top-4 right-4 flex size-9 cursor-pointer items-center justify-center rounded-full text-2xl leading-none text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
        >
          &times;
        </button>

        {/* Judul */}
        <div className="flex flex-col items-center text-center">
          <div className="flex size-14 items-center justify-center rounded-full bg-emerald-100 text-2xl font-bold text-emerald-600">
            ✓
          </div>
          <h2
            id="judul-hasil-simulasi"
            className="mt-4 text-2xl font-bold text-blue-950"
          >{t('Simulasi Selesai')}</h2>
          <div className="mt-2 h-1 w-10 rounded-full bg-orange-500" />
          <p className="mt-3 text-sm text-slate-500">{t('Berikut hasil perhitungan simulasi laju bakar propelan Anda.')}</p>
        </div>

        {/* Hasil utama */}
        <div className="mt-6 rounded-2xl bg-linear-to-br from-[#0a1f47] to-blue-700 p-5 text-white shadow-lg shadow-blue-200">
          <p className="text-xs font-semibold tracking-wider text-blue-200 uppercase">{t('Laju Bakar Propelan')}</p>
          <p className="mt-1 text-4xl font-bold tabular-nums sm:text-5xl">
            {h.lajuBakar ?? "-"}
          </p>
          <p className="mt-1 text-xs text-blue-100">{t('Satuan sesuai kalibrasi koefisien a')}</p>
          {h.rumus && (
            <p className="mt-3 rounded-lg bg-white/10 px-3 py-2 font-mono text-xs break-words text-blue-50">
              {h.rumus}
            </p>
          )}
        </div>

        {/* Progres pembakaran */}
        <div className="mt-4 rounded-2xl border border-blue-100 bg-white p-4">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-xs font-semibold text-slate-500">{t('Progres pembakaran')}</p>
            <p className="text-lg font-bold text-blue-950 tabular-nums">
              {h.progresPembakaran ?? "-"}
            </p>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-blue-100">
            <div
              className="h-full rounded-full bg-linear-to-r from-amber-400 to-red-500"
              style={{ width: `${progres}%` }}
            />
          </div>
        </div>

        {/* Parameter yang dipakai */}
        <h3 className="mt-6 mb-3 text-sm font-bold text-blue-950">{t('Parameter Pengujian')}</h3>
        <div className="grid gap-3 sm:grid-cols-3">
          {parameter.map(({ label, nilai }) => (
            <div
              key={label}
              className="rounded-xl border border-blue-100 bg-blue-50/60 px-4 py-3"
            >
              <p className="text-xs text-slate-500">{t(label)}</p>
              <p className="mt-0.5 font-bold text-blue-950 tabular-nums">
                {nilai ?? "-"}
              </p>
            </div>
          ))}
        </div>

        {/* Tombol */}
        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full border border-slate-300 bg-white px-6 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >{t('Tutup')}</button>
          <button
            type="button"
            onClick={handleDownloadCSV}
            disabled={loading}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-orange-500 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600 disabled:cursor-wait disabled:opacity-70"
          >
            {loading ? (
              <>
                <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                {t('Menyiapkan file...')}
              </>
            ) : (
              <>
                <span aria-hidden="true">↓</span>
                {t('Unduh CSV')}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default PopUpHasilSimulasi;