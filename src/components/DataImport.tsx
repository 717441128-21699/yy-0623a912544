import { useState, useCallback, useRef } from 'react';
import { Upload, Check, X, ArrowRight } from 'lucide-react';
import { parseExcelFile, autoDetectMapping, mapRowsToData } from '@/utils/excelParser';
import { useStore, generateId, computeSuggestedDate } from '@/store/useStore';
import type { ColumnMapping, Batch } from '@/types';

const FIELDS: { key: keyof ColumnMapping; label: string }[] = [
  { key: 'brand', label: '品牌' },
  { key: 'spec', label: '规格' },
  { key: 'batchNo', label: '批号' },
  { key: 'quantity', label: '数量' },
  { key: 'expiryDate', label: '到期日' },
  { key: 'purchasePrice', label: '进价' },
  { key: 'productType', label: '产品类型' },
];

type Step = 'drop' | 'mapping' | 'preview';

export default function DataImport() {
  const [step, setStep] = useState<Step>('drop');
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState('');
  const [localMapping, setLocalMapping] = useState<ColumnMapping | null>(null);
  const [parsedRows, setParsedRows] = useState<ReturnType<typeof mapRowsToData>>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    addBatches, setExcelData, setColumnMapping, clearExcelData,
    excelHeaders, excelRawRows, columnMapping, clearBatches, batches,
  } = useStore();

  const headers = excelHeaders;
  const mapping = localMapping ?? columnMapping;

  const handleFile = useCallback(async (file: File) => {
    setError('');
    if (!file.name.match(/\.xlsx?$/i)) {
      setError('请上传 .xlsx 或 .xls 文件');
      return;
    }
    try {
      const { headers: h, rows } = await parseExcelFile(file);
      const detected = autoDetectMapping(h);
      setExcelData(h, rows);
      setColumnMapping(detected);
      setLocalMapping(detected);
      setStep('mapping');
    } catch (e) {
      setError((e as Error).message);
    }
  }, [setExcelData, setColumnMapping]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const onFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const updateMapping = (key: keyof ColumnMapping, idx: number) => {
    if (!localMapping) return;
    setLocalMapping({ ...localMapping, [key]: idx });
  };

  const handleMapConfirm = () => {
    if (!localMapping || !headers.length) return;
    setColumnMapping(localMapping);
    const rows = mapRowsToData(excelRawRows, headers, localMapping);
    setParsedRows(rows);
    setStep('preview');
  };

  const handleImport = () => {
    const batches: Batch[] = parsedRows.map((r) => ({
      id: generateId(),
      brand: r.brand,
      spec: r.spec,
      batchNo: r.batchNo,
      quantity: r.quantity,
      remaining: r.quantity,
      expiryDate: r.expiryDate,
      suggestedDate: computeSuggestedDate(r.expiryDate),
      purchasePrice: r.purchasePrice,
      productType: r.productType,
    }));
    addBatches(batches);
    handleReset();
  };

  const handleReset = () => {
    clearExcelData();
    setLocalMapping(null);
    setParsedRows([]);
    setStep('drop');
    setError('');
  };

  return (
    <div>
      {step === 'drop' && (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
            dragOver
              ? 'border-brand-500 bg-brand-50'
              : 'border-warm-200 hover:border-brand-400 bg-warm-50'
          }`}
        >
          <Upload size={32} className={`mx-auto mb-3 ${dragOver ? 'text-brand-500' : 'text-warm-400'}`} />
          <p className="text-sm text-warm-800 font-medium">拖放 Excel 文件至此处</p>
          <p className="text-xs text-warm-500 mt-1">或点击选择文件（.xlsx / .xls）</p>
          <input ref={fileInputRef} type="file" accept=".xlsx,.xls" onChange={onFileSelect} className="hidden" />
        </div>
      )}

      {step === 'mapping' && mapping && (
        <div>
          <p className="text-xs text-warm-800 mb-3 font-medium">列映射 — 请确认每列对应的字段</p>
          <div className="grid grid-cols-2 gap-2">
            {FIELDS.map(({ key, label }) => (
              <div key={key} className="flex items-center gap-2">
                <span className="text-xs text-warm-800 w-16 shrink-0">{label}</span>
                <ArrowRight size={12} className="text-warm-300 shrink-0" />
                <select
                  value={mapping[key]}
                  onChange={(e) => updateMapping(key, Number(e.target.value))}
                  className="flex-1 text-xs border border-warm-200 rounded px-2 py-1 bg-white focus:outline-none focus:border-brand-500"
                >
                  <option value={-1}>— 未映射 —</option>
                  {headers.map((h, i) => (
                    <option key={i} value={i}>{h}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={handleMapConfirm} className="flex items-center gap-1 text-xs px-4 py-1.5 bg-brand-500 text-white rounded hover:bg-brand-600 transition-colors">
              <Check size={14} /> 确认映射
            </button>
            <button onClick={handleReset} className="flex items-center gap-1 text-xs px-4 py-1.5 border border-warm-200 text-warm-800 rounded hover:bg-warm-100 transition-colors">
              <X size={14} /> 取消
            </button>
          </div>
        </div>
      )}

      {step === 'preview' && (
        <div>
          <p className="text-xs text-warm-800 mb-2 font-medium">预览数据（{parsedRows.length} 条）</p>
          <div className="max-h-52 overflow-auto scrollbar-thin border border-warm-200 rounded">
            <table className="w-full text-xs">
              <thead className="bg-warm-100 sticky top-0">
                <tr>
                  {FIELDS.map(({ label }) => (
                    <th key={label} className="px-2 py-1.5 text-left text-warm-800 font-medium whitespace-nowrap">{label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {parsedRows.map((row, i) => (
                  <tr key={i} className="border-t border-warm-100">
                    <td className="px-2 py-1">{row.brand}</td>
                    <td className="px-2 py-1">{row.spec}</td>
                    <td className="px-2 py-1">{row.batchNo}</td>
                    <td className="px-2 py-1">{row.quantity}</td>
                    <td className="px-2 py-1">{row.expiryDate}</td>
                    <td className="px-2 py-1">{row.purchasePrice}</td>
                    <td className="px-2 py-1">{row.productType}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={handleImport} className="flex items-center gap-1 text-xs px-4 py-1.5 bg-brand-500 text-white rounded hover:bg-brand-600 transition-colors">
              <Check size={14} /> 确认导入
            </button>
            <button onClick={() => setStep('mapping')} className="flex items-center gap-1 text-xs px-4 py-1.5 border border-warm-200 text-warm-800 rounded hover:bg-warm-100 transition-colors">
              返回修改映射
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="mt-3 flex items-center gap-2 text-xs text-coral-500 bg-coral-50 border border-coral-200 rounded px-3 py-2">
          <X size={14} />
          {error}
        </div>
      )}

      {batches.length > 0 && step === 'drop' && (
        <button
          onClick={clearBatches}
          className="mt-3 flex items-center gap-1 text-xs text-coral-500 hover:text-coral-600 transition-colors"
        >
          <X size={12} /> 清空已导入数据
        </button>
      )}
    </div>
  );
}
