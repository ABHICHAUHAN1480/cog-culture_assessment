import { useRef, useState } from 'react'
import * as pdfjsLib from 'pdfjs-dist'
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker?url'
import axios from 'axios'

import PDFUploadSection from './components/PDFUploadSection'
import ResultsDisplay from './components/ResultsDisplay'
import LoadingSpinner from './components/LoadingSpinner'
import { Icon } from './components/Icons'

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker

function App() {
  const [extractedText, setExtractedText] = useState('')
  const [fileName, setFileName] = useState('')
  const [documentStats, setDocumentStats] = useState(null)
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState(null)
  const [error, setError] = useState('')
  const fileInputRef = useRef(null)

  const extractTextFromPDF = async (file) => {
    try {
      const arrayBuffer = await file.arrayBuffer()
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
      let text = ''

      for (let i = 1; i <= pdf.numPages; i += 1) {
        const page = await pdf.getPage(i)
        const textContent = await page.getTextContent()
        const pageText = textContent.items.map((item) => item.str).join(' ')
        text += `${pageText}\n`
      }

      return {
        text: text.trim(),
        pageCount: pdf.numPages,
      }
    } catch (err) {
      throw new Error(`Failed to extract text from PDF: ${err.message}`, { cause: err })
    }
  }

  const handlePDFUpload = async (file) => {
    if (!file) return

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setError('Please choose a PDF file.')
      return
    }

    setError('')
    setLoading(true)
    setResults(null)

    try {
      const { text, pageCount } = await extractTextFromPDF(file)
      setExtractedText(text)
      setFileName(file.name)
      setDocumentStats({
        pageCount,
        wordCount: text ? text.split(/\s+/).filter(Boolean).length : 0,
        characterCount: text.length,
      })
      if (fileInputRef.current) fileInputRef.current.value = ''
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleFactCheck = async () => {
    if (!extractedText.trim()) {
      setError('Please upload a PDF first.')
      return
    }

    setLoading(true)
    setError('')

    try {
      const payload = {
        documentId: `doc_${Date.now()}`,
        fileName: fileName || 'document.pdf',
        uploadedAt: new Date().toISOString(),
        text: extractedText,
      }

      const response = await axios.post(
        'https://abhishek1480.app.n8n.cloud/webhook/5d37cc73-0a60-4da7-b0df-a330b4b638a1',
        payload,
        {
          headers: {
            'Content-Type': 'application/json',
          },
        },
      )

      setResults(response.data)
    } catch (err) {
      setError(`Fact-check failed: ${err.response?.data?.error || err.message}`)
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setExtractedText('')
    setFileName('')
    setDocumentStats(null)
    setResults(null)
    setError('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  return (
    <div className="min-h-screen bg-[#f6f7fb] text-slate-950">
      <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-6 border-b border-slate-200 pb-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-sm font-medium text-teal-800">
              <Icon name="shield" className="h-4 w-4" />
              AI-assisted document verification
            </div>
            <h1 className="text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
              Fact-Check Truth Layer
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
              Upload a PDF, extract its claims, and review evidence-backed accuracy results in one focused workspace.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 rounded-lg border border-slate-200 bg-white p-2 shadow-sm">
            {['Upload', 'Extract', 'Verify'].map((step, index) => (
              <div
                key={step}
                className={`rounded-md px-3 py-2 text-center text-xs font-semibold sm:min-w-24 ${
                  (index === 0 && !extractedText) ||
                  (index === 1 && extractedText && !results) ||
                  (index === 2 && results)
                    ? 'bg-slate-950 text-white'
                    : 'text-slate-500'
                }`}
              >
                {step}
              </div>
            ))}
          </div>
        </header>

        <main className="flex-1 py-8">
          {error && (
            <div className="mb-6 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
              <Icon name="alert" className="mt-0.5 h-5 w-5 flex-shrink-0" />
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}

          {!results ? (
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
              <section className="space-y-6">
                <PDFUploadSection
                  loading={loading}
                  onFileUpload={handlePDFUpload}
                  fileInputRef={fileInputRef}
                  fileName={fileName}
                  extractedText={extractedText}
                  documentStats={documentStats}
                />

                {extractedText && (
                  <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
                    <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <h2 className="text-lg font-semibold text-slate-950">Extracted Text Preview</h2>
                        <p className="text-sm text-slate-500">
                          Review the extracted content before sending it for verification.
                        </p>
                      </div>
                      <div className="text-sm font-medium text-slate-500">
                        {(documentStats?.characterCount || 0).toLocaleString()} characters
                      </div>
                    </div>
                    <div className="max-h-72 overflow-y-auto p-5 text-sm leading-6 text-slate-700">
                      {extractedText}
                    </div>
                  </div>
                )}
              </section>

              <aside className="h-fit rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="text-base font-semibold text-slate-950">Verification Queue</h2>
                <div className="mt-4 space-y-3 text-sm text-slate-600">
                  <div className="flex items-center justify-between gap-4">
                    <span>Document</span>
                    <span className="max-w-44 truncate font-medium text-slate-950">
                      {fileName || 'No PDF selected'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Pages</span>
                    <span className="font-medium text-slate-950">{documentStats?.pageCount || 0}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Words extracted</span>
                    <span className="font-medium text-slate-950">
                      {(documentStats?.wordCount || 0).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-3">
                  <button
                    onClick={handleFactCheck}
                    disabled={loading || !extractedText}
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-slate-950 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
                  >
                    {loading ? (
                      <>
                        <Icon name="loader" className="h-4 w-4 animate-spin" />
                        Processing
                      </>
                    ) : (
                      <>
                        Start Fact-Check
                        <Icon name="arrowRight" className="h-4 w-4" />
                      </>
                    )}
                  </button>
                  <button
                    onClick={handleReset}
                    disabled={loading || (!extractedText && !fileName)}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-300 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Icon name="refresh" className="h-4 w-4" />
                    Reset
                  </button>
                </div>

                {loading && (
                  <div className="mt-6 border-t border-slate-200 pt-6">
                    <LoadingSpinner />
                  </div>
                )}
              </aside>
            </div>
          ) : (
            <ResultsDisplay results={results} onReset={handleReset} />
          )}
        </main>

        <footer className="border-t border-slate-200 py-4 text-xs text-slate-500">
          Results are generated from extracted PDF text and should be reviewed before publication or reuse.
        </footer>
      </div>
    </div>
  )
}

export default App
