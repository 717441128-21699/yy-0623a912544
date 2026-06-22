import type { ProjectMappingItem, ScriptCardItem } from '@/types';

export const projectMappings: ProjectMappingItem[] = [
  {
    productType: '大分子',
    projects: ['轮廓固定', '下巴塑形', '鼻部塑形'],
    reasons: ['支撑力强，适合深层注射塑形', '硬度高，不易移位', '维持时间较长'],
  },
  {
    productType: '中分子',
    projects: ['鼻唇沟', '法令纹', '苹果肌'],
    reasons: ['适度支撑，适合中层填充', '触感自然，过渡平滑', '适用范围广'],
  },
  {
    productType: '小分子',
    projects: ['泪沟', '唇部', '细纹'],
    reasons: ['柔软细腻，适合浅层精细填充', '延展性好，效果自然', '适合面部精细部位'],
  },
  {
    productType: '交联型',
    projects: ['深层塑形', '轮廓固定', '鼻梁垫高'],
    reasons: ['交联度高，维持时间长', '稳定性好，不易扩散', '适合需要持久效果的项目'],
  },
  {
    productType: '非交联型',
    projects: ['水光', '浅层补水', '颈纹'],
    reasons: ['流动性好，适合大面积浅层', '补水效果明显', '恢复期短'],
  },
];

export const scriptCards: ScriptCardItem[] = [
  {
    id: '1',
    productType: '大分子',
    script: '这款产品支撑力出色，特别适合轮廓固定和下巴塑形需求，目前批次新鲜，效果稳定有保障。',
    complianceNote: '⚠️ 可主推但不能夸大功效，不可承诺永久效果，不可对比竞品贬低',
  },
  {
    id: '2',
    productType: '中分子',
    script: '这款产品质地适中，鼻唇沟和法令纹填充效果自然，苹果肌塑形也相当适合。',
    complianceNote: '⚠️ 可主推但不能夸大功效，效果因人而异，需说明维持周期',
  },
  {
    id: '3',
    productType: '小分子',
    script: '这款产品柔软细腻，泪沟和唇部填充效果自然精致，适合追求细节改善的顾客。',
    complianceNote: '⚠️ 可主推但不能夸大功效，浅层注射需提醒可能需要补打',
  },
  {
    id: '4',
    productType: '交联型',
    script: '这款交联产品维持时间长，深层塑形效果稳定，适合追求持久效果的顾客。',
    complianceNote: '⚠️ 可主推但不能夸大功效，不可保证具体维持时长，个体差异大',
  },
  {
    id: '5',
    productType: '非交联型',
    script: '这款产品补水效果明显，水光和浅层补水项目适用，恢复期短，适合初次体验顾客。',
    complianceNote: '⚠️ 可主推但不能夸大功效，需说明维持时间较短，需定期补打',
  },
];

export const productTypes = ['大分子', '中分子', '小分子', '交联型', '非交联型'];

export const handlingOptions = [
  { value: 'normal', label: '正常消耗' },
  { value: 'employee_purchase', label: '员工内购' },
  { value: 'old_customer_followup', label: '老客回访' },
  { value: 'combined_project', label: '联合项目' },
] as const;

export const statusOptions = [
  { value: 'dealt', label: '已成交' },
  { value: 'not_dealt', label: '未成交' },
] as const;
