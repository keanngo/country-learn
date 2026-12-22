import type { english } from './english'

export const chineseQuizTypes = {
  'Country by country': '逐个作答',
  'Name them all': '说出所有国家',
}

export const chinese: typeof english = {
  rotatePhone: '请将手机横过来',
  language: '语言',

  quizType: '测验类型',
  startQuiz: '开始测验',
  countriesInQuiz: '测验国家数',

  resetAll: '全部重置',
  continent: '大洲',
  world: '全世界',
  region: '地区',
  allRegions: '所有地区',
  population: '人口',
  minPopulation: '最少人口',
  maxPopulation: '最多人口',
  min: '最少',
  max: '最多',
  bestKnown: '知名度',
  bestKnownCountries: '最知名的国家',
  all: '全部 {{count}} 个',
  top: '前 {{count}} 名',
  countriesMatch: '{{count}} 个国家符合条件',

  showLabels: '显示国名',
  showCountryPanel: '显示国家信息',
  showHoverDuringQuiz: '测验时显示悬停信息',
  showNotes: '显示笔记',

  rightClickACountry: '右键点击国家进行标记',
  prioritise: '优先',
  learnt: '已学会',
  normal: '普通',

  addNote: '添加笔记',
  note: '笔记',
  save: '保存',
  discard: '放弃',
  edit: '编辑',
  remove: '删除',
  confirmRemoveNote: '删除这条笔记？',

  viewLearning: '查看学习记录',
  learning: '学习记录',
  export: '导出',
  import: '导入',
  copied: '已复制到剪贴板',
  confirmRemoveLearning: '删除所有标记、测验和笔记？',
  learningToImport: '要导入的学习记录 JSON',
  pasteLearning: '在此粘贴导出的学习记录 JSON',
  importError: '这不是学习记录 JSON',
  addToLearning: '添加到学习记录',

  countryName: '国家名称',
  previousCountry: '上一个国家',
  nextCountry: '下一个国家',
  progress: '第 {{current}} 个，共 {{total}} 个',
  score: '答对 {{right}} 个，共 {{total}} 个',
  noAnswer: '未作答',
  alreadyNamed: '已经说过了',
  submit: '提交',
  giveUp: '放弃作答',
  quit: '退出',
  tryAgain: '再试一次',
  retryIncorrect: '重做错题',
  newQuiz: '新测验',
  backToMap: '返回地图',

  data: '数据',
}
