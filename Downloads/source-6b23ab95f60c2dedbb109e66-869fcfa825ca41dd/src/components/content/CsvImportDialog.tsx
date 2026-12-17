import { useRef, useState } from 'react'
import { AlertTriangle, Download, FileUp } from 'lucide-react'
import { Dialog, DialogContent, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useWorkspace } from '@/state/workspace'
import { useToast } from '@/components/ui/toast'
import { MAX_CSV_BYTES, downloadText, parseCsv, toCsv } from '@/lib/csv'
import { CSV_COLUMNS, mapCsvRows, type CsvRowResult } from '@/lib/post-schema'

export function CsvImportDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { campaigns, addPosts } = useWorkspace()
  const toast = useToast()
  const inputRef = useRef<HTMLInputElement>(null)
  const [fileName, setFileName] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [results, setResults] = useState<CsvRowResult[]>([])

  const resetState = () => {
    setFileName(null)
    setError(null)
    setResults([])
    if (inputRef.current) inputRef.current.value = ''
  }

  const onFile = async (file: File | undefined) => {
    resetState()
    if (!file) return
    setFileName(file.name)
    if (!/\.csv$/i.test(file.name) && file.type !== 'text/csv') return setError('Choose a .csv file.')
    if (file.size > MAX_CSV_BYTES) return setError('The file is larger than 2 MB. Split it into smaller files.')
    try {
      const rows = parseCsv(await file.text())
      if (rows.length < 2) return setError('The file has no data rows.')
      const { results, missing } = mapCsvRows(rows, campaigns)
      if (missing.length) return setError(`Missing required column${missing.length > 1 ? 's' : ''}: ${missing.join(', ')}.`)
      setResults(results)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The file could not be read.')
    }
  }

  const valid = results.filter((r) => r.ok)
  const invalid = results.filter((r) => !r.ok)
  const warned = results.filter((r) => r.ok && r.warnings.length)

  const doImport = () => {
    addPosts(valid.map((r) => r.post!))
    toast(`${valid.length} post${valid.length === 1 ? '' : 's'} imported`)
    resetState()
    onOpenChange(false)
  }

  const template = () =>
    downloadText(
      'echomind-posts-template.csv',
      toCsv([...CSV_COLUMNS], [['Retinol for beginners', 'How to start retinol without irritation.', 'Instagram', 'Reel', 'Educational', '2026-12-15', 'Holiday Gift Sets', 1200, 90, 140, 210, 24000, 33000]]),
    )

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o) resetState()
        onOpenChange(o)
      }}
    >
      <DialogContent title="Import posts from CSV" description="Required columns: title, platform, format, published_date, reach. Optional: caption, content_type, campaign, likes, comments, shares, saves, impressions.">
        <div className="space-y-4 px-5 py-4">
          <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-line-strong px-4 py-6 text-center hover:bg-muted/60">
            <FileUp className="size-5 text-ink-3" />
            <span className="text-[13px] font-medium text-ink">{fileName ?? 'Choose a CSV file'}</span>
            <span className="text-xs text-ink-2">Up to 2 MB and 2,000 rows. Files are parsed in your browser.</span>
            <input ref={inputRef} type="file" accept=".csv,text/csv" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
          </label>
          <button onClick={template} className="inline-flex items-center gap-1 text-xs text-accent hover:underline">
            <Download className="size-3.5" /> Download template
          </button>

          {error && (
            <p className="flex items-start gap-2 rounded-md bg-error-soft px-3 py-2 text-[13px] text-error" role="alert">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" /> {error}
            </p>
          )}

          {results.length > 0 && (
            <div className="rounded-md border border-line">
              <div className="flex flex-wrap gap-2 border-b border-line px-3 py-2 text-xs">
                <Badge tone="success">{valid.length} ready</Badge>
                {invalid.length > 0 && <Badge tone="error">{invalid.length} with errors</Badge>}
                {warned.length > 0 && <Badge tone="warning">{warned.length} with warnings</Badge>}
              </div>
              {(invalid.length > 0 || warned.length > 0) && (
                <ul className="max-h-40 divide-y divide-line overflow-y-auto text-xs">
                  {[...invalid, ...warned].slice(0, 50).map((r) => (
                    <li key={r.line} className="px-3 py-1.5">
                      <span className="font-medium text-ink">Row {r.line}:</span>{' '}
                      <span className={r.ok ? 'text-warning' : 'text-error'}>{[...r.errors, ...r.warnings].join('; ')}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
        <DialogFooter>
          <Button onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button variant="primary" disabled={valid.length === 0} onClick={doImport}>
            Import {valid.length > 0 ? `${valid.length} post${valid.length === 1 ? '' : 's'}` : ''}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
