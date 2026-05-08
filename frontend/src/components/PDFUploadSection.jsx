import { useState } from 'react'
import { Icon } from './Icons'

export default function PDFUploadSection({
  loading,
  onFileUpload,
  fileInputRef,
  fileName,
  extractedText,
  documentStats,
}) {
  const [isDragging, setIsDragging] = useState(false)

  const handleInputChange = (event) => {
    onFileUpload(event.target.files?.[0])
  }

  const handleDrop = (event) => {
    event.preventDefault()
    setIsDragging(false)
    if (loading) return
    onFileUpload(event.dataTransfer.files?.[0])
  }

  return (
    <div
      className={`rounded-lg border-2 border-dashed bg-white p-6 shadow-sm transition ${
        isDragging ? 'border-teal-500 bg-teal-50' : 'border-slate-300 hover:border-teal-400'
      }`}
      onDragEnter={(event) => {
        event.preventDefault()
        setIsDragging(true)
      }}
      onDragLeave={(event) => {
        event.preventDefault()
        setIsDragging(false)
      }}
      onDragOver={(event) => event.preventDefault()}
      onDrop={handleDrop}
    >
      <div className="flex min-h-72 flex-col items-center justify-center gap-5 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-slate-950 text-white shadow-sm">
          <Icon name={extractedText ? 'check' : 'upload'} className="h-8 w-8" />
        </div>

        <div>
          <h2 className="text-2xl font-semibold text-slate-950">
            {extractedText ? 'PDF ready for fact-checking' : 'Upload a PDF document'}
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-600">
            {extractedText
              ? 'The document text was extracted successfully. You can review the preview or start verification.'
              : 'Drag a PDF here or choose a file containing claims, research notes, or article drafts.'}
          </p>
        </div>

        <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-teal-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 focus-within:outline-none focus-within:ring-2 focus-within:ring-teal-400 focus-within:ring-offset-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleInputChange}
            disabled={loading}
            className="sr-only"
          />
          <Icon name="file" className="h-4 w-4" />
          {loading ? 'Extracting text' : extractedText ? 'Replace PDF' : 'Choose PDF'}
        </label>

        {extractedText && (
          <div className="grid w-full gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-left sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-emerald-950">{fileName}</p>
              <p className="mt-1 text-sm text-emerald-800">
                Extracted {(documentStats?.wordCount || 0).toLocaleString()} words from{' '}
                {documentStats?.pageCount || 0} pages.
              </p>
            </div>
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
              Ready
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
