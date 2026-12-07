import { useMemo } from 'react'
import { ImageOff, X } from 'lucide-react'

export default function PhotoSlotUploader({ slotDef, file, existingUrl, onChange }) {
  const Icon = slotDef.icon
  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : existingUrl), [file, existingUrl])

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200">
      <div className="relative aspect-[4/3] bg-slate-50">
        {previewUrl ? (
          <img src={previewUrl} alt={slotDef.label} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-slate-300">
            <ImageOff className="h-6 w-6" strokeWidth={1.5} />
          </div>
        )}

        {file && (
          <button
            type="button"
            onClick={() => onChange(null)}
            aria-label="Remove selected photo"
            className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-md bg-white/90 text-cobalt-700 shadow-sm hover:bg-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <label className="flex cursor-pointer flex-col gap-1 p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-xs font-bold text-ink">
            <Icon className="h-3.5 w-3.5 text-cobalt-400" />
            {slotDef.slot}. {slotDef.label}
          </span>
          <span
            className={`shrink-0 rounded-md px-2 py-0.5 text-[10px] font-semibold ${
              slotDef.required ? 'bg-cobalt-100 text-cobalt-800' : 'bg-slate-100 text-slate-500'
            }`}
          >
            {slotDef.required ? 'Required' : 'Optional'}
          </span>
        </div>
        <p className="text-[11px] leading-snug text-slate-500">{slotDef.guidance}</p>
        <span className="mt-1 text-[11px] font-semibold text-cobalt-600 underline">
          {previewUrl ? 'Replace photo' : 'Choose photo'}
        </span>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => onChange(e.target.files?.[0] ?? null)}
        />
      </label>
    </div>
  )
}
