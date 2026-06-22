import * as XLSX from 'xlsx';
import type { ColumnMapping } from '@/types';

interface RawRow {
  [key: string]: string | number | undefined;
}

export function parseExcelFile(file: File): Promise<{ headers: string[]; rows: RawRow[] }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json<RawRow>(worksheet, { defval: '' });
        if (jsonData.length === 0) {
          reject(new Error('Excel 文件为空'));
          return;
        }
        const headers = Object.keys(jsonData[0]);
        resolve({ headers, rows: jsonData });
      } catch (err) {
        reject(new Error('Excel 解析失败：' + (err as Error).message));
      }
    };
    reader.onerror = () => reject(new Error('文件读取失败'));
    reader.readAsArrayBuffer(file);
  });
}

function guessColumnIndex(headers: string[], keywords: string[]): number {
  for (const kw of keywords) {
    const idx = headers.findIndex((h) => h.includes(kw));
    if (idx !== -1) return idx;
  }
  return -1;
}

export function autoDetectMapping(headers: string[]): ColumnMapping {
  return {
    brand: guessColumnIndex(headers, ['品牌', 'brand', '品名', '名称']),
    spec: guessColumnIndex(headers, ['规格', 'spec', '型号', '容量', 'ml']),
    batchNo: guessColumnIndex(headers, ['批号', 'batch', '批次号', '生产批号']),
    quantity: guessColumnIndex(headers, ['数量', 'quantity', '库存', 'qty', '支数']),
    expiryDate: guessColumnIndex(headers, ['到期', '效期', 'expiry', '过期', '有效期', '失效']),
    purchasePrice: guessColumnIndex(headers, ['进价', '价格', 'price', '成本', '采购价']),
    productType: guessColumnIndex(headers, ['类型', '产品类型', 'type', '分子', '分类']),
  };
}

export function mapRowsToData(
  rows: RawRow[],
  headers: string[],
  mapping: ColumnMapping
): { brand: string; spec: string; batchNo: string; quantity: number; expiryDate: string; purchasePrice: number; productType: string }[] {
  return rows.map((row) => {
    const headerKeys = Object.keys(row);
    const getVal = (colIdx: number): string | number => {
      if (colIdx === -1) return '';
      const key = headerKeys[colIdx];
      return row[key] ?? '';
    };
    const brand = String(getVal(mapping.brand));
    const spec = String(getVal(mapping.spec));
    const batchNo = String(getVal(mapping.batchNo));
    const rawQty = getVal(mapping.quantity);
    const quantity = typeof rawQty === 'number' ? rawQty : parseInt(String(rawQty).replace(/[^\d]/g, ''), 10) || 0;
    const rawDate = getVal(mapping.expiryDate);
    let expiryDate = '';
    if (typeof rawDate === 'number') {
      const d = XLSX.SSF.parse_date_code(rawDate);
      if (d) {
        expiryDate = `${d.y}-${String(d.m).padStart(2, '0')}-${String(d.d).padStart(2, '0')}`;
      }
    } else {
      const parsed = new Date(String(rawDate));
      if (!isNaN(parsed.getTime())) {
        expiryDate = parsed.toISOString().split('T')[0];
      } else {
        expiryDate = String(rawDate);
      }
    }
    const rawPrice = getVal(mapping.purchasePrice);
    const purchasePrice = typeof rawPrice === 'number' ? rawPrice : parseFloat(String(rawPrice).replace(/[^\d.]/g, '')) || 0;
    const productType = String(getVal(mapping.productType));
    return { brand, spec, batchNo, quantity, expiryDate, purchasePrice, productType };
  }).filter((item) => item.brand || item.batchNo);
}
