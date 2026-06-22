import type { Batch, ConsumptionRecord } from '@/types';

export function exportActionList(
  batches: Batch[],
  records: ConsumptionRecord[],
  hidePrice: boolean
): void {
  const BOM = '\uFEFF';
  const header = hidePrice
    ? '品牌,规格,批号,产品类型,剩余数量,到期日,建议消耗日,紧急程度,消耗进度\n'
    : '品牌,规格,批号,产品类型,剩余数量,到期日,建议消耗日,进价,紧急程度,消耗进度\n';

  const rows = batches.map((b) => {
    const daysLeft = Math.ceil(
      (new Date(b.suggestedDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
    );
    const urgency =
      daysLeft <= 7 ? '紧急' : daysLeft <= 30 ? '警告' : daysLeft <= 60 ? '注意' : '安全';
    const consumed = b.quantity - b.remaining;
    const progress = b.quantity > 0 ? `${consumed}/${b.quantity}` : '0/0';
    const base = `${b.brand},${b.spec},${b.batchNo},${b.productType},${b.remaining},${b.expiryDate},${b.suggestedDate}`;
    const pricePart = hidePrice ? '' : `,${b.purchasePrice}`;
    return `${base}${pricePart},${urgency},${progress}`;
  });

  let recordSection = '\n\n消耗记录\n';
  recordSection += '批号,顾客,预约日期,状态,未成交原因,处理方式\n';
  records.forEach((r) => {
    const batch = batches.find((b) => b.id === r.batchId);
    const statusLabel = r.status === 'dealt' ? '已成交' : '未成交';
    const handlingMap: Record<string, string> = {
      normal: '正常消耗',
      employee_purchase: '员工内购',
      old_customer_followup: '老客回访',
      combined_project: '联合项目',
    };
    recordSection += `${batch?.batchNo || ''},${r.customerName},${r.appointmentDate},${statusLabel},${r.failReason},${handlingMap[r.handling] || ''}\n`;
  });

  const csv = BOM + header + rows.join('\n') + recordSection;
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `玻尿酸效期行动清单_${new Date().toISOString().split('T')[0]}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
