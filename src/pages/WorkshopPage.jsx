import { useState } from 'react';
import {
  Building2,
  Coins,
  Image as ImageIcon,
  RotateCcw,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEFAULT_WORKSHOP_PROFILE } from '../data/initialSeed';
import { CURRENCIES } from '../utils/formatters';

export default function WorkshopPage() {
  const { workshop, saveWorkshopProfile, addToast } = useApp();
  const [form, setForm] = useState(workshop);

  const previewLogo = form.logoDataUrl || form.logoUrl;

  const updateBasePrice = (key, value) => {
    setForm((prev) => ({
      ...prev,
      basePrices: {
        ...prev.basePrices,
        [key]: Number(value) || 0,
      },
    }));
  };

  const handleLogoFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      addToast('La imagen del logo debe pesar menos de 1.5 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({
        ...prev,
        logoDataUrl: String(reader.result || ''),
        logoUrl: '',
      }));
      addToast('Logo cargado en memoria. Haz clic en Guardar cambios para aplicarlo.', 'info');
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveLogo = () => {
    setForm((prev) => ({ ...prev, logoDataUrl: '', logoUrl: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    saveWorkshopProfile(form);
  };

  const handleRestoreDefaults = () => {
    setForm(DEFAULT_WORKSHOP_PROFILE);
    saveWorkshopProfile(DEFAULT_WORKSHOP_PROFILE);
  };

  const priceFields = [
    { key: 'melamineSheet18', label: 'Plancha Melamina 18 mm', unit: 'por plancha' },
    { key: 'melamineSheet15', label: 'Plancha Melamina 15 mm', unit: 'por plancha' },
    { key: 'edgebandingPerMeter', label: 'Tapacanto (PVC / Melamínico)', unit: 'por metro lineal' },
    { key: 'cutServicePerSheet', label: 'Servicio de corte y enchapado', unit: 'por plancha' },
    { key: 'boardFootWood', label: 'Pie Tablar de Madera Sólida', unit: 'por PT' },
    { key: 'hingeUnit', label: 'Bisagra cazoleta 35 mm', unit: 'por unidad' },
    { key: 'slidePair', label: 'Correderas telescópicas', unit: 'por par' },
    { key: 'handleUnit', label: 'Tirador / Jalador estándar', unit: 'por unidad' },
    { key: 'finishingKit', label: 'Kit acabado (laca/sellador/lijas)', unit: 'referencia' },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-amber-600">
            Identidad comercial y costos locales
          </p>
          <h1 className="mt-0.5 font-display text-2xl font-extrabold text-[#0F172A] sm:text-3xl">
            Mi Taller
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Estos datos se imprimen automáticamente en todos tus PDFs y cargan
            los precios por defecto en el Cotizador.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleRestoreDefaults}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" />
            Restaurar valores base
          </button>
          <button
            id="btn-save-workshop"
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm shadow-amber-900/20 hover:bg-amber-700"
          >
            <Save className="h-4 w-4" />
            Guardar cambios
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Workshop Identity Card */}
        <section className="space-y-5 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs lg:col-span-5">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F172A] text-amber-400">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-[#0F172A]">
                Datos del Taller
              </h2>
              <p className="text-xs text-slate-500">
                Encabezado oficial de cotizaciones y manuales
              </p>
            </div>
          </div>

          {/* Logo Uploader + URL */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
            <label className="mb-2.5 block text-xs font-bold text-slate-700">
              Logotipo del taller (Base64 local o URL)
            </label>
            <div className="flex items-center gap-4">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5">
                {previewLogo ? (
                  <img
                    src={previewLogo}
                    alt="Logo del taller"
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <ImageIcon className="h-7 w-7 text-slate-300" />
                )}
              </div>
              <div className="flex-1 space-y-2">
                <div className="flex flex-wrap gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0F172A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800">
                    <Upload className="h-3.5 w-3.5 text-amber-400" />
                    Subir imagen
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleLogoFileChange}
                      className="hidden"
                    />
                  </label>
                  {previewLogo && (
                    <button
                      type="button"
                      onClick={handleRemoveLogo}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Quitar
                    </button>
                  )}
                </div>
                <input
                  type="url"
                  value={form.logoUrl}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      logoUrl: e.target.value,
                      logoDataUrl: '',
                    }))
                  }
                  placeholder="O pega una URL directa (https://...)"
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-[#0F172A] focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Nombre del taller *
              </label>
              <input
                id="workshop-name-input"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-medium text-[#0F172A] focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Teléfono / WhatsApp del taller
              </label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+51 987 654 321"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Dirección física
              </label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Av. Industrial 480, Parque Mueblero"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Moneda local predeterminada
              </label>
              <select
                value={form.currency}
                onChange={(e) => setForm({ ...form, currency: e.target.value })}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-[#0F172A] focus:border-amber-500 focus:outline-none"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.symbol}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Editable Base Prices Catalog */}
        <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs lg:col-span-7">
          <div className="mb-5 flex items-center gap-2.5 border-b border-slate-100 pb-3.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <Coins className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-[#0F172A]">
                Catálogo Editable de Precios Base ({form.currency})
              </h2>
              <p className="text-xs text-slate-500">
                Tarifas de referencia que el Cotizador carga automáticamente al
                iniciar o al importar un plano.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {priceFields.map((pf) => (
              <div
                key={pf.key}
                className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 transition-colors focus-within:border-amber-400 focus-within:bg-white"
              >
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor={`price-${pf.key}`}
                    className="text-xs font-bold text-[#0F172A]"
                  >
                    {pf.label}
                  </label>
                  <span className="text-[11px] text-slate-400">{pf.unit}</span>
                </div>
                <div className="relative mt-2">
                  <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-xs font-bold text-slate-400">
                    {form.currency}
                  </span>
                  <input
                    id={`price-${pf.key}`}
                    type="number"
                    min="0"
                    step="0.5"
                    value={form.basePrices[pf.key]}
                    onChange={(e) => updateBasePrice(pf.key, e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-12 text-sm font-bold text-[#0F172A] focus:border-amber-500 focus:outline-none"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </form>
  );
}
