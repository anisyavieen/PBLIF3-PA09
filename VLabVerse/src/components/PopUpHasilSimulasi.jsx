import { useEffect, useState } from "react";

// Isi dan urutan baris pada file CSV
const BARIS_CSV = [
  ["Laju bakar", "lajuBakar"],
  ["Waktu pembakaran", "waktuPembakaran"],
  ["Progres pembakaran", "progresPembakaran"],
  ["Koefisien laju bakar (a)", "koefisien"],
  ["Eksponen tekanan (n)", "eksponenTekanan"],
  ["Tekanan ruang bakar (Pc)", "tekanan"],
  ["Tebal propelan (Wb)", "tebalPropelan"],
  ["Rumus", "rumus"],
];

// "9,35 mm/s" -> ["9,35", "mm/s"]
const pisahSatuan = (teks) => {
  const text = String(teks ?? "-");
  const i = text.lastIndexOf(" ");
  return i === -1 ? [text, ""] : [text.slice(0, i), text.slice(i + 1)];
};

// "100,0%" -> 100 (untuk lebar progress bar)
const keAngka = (teks) => {
  const angka = parseFloat(String(teks ?? "").replace(",", "."));
  return Number.isFinite(angka) ? Math.min(100, Math.max(0, angka)) : 0;
};

function PopUpHasilSimulasi({ open, onClose, hasilSimulasi }) {
  const [loading, setLoading] = useState(false);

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
  const [lajuAngka, lajuSatuan] = pisahSatuan(h.lajuBakar);
  const [waktuAngka, waktuSatuan] = pisahSatuan(h.waktuPembakaran);
  const progres = keAngka(h.progresPembakaran);

  // Mengunduh hasil simulasi dalam format CSV
  const handleDownloadCSV = () => {
    if (loading) return;

    setLoading(true);

    const csvContent = [
      ["Parameter", "Hasil"],
      ...BARIS_CSV.map(([label, key]) => [label, h[key] ?? "-"]),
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

  const parameter = [
    { label: "Koefisien (a)", nilai: h.koefisien },
    { label: "Eksponen tekanan (n)", nilai: h.eksponenTekanan },
    { label: "Tekanan ruang bakar (Pc)", nilai: h.tekanan },
    { label: "Tebal propelan (Wb)", nilai: h.tebalPropelan },
  ];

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
          aria-label="Tutup"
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
          >
            Simulasi Selesai
          </h2>
          <div className="mt-2 h-1 w-10 rounded-full bg-orange-500" />
          <p className="mt-3 text-sm text-slate-500">
            Berikut hasil perhitungan simulasi laju bakar propelan Anda.
          </p>
        </div>

        {/* Hasil utama */}
        <div className="mt-6 rounded-2xl bg-linear-to-br from-[#0a1f47] to-blue-700 p-5 text-white shadow-lg shadow-blue-200">
          <p className="text-xs font-semibold tracking-wider text-blue-200 uppercase">
            Laju bakar
          </p>
          <p className="mt-1 flex items-baseline gap-2">
            <span className="text-4xl font-bold tabular-nums sm:text-5xl">
              {lajuAngka}
            </span>
            <span className="text-base font-medium text-blue-100">
              {lajuSatuan}
            </span>
          </p>
          {h.rumus && (
            <p className="mt-3 rounded-lg bg-white/10 px-3 py-2 font-mono text-xs break-words text-blue-50">
              {h.rumus}
            </p>
          )}
        </div>

        {/* Waktu dan progres */}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-blue-100 bg-white p-4">
            <p className="text-xs font-semibold text-slate-500">
              Waktu pembakaran
            </p>
            <p className="mt-1 flex items-baseline gap-1">
              <span className="text-2xl font-bold text-blue-950 tabular-nums">
                {waktuAngka}
              </span>
              <span className="text-sm text-slate-500">{waktuSatuan}</span>
            </p>
          </div>

          <div className="rounded-2xl border border-blue-100 bg-white p-4">
            <p className="text-xs font-semibold text-slate-500">
              Progres pembakaran
            </p>
            <p className="mt-1 text-2xl font-bold text-blue-950 tabular-nums">
              {h.progresPembakaran ?? "-"}
            </p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-blue-100">
              <div
                className="h-full rounded-full bg-linear-to-r from-amber-400 to-red-500"
                style={{ width: `${progres}%` }}
              />
            </div>
          </div>
        </div>

        {/* Parameter yang dipakai */}
        <h3 className="mt-6 mb-3 text-sm font-bold text-blue-950">
          Parameter yang digunakan
        </h3>
        <div className="grid grid-cols-2 gap-3">
          {parameter.map(({ label, nilai }) => (
            <div
              key={label}
              className="rounded-xl border border-blue-100 bg-blue-50/60 px-4 py-3"
            >
              <p className="text-xs text-slate-500">{label}</p>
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
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={handleDownloadCSV}
            disabled={loading}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-orange-500 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600 disabled:cursor-wait disabled:opacity-70"
          >
            {loading ? (
              <>
                <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                Menyiapkan file...
              </>
            ) : (
              <>
                <span aria-hidden="true">↓</span>
                Unduh CSV
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default PopUpHasilSimulasi;