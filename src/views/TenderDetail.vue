<template>
  <div class="fade-in">
    <!-- 标题 -->
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-2xl font-bold text-gray-800">{{ project.name }}</h2>
    </div>

    <!-- 项目基本信息 -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
      <h3 class="text-lg font-semibold text-gray-800 mb-4">项目基本信息</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <p class="text-sm text-gray-500 mb-1">招标方</p>
          <p class="font-medium text-gray-800">{{ project.client }}</p>
        </div>
        <div>
          <p class="text-sm text-gray-500 mb-1">应标方</p>
          <p class="font-medium text-gray-800">{{ project.bidder }}</p>
        </div>
        <div>
          <p class="text-sm text-gray-500 mb-1">预算金额</p>
          <p class="font-medium text-gray-800">{{ project.budget }}</p>
        </div>
        <div>
          <p class="text-sm text-gray-500 mb-1">截止时间</p>
          <p class="font-medium text-gray-800">{{ project.deadline }}</p>
        </div>
        <div>
          <p class="text-sm text-gray-500 mb-1">项目状态</p>
          <span
            :class="[
              'px-3 py-1 rounded-full text-xs font-medium',
              project.status === '进行中' ? 'bg-success/10 text-success' :
              project.status === '即将截止' ? 'bg-warning/10 text-warning' :
              'bg-gray-100 text-gray-500'
            ]"
          >
            {{ project.status }}
          </span>
        </div>
        <div>
          <p class="text-sm text-gray-500 mb-1">倒计时</p>
          <span class="text-sm text-danger">{{ project.countdown }}</span>
        </div>
        <div class="md:col-span-2">
          <p class="text-sm text-gray-500 mb-1">项目描述</p>
          <p class="text-gray-700">{{ project.description }}</p>
        </div>
      </div>
    </div>

    <!-- 回标文件完成情况 -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-lg font-semibold text-gray-800">回标文件完成情况</h3>
        <button class="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-all text-sm flex items-center" @click="downloadAllFiles">
          <span class="mr-2">📥</span>
          一键下载
        </button>
      </div>
      <div class="space-y-6" v-if="bidSections && bidSections.length">
        <div v-for="section in bidSections" :key="section.id">
          <div class="flex items-center justify-between mb-3">
            <div class="flex items-center">
              <span class="mr-3">{{ section.icon }}</span>
              <h4 class="font-medium text-gray-800">{{ section.name }}</h4>
            </div>
            <span class="text-sm font-medium text-gray-600">
              {{ section.completed }}/{{ section.total }} 完成
            </span>
          </div>
          <div class="h-2 bg-gray-200 rounded-full overflow-hidden mb-3">
            <div 
              class="h-full rounded-full transition-all duration-1000" 
              :class="section.completed === section.total ? 'bg-success' : 'bg-primary'"
              :style="{ width: (section.completed / section.total * 100) + '%' }"
            ></div>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            <div 
              v-for="file in section.files" 
              :key="file.id"
              class="flex items-center p-3 border border-gray-100 rounded-lg hover:border-primary/30 transition-all"
            >
              <span class="mr-3 text-gray-400">{{ file.icon }}</span>
              <div class="flex-1">
                <p class="text-sm font-medium text-gray-800">{{ file.name }}</p>
                <div v-if="file.responsible" class="text-xs text-gray-500">
                  负责人：{{ file.responsible }}
                </div>
              </div>
              <div class="flex items-center space-x-2">
                <button 
                  v-if="file.status === '已完成'"
                  class="text-xs text-primary hover:underline transition-all"
                  @click="openPreview(file)"
                >
                  预览
                </button>
                <span
                  :class="[
                    'px-2 py-1 rounded text-xs font-medium',
                    file.status === '已完成' ? 'bg-success/10 text-success' :
                    file.status === '进行中' ? 'bg-primary/10 text-primary' :
                    'bg-gray-100 text-gray-500'
                  ]"
                >
                  {{ file.status }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 预估得分 -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6" v-if="scoringCriteria && scoringCriteria.length">
      <h3 class="text-lg font-semibold text-gray-800 mb-4">预估得分</h3>
      <div class="overflow-x-auto">
        <table class="w-full border-collapse">
          <thead>
            <tr class="bg-gray-50 text-left">
              <th class="px-4 py-3 border-b border-gray-200 text-sm font-semibold text-gray-700">一级指标</th>
              <th class="px-4 py-3 border-b border-gray-200 text-sm font-semibold text-gray-700">二级指标</th>
              <th class="px-4 py-3 border-b border-gray-200 text-sm font-semibold text-gray-700">评分标准原文</th>
              <th class="px-4 py-3 border-b border-gray-200 text-sm font-semibold text-gray-700 text-center">分值</th>
              <th class="px-4 py-3 border-b border-gray-200 text-sm font-semibold text-gray-700 text-center">类型</th>
              <th class="px-4 py-3 border-b border-gray-200 text-sm font-semibold text-gray-700 text-center">预估得分</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            <tr v-for="(item, index) in scoringCriteria" :key="index" class="hover:bg-gray-50 transition-colors">
              <td class="px-4 py-3 text-sm text-gray-800 font-medium" v-if="item.isFirstInGroup" :rowspan="item.groupSpan">
                {{ item.primary }}
              </td>
              <td class="px-4 py-3 text-sm text-gray-700">{{ item.secondary }}</td>
              <td class="px-4 py-3 text-xs text-gray-500 max-w-md">
                <div class="line-clamp-3 hover:line-clamp-none cursor-pointer transition-all duration-300">
                  {{ item.standard }}
                </div>
              </td>
              <td class="px-4 py-3 text-sm text-gray-700 text-center">{{ item.maxScore }}</td>
              <td class="px-4 py-3 text-center">
                <span :class="[
                  'px-2 py-0.5 rounded text-xs font-medium',
                  item.type === '客观' ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'
                ]">
                  {{ item.type }}
                </span>
              </td>
              <td class="px-4 py-3 text-sm font-bold text-center" :class="item.type === '客观' ? 'text-primary' : 'text-gray-400'">
                {{ item.type === '客观' ? item.estimatedScore : '/' }}
              </td>
            </tr>
          </tbody>
          <tfoot>
            <tr class="bg-primary/5 font-bold">
              <td colspan="5" class="px-4 py-4 text-right text-gray-800">客观分总得分合计：</td>
              <td class="px-4 py-4 text-center text-xl text-primary">{{ totalObjectiveScore }}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>

    <!-- 操作历史 -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <h3 class="text-lg font-semibold text-gray-800 mb-4">操作历史</h3>
      <div class="space-y-3">
        <div class="flex items-start space-x-3">
          <div class="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
            <span class="text-primary">📄</span>
          </div>
          <div>
            <p class="text-sm font-medium text-gray-800">创建项目</p>
            <p class="text-xs text-gray-500">2024-04-15 10:00</p>
          </div>
        </div>
        <div class="flex items-start space-x-3">
          <div class="w-8 h-8 rounded-full bg-success/10 flex items-center justify-center flex-shrink-0">
            <span class="text-success">✓</span>
          </div>
          <div>
            <p class="text-sm font-medium text-gray-800">上传招标文件</p>
            <p class="text-xs text-gray-500">2024-04-15 10:30</p>
          </div>
        </div>
        <div class="flex items-start space-x-3">
          <div class="w-8 h-8 rounded-full bg-warning/10 flex items-center justify-center flex-shrink-0">
            <span class="text-warning">⏰</span>
          </div>
          <div>
            <p class="text-sm font-medium text-gray-800">开始投标</p>
            <p class="text-xs text-gray-500">2024-04-15 11:00</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 文件预览窗口 -->
    <div v-if="previewModalVisible" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg shadow-xl p-6 w-full max-w-4xl max-h-[80vh] flex flex-col">
        <div class="flex justify-between items-center mb-4">
          <h3 class="text-lg font-semibold text-gray-800">文件预览 - {{ previewFile?.name }}</h3>
          <button class="text-gray-400 hover:text-gray-600" @click="previewModalVisible = false">
            ✕
          </button>
        </div>
        <div class="flex-1 overflow-auto mb-4">
          <div class="border border-gray-200 rounded-lg p-6 bg-gray-50">
            <div class="text-4xl text-center mb-4">{{ previewFile?.icon }}</div>
            <div class="prose max-w-none">
              <p class="text-gray-700">这是{{ previewFile?.name }}的预览内容。</p>
              <p class="text-gray-600 mt-4">文件状态：{{ previewFile?.status }}</p>
              <p class="text-gray-600">负责人：{{ previewFile?.responsible }}</p>
              <div class="mt-6 p-4 bg-gray-100 rounded-lg">
                <h4 class="font-medium text-gray-800 mb-2">文件内容预览</h4>
                <p class="text-gray-600">这里展示文件的实际内容预览。由于这是模拟数据，实际项目中应该从服务器获取文件内容或使用文件预览库。</p>
              </div>
            </div>
          </div>
        </div>
        <div class="flex justify-end space-x-3">
          <button class="px-4 py-2 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 transition-all" @click="previewModalVisible = false">
            关闭
          </button>
          <button class="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-all flex items-center">
            <span class="mr-2">📥</span>
            下载文件
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const project = ref({
  id: 1,
  name: '某城市智能交通系统建设项目',
  client: '市政府交通局',
  bidder: '某某科技有限公司',
  budget: '¥ 2,500,000',
  deadline: '2024-05-20',
  status: '进行中',
  countdown: '15天3小时',
  description: '本项目旨在建设一套先进的智能交通系统，提升城市交通管理水平，改善市民出行体验。系统包括交通流量监测、智能信号控制、数据分析和公众出行服务等功能。'
})

// 评分标准数据
const scoringCriteria = ref([
  { 
    primary: '公司实力', 
    secondary: '合同数量', 
    standard: '根据应答人提供的自2023年1月1日（含）至应答截止之日，运营管理类等相关开发合同数量评分：每份有效合同得5分，最高25分。', 
    maxScore: 25, 
    type: '客观', 
    estimatedScore: 20,
    isFirstInGroup: true,
    groupSpan: 2
  },
  { 
    primary: '公司实力', 
    secondary: '合同金额', 
    standard: '根据相关开发合同累计含税金额评分：1200万元及以上得20分；[900, 1200)得15分；[600, 900)得10分；[300, 600)得5分。', 
    maxScore: 20, 
    type: '客观', 
    estimatedScore: 15,
    isFirstInGroup: false
  },
  { 
    primary: '维保期限', 
    secondary: '维保期限', 
    standard: '满足12个月维保基础上，每增加6个月得2分，最高8分。', 
    maxScore: 8, 
    type: '客观', 
    estimatedScore: 8,
    isFirstInGroup: true,
    groupSpan: 1
  },
  { 
    primary: '硬件资源占用情况', 
    secondary: '硬件资源占用情况', 
    standard: '定制开发软件占用服务器内存≤60％得3分；60%-70%得2分；70%-80%得1分；>80%不得分。', 
    maxScore: 3, 
    type: '客观', 
    estimatedScore: 3,
    isFirstInGroup: true,
    groupSpan: 1
  },
  { 
    primary: '项目经理能力', 
    secondary: '项目经理能力', 
    standard: '研究生学历/硕士及以上得3分；具备信息系统项目管理师证书得3分，系统架构设计师证书得3分。需本科及以上且6年经验。', 
    maxScore: 9, 
    type: '客观', 
    estimatedScore: 6,
    isFirstInGroup: true,
    groupSpan: 1
  },
  { 
    primary: '技术能力', 
    secondary: '技术建议书', 
    standard: '从整体解决方案、软件架构、功能实现方案等方面进行综合评分。', 
    maxScore: 10, 
    type: '主观', 
    estimatedScore: 0,
    isFirstInGroup: true,
    groupSpan: 3
  },
  { 
    primary: '技术能力', 
    secondary: '技术案例-内容运营', 
    standard: '互联网数字内容业务场景的内容价值评估、业务联动分析、数据安全管控等。', 
    maxScore: 10, 
    type: '主观', 
    estimatedScore: 0,
    isFirstInGroup: false
  },
  { 
    primary: '技术能力', 
    secondary: '技术案例-运营管理', 
    standard: '账号管理、内容管理、内容安全审核、运营评价管理等。', 
    maxScore: 10, 
    type: '主观', 
    estimatedScore: 0,
    isFirstInGroup: false
  },
  { 
    primary: '应答情况', 
    secondary: '应答文件质量', 
    standard: '提供《应答前合规自查确认单》且经2人及以上核查，得2分。', 
    maxScore: 2, 
    type: '客观', 
    estimatedScore: 2,
    isFirstInGroup: true,
    groupSpan: 2
  },
  { 
    primary: '应答情况', 
    secondary: '应答偏离', 
    standard: '非标“★”条款不满足/负偏离一项扣1分，总分3分，扣完为止。', 
    maxScore: 3, 
    type: '客观', 
    estimatedScore: 3,
    isFirstInGroup: false
  }
])

// 计算客观分总分
const totalObjectiveScore = computed(() => {
  if (!scoringCriteria.value) return 0
  return scoringCriteria.value
    .filter(item => item.type === '客观')
    .reduce((sum, item) => sum + item.estimatedScore, 0)
})

// 文件预览窗口
const previewModalVisible = ref(false)
const previewFile = ref(null)

// 打开文件预览
const openPreview = (file) => {
  previewFile.value = file
  previewModalVisible.value = true
}

// 一键下载全部文件
const downloadAllFiles = () => {
  // 模拟下载全部文件的逻辑
  alert('正在下载全部已完成的文件...')
  // 实际项目中，这里应该调用后端API下载所有文件
}

const bidSections = ref([
  {
    id: 1,
    name: '商务部分',
    icon: '📁',
    completed: 3,
    total: 5,
    files: [
      { id: 1, name: '投标函', status: '已完成', icon: '📄', responsible: '张三' },
      { id: 2, name: '法定代表人授权书', status: '已完成', icon: '📄', responsible: '李四' },
      { id: 3, name: '营业执照', status: '已完成', icon: '📄', responsible: '王五' },
      { id: 4, name: '资质证书', status: '进行中', icon: '📄', responsible: '周九' },
      { id: 5, name: '近年财务状况表', status: '待开始', icon: '📄', responsible: '吴十' }
    ]
  },
  {
    id: 2,
    name: '技术部分',
    icon: '📄',
    completed: 2,
    total: 5,
    files: [
      { id: 6, name: '项目实施计划', status: '已完成', icon: '📅', responsible: '赵六' },
      { id: 7, name: '质量保证措施', status: '待开始', icon: '🛠️', responsible: '郑十一' },
      { id: 8, name: '技术建议书', status: '已完成', icon: '📝', responsible: '钱七' },
      { id: 9, name: '售后服务承诺', status: '待开始', icon: '🛠️', responsible: '王十二' },
      { id: 10, name: '人员配置方案', status: '待开始', icon: '👥', responsible: '刘十三' }
    ]
  },
  {
    id: 3,
    name: '报价部分',
    icon: '💰',
    completed: 1,
    total: 3,
    files: [
      { id: 11, name: '报价一览表', status: '已完成', icon: '📊', responsible: '孙八' },
      { id: 12, name: '分项报价表', status: '待开始', icon: '📊', responsible: '陈十四' },
      { id: 13, name: '报价说明', status: '待开始', icon: '📄', responsible: '林十五' }
    ]
  }
])
</script>

<style scoped>
</style>
