<template>
  <div class="fade-in">
    <!-- 标题和操作按钮 -->
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-xl font-bold text-gray-800">招标项目</h2>
      <button class="px-3 py-1.5 text-xs bg-primary text-white rounded-lg hover:bg-primary/90 transition-all duration-300" @click="handleCreateProject">
        + 新增项目
      </button>
    </div>

    <!-- 筛选和搜索区域 -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
      <div class="flex flex-wrap items-center gap-4">
        <!-- 状态筛选 -->
        <div class="flex items-center space-x-2">
          <span class="text-sm font-medium text-gray-700">状态:</span>
          <button class="px-3 py-1.5 rounded-lg bg-primary text-white text-sm">全部</button>
          <button class="px-3 py-1.5 rounded-lg text-gray-600 text-sm hover:bg-gray-100 transition-all">进行中</button>
          <button class="px-3 py-1.5 rounded-lg text-gray-600 text-sm hover:bg-gray-100 transition-all">即将截止</button>
          <button class="px-3 py-1.5 rounded-lg text-gray-600 text-sm hover:bg-gray-100 transition-all">已截止</button>
          <button class="px-3 py-1.5 rounded-lg text-gray-600 text-sm hover:bg-gray-100 transition-all">草稿</button>
        </div>

        <!-- 日期筛选 -->
        <div class="flex items-center space-x-2">
          <span class="text-sm font-medium text-gray-700">发布日期:</span>
          <input type="date" class="px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary">
          <span class="text-gray-400">至</span>
          <input type="date" class="px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary">
        </div>

        <!-- 搜索框 -->
        <div class="flex-1 max-w-md">
          <div class="relative">
            <input
              type="text"
              placeholder="搜索项目名称或招标方"
              class="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
            >
            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
          </div>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div
        v-for="project in projects"
        :key="project.id"
        class="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all duration-300 cursor-pointer"
        @click="handleProjectClick(project.id)"
      >
        <div class="mb-4">
          <h3 class="text-lg font-semibold text-gray-800 mb-2 line-clamp-2">{{ project.name }}</h3>
          <p class="text-sm text-gray-500 mb-2">招标方：{{ project.client }}</p>
          <p class="text-sm text-gray-600">应标方：{{ project.bidder }}</p>
        </div>

        <div class="space-y-3 mb-4">
          <div class="flex justify-between">
            <span class="text-sm text-gray-500">预算金额</span>
            <span class="text-sm font-semibold text-gray-800">{{ project.budget }}</span>
          </div>
          <div class="flex justify-between">
            <span class="text-sm text-gray-500">截止时间</span>
            <span class="text-sm font-semibold text-gray-800">{{ project.deadline }}</span>
          </div>
        </div>

        <div class="flex justify-between items-center">
          <span
            :class="[
              'px-3 py-1 rounded-full text-xs font-medium',
              project.status === '进行中' ? 'bg-success/10 text-success' :
              project.status === '即将截止' ? 'bg-warning/10 text-warning' :
              project.status === '已截止' ? 'bg-gray-100 text-gray-500' :
              'bg-info/10 text-info'
            ]"
          >
            {{ project.status }}
          </span>
          <div class="flex items-center text-sm text-danger">
            <span class="mr-1">⏰</span>
            {{ project.countdown }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const handleCreateProject = () => {
  router.push('/project-create')
}

const handleProjectClick = (id) => {
  const project = projects.value.find(p => p.id === id)
  if (project && project.status === '草稿') {
    router.push('/project-create')
  } else {
    router.push(`/tender-detail/${id}`)
  }
}

const projects = ref([
  {
    id: 1,
    name: '某城市智能交通系统建设项目',
    client: '市政府交通局',
    bidder: '某某科技有限公司',
    budget: '¥ 2,500,000',
    deadline: '2024-05-20',
    status: '进行中',
    countdown: '15天3小时'
  },
  {
    id: 2,
    name: '企业数字化转型平台采购',
    client: '某大型国企',
    bidder: '创新信息技术集团',
    budget: '¥ 5,000,000',
    deadline: '2024-05-10',
    status: '即将截止',
    countdown: '5天12小时'
  },
  {
    id: 3,
    name: '智慧城市安防系统升级',
    client: '市公安局',
    bidder: '安全科技股份公司',
    budget: '¥ 3,200,000',
    deadline: '2024-04-30',
    status: '已截止',
    countdown: '已结束'
  },
  {
    id: 4,
    name: '医院信息系统(HIS)建设',
    client: '市中心医院',
    bidder: '医疗信息化公司',
    budget: '¥ 1,800,000',
    deadline: '2024-06-05',
    status: '进行中',
    countdown: '30天8小时'
  },
  {
    id: 5,
    name: '教育云平台扩容项目',
    client: '市教育局',
    bidder: '智慧教育科技',
    budget: '¥ 4,500,000',
    deadline: '2024-05-25',
    status: '进行中',
    countdown: '20天4小时'
  },
  {
    id: 6,
    name: '金融风控系统研发',
    client: '某银行',
    bidder: '金融科技有限公司',
    budget: '¥ 6,000,000',
    deadline: '2024-05-15',
    status: '即将截止',
    countdown: '10天6小时'
  },
  {
    id: 7,
    name: '智能工厂系统集成项目',
    client: '某制造企业',
    bidder: '工业自动化公司',
    budget: '¥ 8,000,000',
    deadline: '2024-06-10',
    status: '草稿',
    countdown: '未设置'
  },
  {
    id: 8,
    name: '智慧农业物联网平台',
    client: '农业科技园区',
    bidder: '物联网科技公司',
    budget: '¥ 2,000,000',
    deadline: '2024-05-30',
    status: '草稿',
    countdown: '未设置'
  }
])
</script>

<style scoped>
</style>
