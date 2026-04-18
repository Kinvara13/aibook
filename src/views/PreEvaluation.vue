<template>
  <div class="fade-in">
    <!-- 页面标题 -->
    <div class="mb-6">
      <h2 class="text-2xl font-bold text-gray-800">标前评估</h2>
    </div>
    
    <!-- 文件预览模态框 -->
    <div v-if="showPreview" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div class="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[80vh] overflow-hidden">
        <div class="p-4 border-b border-gray-200 flex items-center justify-between">
          <h3 class="text-lg font-semibold text-gray-800">{{ previewFile.name }}</h3>
          <button class="text-gray-500 hover:text-gray-700" @click="showPreview = false">
            <span class="text-xl">×</span>
          </button>
        </div>
        <div class="p-6 overflow-auto max-h-[calc(80vh-80px)]">
          <div class="bg-gray-50 p-4 rounded-lg">
            <h4 class="font-medium text-gray-900 mb-2">文件内容预览</h4>
            <div class="text-sm text-gray-600 whitespace-pre-wrap">
              {{ previewFile.content }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 上传区域 -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8">
      <h2 class="text-lg font-semibold text-gray-800 mb-4">上传标书要求文件</h2>
      
      <!-- 未上传状态 -->
      <div v-if="!uploadedFile" class="border-2 border-dashed border-primary/30 rounded-lg p-8 text-center bg-primary/5 transition-all duration-300 hover:border-primary/50">
        <div class="flex flex-col items-center">
          <span class="text-4xl mb-4">📄</span>
          <p class="text-gray-600 mb-2">点击或拖拽文件到此处上传</p>
          <p class="text-sm text-gray-400 mb-6">支持 Word、PDF、ZIP 等格式</p>
          <input type="file" class="hidden" id="file-upload" multiple @change="handleFileUpload" />
          <label for="file-upload" class="px-6 py-2.5 bg-primary text-white rounded-lg hover:bg-primary/90 transition-all duration-300 cursor-pointer">
            选择文件
          </label>
        </div>
      </div>
      
      <!-- 上传中状态 -->
      <div v-else-if="uploadStatus === 'uploading'" class="border-2 border-dashed border-primary/30 rounded-lg p-8 text-center bg-primary/5">
        <div class="flex flex-col items-center">
          <span class="text-4xl mb-4">⏳</span>
          <p class="text-gray-600 mb-2">正在上传文件...</p>
          <div class="w-full max-w-md mt-4">
            <div class="h-2 bg-gray-200 rounded-full">
              <div class="h-2 bg-primary rounded-full" style="width: 60%"></div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 解析中状态 -->
      <div v-else-if="uploadStatus === 'analyzing'" class="border-2 border-dashed border-primary/30 rounded-lg p-8 text-center bg-primary/5">
        <div class="flex flex-col items-center">
          <span class="text-4xl mb-4">🔍</span>
          <p class="text-gray-600 mb-2">正在解析文件...</p>
          <p class="text-sm text-gray-400 mt-2">正在分析评审办法和技术评审表...</p>
        </div>
      </div>
      
      <!-- 上传完成状态 -->
      <div v-else-if="uploadStatus === 'completed'" class="border-2 border-dashed border-primary/30 rounded-lg p-8 bg-primary/5">
        <div class="flex items-center justify-between">
          <div class="flex items-center">
            <span class="text-2xl mr-4">📄</span>
            <div>
              <h3 class="font-medium text-gray-900">{{ uploadedFile.name }}</h3>
              <p class="text-sm text-gray-500">{{ formatFileSize(uploadedFile.size) }}</p>
            </div>
          </div>
          <button class="px-4 py-1.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-sm">
            重新上传
          </button>
        </div>
      </div>
    </div>

    <!-- 评估结果 TAP -->
    <div v-if="uploadStatus === 'completed'" class="bg-white rounded-xl shadow-sm border border-gray-100 mb-8">
      <!-- TAP导航 -->
      <div class="border-b border-gray-100 flex justify-between items-center">
        <div class="flex">
          <button 
            v-for="tap in taps" 
            :key="tap.id"
            class="px-6 py-4 text-sm font-medium transition-colors"
            :class="activeTap === tap.id ? 'text-primary border-b-2 border-primary' : 'text-gray-600 hover:text-primary'"
            @click="activeTap = tap.id"
          >
            {{ tap.name }}
          </button>
        </div>
        <div class="px-6 py-4">
          <button class="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm">
            生成报告
          </button>
        </div>
      </div>
      
      <!-- TAP内容 -->
      <div class="p-6">
        <!-- 评审办法 -->
        <div v-if="activeTap === 1" class="space-y-6">
          <!-- 评审办法前附表 -->
          <div>
            <h3 class="text-lg font-semibold text-gray-800 mb-4">评审办法前附表</h3>
            <div class="overflow-x-auto">
              <table class="min-w-full border border-gray-200">
                <thead class="bg-gray-50">
                  <tr>
                    <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">条款号</th>
                    <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">条款名称</th>
                    <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">评审内容</th>
                    <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">评审因素</th>
                    <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">权重占比(%)</th>
                    <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">评分标准</th>
                  </tr>
                </thead>
                <tbody class="bg-white">
                  <tr class="border-b">
                    <td class="px-4 py-3 text-sm text-gray-900 border-r" rowspan="4">3.2.2</td>
                    <td class="px-4 py-3 text-sm text-gray-900 border-r" rowspan="4">详细评审标准</td>
                    <td class="px-4 py-3 text-sm text-gray-900 border-r">综合实力</td>
                    <td class="px-4 py-3 text-sm text-gray-900 border-r">综合实力标准</td>
                    <td class="px-4 py-3 text-sm text-gray-900 border-r">0</td>
                    <td class="px-4 py-3 text-sm text-gray-900"></td>
                  </tr>
                  <tr class="border-b">
                    <td class="px-4 py-3 text-sm text-gray-900 border-r">技术后评估</td>
                    <td class="px-4 py-3 text-sm text-gray-900 border-r">技术标准</td>
                    <td class="px-4 py-3 text-sm text-gray-900 border-r">50</td>
                    <td class="px-4 py-3 text-sm text-gray-900">详见第三章附件：《技术评分标准》</td>
                  </tr>
                  <tr class="border-b">
                    <td class="px-4 py-3 text-sm text-gray-900 border-r">技术后评估</td>
                    <td class="px-4 py-3 text-sm text-gray-900 border-r">评审标准</td>
                    <td class="px-4 py-3 text-sm text-gray-900 border-r">0</td>
                    <td class="px-4 py-3 text-sm text-gray-900">/</td>
                  </tr>
                  <tr class="border-b">
                    <td class="px-4 py-3 text-sm text-gray-900 border-r">价格</td>
                    <td class="px-4 py-3 text-sm text-gray-900 border-r">价格评审</td>
                    <td class="px-4 py-3 text-sm text-gray-900 border-r">50</td>
                    <td class="px-4 py-3 text-sm text-gray-900">1、按照应答文件格式中"应答一览表"要求进行报价。<br>2、详见第三章附件：《价格评分标准》。</td>
                  </tr>
                  <tr class="border-b">
                    <td class="px-4 py-3 text-sm text-gray-900 border-r">3.3.2.2</td>
                    <td class="px-4 py-3 text-sm text-gray-900 border-r">评分计算原则</td>
                    <td class="px-4 py-3 text-sm text-gray-900 border-r" colspan="2">综合得分计算</td>
                    <td class="px-4 py-3 text-sm text-gray-900 border-r"></td>
                    <td class="px-4 py-3 text-sm text-gray-900">综合得分=技术评审部分得分*技术评审部分权重+价格评审部分得分*价格评审部分权重<br>最终综合得分四舍五入保留至小数点后两位。</td>
                  </tr>
                  <tr>
                    <td class="px-4 py-3 text-sm text-gray-900 border-r">3.3.4</td>
                    <td class="px-4 py-3 text-sm text-gray-900 border-r">中选候选人推荐原则</td>
                    <td class="px-4 py-3 text-sm text-gray-900 border-r" colspan="2">推荐原则</td>
                    <td class="px-4 py-3 text-sm text-gray-900 border-r"></td>
                    <td class="px-4 py-3 text-sm text-gray-900">1、中选候选人个数详见应答人须知前附表。<br>2、当评审综合得分出现并列时，以价格部分得分高者优先，如仍相同，则按照技术部分中"技术能力、项目经验、服务团队"部分分项得分排名次序依次确定。<br>3、异常低价澄清要求详见第三章附件《异常低价澄清启动规则》。</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          
          <!-- 技术评审表 -->
          <div>
            <h3 class="text-lg font-semibold text-gray-800 mb-4">技术评审表</h3>
            <div class="overflow-x-auto">
              <table class="min-w-full border border-gray-200">
                <thead class="bg-gray-50">
                  <tr>
                    <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b w-24">评分标准-一级</th>
                    <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b w-48">评分标准-二级</th>
                    <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b w-96">评分内容</th>
                    <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b w-32">主观/客观/扣分</th>
                    <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b w-24">满分分值</th>
                    <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b w-24">预估得分</th>
                    <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b w-64">得分说明</th>
                  </tr>
                </thead>
                <tbody class="bg-white">
                  <tr v-for="item in technicalEvaluationTable" :key="item.id" class="border-b">
                    <td class="px-4 py-3 text-sm text-gray-900 border-r" :rowspan="item.rowspan || 1">
                      {{ item.category }}
                    </td>
                    <td class="px-4 py-3 text-sm text-gray-900 border-r" :rowspan="item.rowspan || 1">
                      {{ item.subCategory }}
                    </td>
                    <td class="px-4 py-3 text-sm text-gray-900 border-r" :rowspan="item.rowspan || 1">
                      {{ item.content }}
                    </td>
                    <td class="px-4 py-3 text-sm text-gray-900 border-r">{{ item.type }}</td>
                    <td class="px-4 py-3 text-sm text-gray-900 border-r">{{ item.fullScore }}</td>
                    <td class="px-4 py-3 text-sm font-medium text-primary border-r">
                      {{ item.type === '主观' ? '/' : item.estimatedScore }}
                    </td>
                    <td class="px-4 py-3 text-sm text-gray-500">
                      {{ item.explanation }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          
          <!-- 客观分预估 -->
          <div class="bg-gray-50 p-4 rounded-lg">
            <h3 class="text-lg font-semibold text-gray-800 mb-2">客观分预估</h3>
            <div class="flex items-center">
              <div class="text-3xl font-bold text-primary mr-4">{{ totalScore }}</div>
              <div class="text-gray-600">/ 100</div>
            </div>
            <p class="text-gray-600 mt-2">根据评审办法和技术评审表分析，预计可以获得的客观分</p>
          </div>
        </div>
        
        <!-- 星标项 -->
        <div v-if="activeTap === 2" class="space-y-6">
          <h3 class="text-lg font-semibold text-gray-800 mb-4">标书中的星标项</h3>
          <div class="space-y-4">
            <div v-for="item in starItems" :key="item.id" class="border border-gray-200 rounded-lg p-4">
              <div class="flex items-start">
                <span class="text-yellow-500 font-bold text-lg mr-3">★</span>
                <div class="flex-1">
                  <h4 class="font-medium text-gray-900 mb-2">{{ item.title }}</h4>
                  <p class="text-sm text-gray-600 mb-3">{{ item.content }}</p>
                  <div class="flex items-center">
                    <span class="text-sm text-gray-500">关联文件：</span>
                    <a href="#" class="text-sm text-primary hover:underline ml-2 cursor-pointer" @click.stop="previewFileContent(item.relatedFile)">{{ item.relatedFile }}</a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 历史评估记录 -->
    <div class="bg-white rounded-xl shadow-sm border border-gray-100">
      <div class="p-6 border-b border-gray-100">
        <h2 class="text-lg font-semibold text-gray-800">历史评估记录</h2>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">项目名称</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">上传时间</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">客观分</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-for="record in evaluationRecords" :key="record.id" class="hover:bg-gray-50 transition-colors">
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-gray-900">{{ record.projectName }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-500">{{ record.uploadTime }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-gray-900">{{ record.score }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span :class="['px-2 py-1 text-xs rounded-full', record.status === '已完成' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800']">
                  {{ record.status }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <a href="#" class="text-primary hover:text-primary/80 mr-3">查看详情</a>
                <a href="#" class="text-gray-600 hover:text-gray-900">下载报告</a>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="p-6 border-t border-gray-100">
        <div class="flex items-center justify-between">
          <div class="text-sm text-gray-600">
            显示 <span class="font-medium">{{ evaluationRecords.length }}</span> 条记录
          </div>
          <div class="flex space-x-2">
            <button class="px-3 py-1 border border-gray-200 rounded-md text-sm text-gray-600 hover:bg-gray-50 transition-colors">
              上一页
            </button>
            <button class="px-3 py-1 border border-gray-200 rounded-md text-sm text-gray-600 hover:bg-gray-50 transition-colors">
              下一页
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute } from 'vue-router'

// 文件上传相关状态
const uploadedFile = ref(null)
const uploadStatus = ref('') // '', 'uploading', 'analyzing', 'completed'
const route = useRoute()

// 支持从首页携带「已上传文件」状态，直达编辑页
const initUploadedStateFromRoute = () => {
  if (route.query.uploaded !== '1') return

  const fileName = typeof route.query.fileName === 'string' && route.query.fileName.trim()
    ? route.query.fileName
    : '标签评估文件.rar'
  const fileSize = Number(route.query.fileSize) || 0
  const fileType = typeof route.query.fileType === 'string' ? route.query.fileType : ''

  uploadedFile.value = {
    name: fileName,
    size: fileSize,
    type: fileType
  }
  uploadStatus.value = 'completed'
}

initUploadedStateFromRoute()

// TAP切换
const activeTap = ref(1)
const taps = [
  { id: 1, name: '评审办法' },
  { id: 2, name: '星标项' }
]

// 评审办法前附表数据
const preEvaluationTable = ref([
  {
    id: 1,
    factor: '技术方案',
    weight: '30%',
    criteria: '根据技术方案的完整性、可行性、创新性等进行评分',
    score: '28/30',
    explanation: '技术方案完整，可行性高，具有一定创新性，但在细节方面还有提升空间'
  },
  {
    id: 2,
    factor: '商务报价',
    weight: '20%',
    criteria: '根据报价的合理性、竞争力等进行评分',
    score: '18/20',
    explanation: '报价合理，具有一定竞争力，但与市场最低价相比还有差距'
  },
  {
    id: 3,
    factor: '企业资质',
    weight: '15%',
    criteria: '根据企业的资质、业绩、信誉等进行评分',
    score: '14/15',
    explanation: '企业资质齐全，业绩良好，信誉度高，符合项目要求'
  },
  {
    id: 4,
    factor: '项目团队',
    weight: '15%',
    criteria: '根据项目团队的专业能力、经验等进行评分',
    score: '13/15',
    explanation: '项目团队专业能力较强，但核心人员经验相对不足'
  },
  {
    id: 5,
    factor: '服务方案',
    weight: '20%',
    criteria: '根据服务方案的完整性、响应速度等进行评分',
    score: '18/20',
    explanation: '服务方案完整，响应速度快，售后保障措施完善'
  }
])

// 技术评审表数据
const technicalEvaluationTable = ref([
  {
    id: 1,
    category: '项目经验',
    subCategory: '合同数量',
    content: '根据应答人提供的自2023年1月1日（含）至应答截止之日，应答人具备的单个合同含税金额为100万元及以上的美术素材制作合同数量进行评分：1、每提供1个有效合同得4分，最高得20分。2、如某一合同覆盖游戏本体所需的美术素材制作（包括但不限于游戏内角色模型、场景原画、UI界面、特效动画、图标道具等直接用于游戏客户端运行的视觉素材），则该合同额外加4分，最高额外得20分。',
    type: '客观',
    fullScore: '40.0',
    estimatedScore: '40.0',
    explanation: '具备5个100万元及以上的美术素材制作合同，额外有2个覆盖游戏本体所需美术素材的合同，得满分40分'
  },
  {
    id: 2,
    category: '服务团队',
    subCategory: '项目负责人能力',
    content: '根据应答人提供的项目负责人（1名）的工作年限进行评分：1、工作年限超过7年（不含）的，得12分；2、工作年限为（5年-7年]，得8分；3、工作年限为（3年-5年]，得4分；4、工作年限为3年及以下，不得分。',
    type: '客观',
    fullScore: '12.0',
    estimatedScore: '12.0',
    explanation: '项目负责人工作年限超过7年，具备专科以上学历，得满分12分'
  },
  {
    id: 3,
    category: '服务团队',
    subCategory: 'PV视频负责人能力',
    content: '根据应答人提供的PV视频负责人（1名）的工作年限进行评分：1、工作年限超过7年（不含）的，得12分；2、工作年限为（5年-7年]，得8分；3、工作年限为（3年-5年]，得4分；4、工作年限为3年及以下，不得分。',
    type: '客观',
    fullScore: '12.0',
    estimatedScore: '12.0',
    explanation: 'PV视频负责人工作年限超过7年，具备专科以上学历，得满分12分'
  },
  {
    id: 4,
    category: '技术能力',
    subCategory: '服务方案',
    content: '根据应答人结合本项目技术规范书需求提供的服务方案进行评分。从需求理解、支撑方案、执行计划思路与建议、素材管理方案、素材处理工具、应急处理流程和方案、内部管理机制等方面进行综合评分。',
    type: '主观',
    fullScore: '15.0',
    estimatedScore: '',
    explanation: '需根据方案内容进行主观评分'
  },
  {
    id: 5,
    category: '技术能力',
    subCategory: '案例说明',
    content: '根据应答人结合过往开展过的与游戏相关的美术素材生产服务支撑案例提供的案例说明，从案例需求分析、项目实施创意、元素运用、素材制作流程管控、素材检查机制、过程文档管理、素材成果质量、风险管控能力、对本项目参考性等方面进行综合评分。',
    type: '主观',
    fullScore: '15.0',
    estimatedScore: '',
    explanation: '根据捞取内容，知识库中存在相关案例，需根据案例内容进行主观评分'
  },
  {
    id: 6,
    category: '应答情况',
    subCategory: '应答文件质量',
    content: '对应答文件中是否提供《应答前合规自查确认单》进行评审。1、提供《应答前合规自查确认单》且已经过2人及以上不同人员核查，得【2】分。2、未提供《应答前合规自查确认单》的，不满足2人及以上不同人员核查的，核查结果填写有缺漏的，未逐项手签字的，发生以上任一情况本项不得分。',
    type: '客观',
    fullScore: '2.0',
    estimatedScore: '2.0',
    explanation: '提供《应答前合规自查确认单》且经过2人及以上不同人员核查，得2分'
  },
  {
    id: 7,
    category: '应答偏离',
    subCategory: '应答偏离',
    content: '对商务规范书、技术规范书等采购文件非标"★"条款内容有一项不满足/负偏离扣1分，本项总分4分，扣完为止。',
    type: '客观',
    fullScore: '4.0',
    estimatedScore: '4.0',
    explanation: '无商务规范书、技术规范书等采购文件非标"★"条款内容偏离，得4分'
  }
])

// 星标项数据
const starItems = ref([
  {
    id: 1,
    title: '系统安全性要求',
    content: '系统必须具备完善的安全防护措施，包括数据加密、访问控制、漏洞扫描等',
    relatedFile: '评审办法.pdf'
  },
  {
    id: 2,
    title: '项目团队要求',
    content: '项目团队必须包含至少3名具有5年以上相关经验的技术人员',
    relatedFile: '技术要求.pdf'
  },
  {
    id: 3,
    title: '交付时间要求',
    content: '项目必须在合同签订后6个月内完成交付',
    relatedFile: '商务要求.pdf'
  }
])

// 客观分预估
const totalScore = ref('')

// 计算客观分总分
const calculateTotalScore = () => {
  let score = 0
  technicalEvaluationTable.value.forEach(item => {
    if (item.type === '客观' && item.estimatedScore) {
      score += parseFloat(item.estimatedScore)
    }
  })
  totalScore.value = score.toFixed(1)
}

// 初始化计算总分
calculateTotalScore()

// 文件预览相关状态
const showPreview = ref(false)
const previewFile = ref({ name: '', content: '' })

// 模拟文件内容数据
const fileContents = {
  '评审办法.pdf': `评审办法

一、评审原则
1. 公平、公正、公开的原则
2. 科学、合理、择优的原则

二、评审方法
采用综合评分法，总分为100分，其中：
- 技术方案：30分
- 商务报价：20分
- 企业资质：15分
- 项目团队：15分
- 服务方案：20分

三、评分标准
1. 技术方案（30分）
   - 完整性：10分
   - 可行性：10分
   - 创新性：10分

2. 商务报价（20分）
   - 合理性：10分
   - 竞争力：10分

3. 企业资质（15分）
   - 资质等级：5分
   - 业绩情况：5分
   - 信誉状况：5分

4. 项目团队（15分）
   - 团队结构：5分
   - 人员资质：5分
   - 经验水平：5分

5. 服务方案（20分）
   - 服务内容：10分
   - 响应速度：5分
   - 售后保障：5分`,
  '技术要求.pdf': `技术要求

一、系统架构
1. 采用微服务架构
2. 支持高并发处理
3. 具备良好的扩展性

二、技术栈
1. 后端：Java、Spring Boot、Spring Cloud
2. 前端：Vue.js、Element Plus
3. 数据库：MySQL、Redis
4. 中间件：Kafka、RabbitMQ

三、功能要求
1. 用户管理模块
2. 权限控制模块
3. 数据管理模块
4. 报表统计模块
5. 系统监控模块

四、性能要求
1. 系统响应时间：< 1秒
2. 并发处理能力：> 1000 QPS
3. 系统可用性：> 99.9%

五、安全要求
1. 数据加密
2. 访问控制
3. 漏洞扫描
4. 安全审计`,
  '商务要求.pdf': `商务要求

一、报价要求
1. 报价应包含所有费用
2. 报价有效期：90天
3. 付款方式：分期付款

二、交付要求
1. 交付时间：合同签订后6个月内
2. 交付地点：采购人指定地点
3. 交付内容：系统源码、文档、培训

三、服务要求
1. 质保期：1年
2. 响应时间：24小时内
3. 服务方式：远程+现场

四、资质要求
1. 企业营业执照
2. 相关行业资质
3. 类似项目业绩
4. 人员资质证书

五、其他要求
1. 遵守国家相关法律法规
2. 保守采购人商业秘密
3. 接受采购人的监督检查`
}

// 预览文件内容
const previewFileContent = (fileName) => {
  const content = fileContents[fileName] || '文件内容暂不可用'
  previewFile.value = {
    name: fileName,
    content: content
  }
  showPreview.value = true
}

// 历史评估记录数据
const evaluationRecords = ref([
  {
    id: 1,
    projectName: '某城市智能交通系统建设项目',
    uploadTime: '2026-04-15 14:30',
    score: '85/100',
    status: '已完成'
  },
  {
    id: 2,
    projectName: '企业数字化转型平台采购',
    uploadTime: '2026-04-14 10:15',
    score: '78/100',
    status: '已完成'
  },
  {
    id: 3,
    projectName: '智慧城市安防系统升级',
    uploadTime: '2026-04-13 09:45',
    score: '92/100',
    status: '已完成'
  },
  {
    id: 4,
    projectName: '医院信息系统(HIS)建设',
    uploadTime: '2026-04-12 16:20',
    score: '88/100',
    status: '已完成'
  }
])

// 处理文件上传
const handleFileUpload = (event) => {
  const file = event.target.files[0]
  if (file) {
    uploadedFile.value = file
    uploadStatus.value = 'uploading'
    
    // 模拟上传过程
    setTimeout(() => {
      uploadStatus.value = 'analyzing'
      
      // 模拟解析过程
      setTimeout(() => {
        uploadStatus.value = 'completed'
      }, 2000)
    }, 1500)
  }
}

// 格式化文件大小
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}
</script>

<style scoped>
</style>
