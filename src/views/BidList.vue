<template>
  <div class="fade-in flex flex-col h-full">
    <div class="flex items-center justify-between mb-4 flex-shrink-0">
      <div class="flex items-center space-x-3">
        <h2 class="text-xl font-bold text-gray-800">投标文件编辑器</h2>
        <!-- 项目选择下拉框 -->
        <div class="relative">
          <input 
            type="text" 
            v-model="selectedProject" 
            placeholder="搜索项目..." 
            class="w-56 px-2 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-300"
            @focus="showProjectDropdown = true"
            @blur="window.setTimeout(() => showProjectDropdown = false, 200)"
          />
          <div v-if="showProjectDropdown" class="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-md z-10 max-h-48 overflow-y-auto">
            <div 
              v-for="project in filteredProjects" 
              :key="project.id"
              class="px-3 py-1.5 hover:bg-gray-100 cursor-pointer transition-all duration-300 text-sm"
              @click="selectProject(project)"
            >
              {{ project.name }}
            </div>
          </div>
        </div>
      </div>
      <div class="flex space-x-2">
        <button class="px-3 py-1.5 text-xs border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-100 transition-all duration-300">
          保存草稿
        </button>
        <button class="px-3 py-1.5 text-xs bg-primary text-white rounded-lg hover:bg-primary/90 transition-all duration-300">
          一键完成
        </button>
      </div>
    </div>

    <!-- Tab 切换 -->
    <div class="flex space-x-1 mb-4 bg-gray-100 p-1 rounded-lg w-fit flex-shrink-0">
      <button 
        class="px-6 py-2 text-sm font-medium rounded-md transition-all duration-200"
        :class="activeTab === 'writing' ? 'bg-white text-primary shadow-sm' : 'text-gray-500 hover:text-gray-700'"
        @click="activeTab = 'writing'"
      >
        回标文件编写
      </button>
      <button 
        class="px-6 py-2 text-sm font-medium rounded-md transition-all duration-200"
        :class="activeTab === 'star' ? 'bg-white text-primary shadow-sm' : 'text-gray-500 hover:text-gray-700'"
        @click="activeTab = 'star'"
      >
        星标项确认
      </button>
    </div>

    <!-- 回标文件编写 Tab 内容 -->
    <div v-if="activeTab === 'writing'" class="flex-1 flex flex-col min-h-0">
      <!-- 文件目录 -->
      <div class="bg-white rounded-xl shadow-sm border border-gray-100 mb-3 overflow-hidden">
        <div class="flex items-center justify-between p-3 border-b border-gray-100 bg-gray-50">
          <h3 class="font-medium text-gray-800 text-sm">文件目录</h3>
          <button 
            class="text-gray-400 hover:text-gray-600 transition-all duration-300"
            @click="isLeftSidebarHidden = !isLeftSidebarHidden"
          >
            {{ isLeftSidebarHidden ? '▼' : '▲' }}
          </button>
        </div>
        <div v-if="!isLeftSidebarHidden" class="p-3 space-y-3">
          <div
            v-for="section in fileTree"
            :key="section.id"
            class="group"
          >
            <div
              class="flex items-center px-2 py-1.5 rounded-lg cursor-pointer hover:bg-gray-100 transition-all duration-300"
              :class="{ 'bg-primary/10 text-primary': selectedSection === section.id }"
              @click="selectedSection = section.id"
            >
              <span class="mr-2">{{ section.icon }}</span>
              <span class="flex-1 font-medium text-sm">{{ section.name }}</span>
              <span
                :class="[
                  'text-xs px-2 py-0.5 rounded-full',
                  section.completed === section.total ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'
                ]"
              >
                {{ section.completed }}/{{ section.total }}
              </span>
            </div>
            <div v-if="selectedSection === section.id" class="ml-6 mt-1 space-y-1">
              <div
                v-for="file in section.files"
                :key="file.id"
                class="flex items-center px-2 py-1.5 rounded-lg cursor-pointer hover:bg-gray-100 transition-all duration-300 text-xs"
                :class="{ 'bg-white border border-primary/30': selectedFile === file.id }"
                @click="selectedFile = file.id"
              >
                <span class="mr-2">{{ file.completed ? '✅' : '⭕' }}</span>
                <span class="flex-1 text-gray-700">{{ file.name }}</span>
                <button 
                  v-if="file.completed"
                  class="px-2 py-0.5 text-xs bg-gray-100 text-gray-600 rounded hover:bg-gray-200 transition-all duration-300 ml-2"
                  @click.stop="handleEditFile(file)"
                >
                  修改
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 下方三栏布局 -->
      <div class="flex-1 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex">
        <!-- 左侧：AI生成后文件预览 -->
        <div :class="[ 
          'border-r border-gray-100 flex flex-col transition-all duration-300', 
          isRightTemplateHidden ? 'w-full' : 'w-1/2'
        ]">
          <div class="flex items-center justify-between p-4 border-b border-gray-100 bg-gray-50">
            <div class="flex items-center space-x-3">
              <h3 class="font-medium text-gray-800">AI生成文件预览</h3>
            </div>
            <div class="flex items-center space-x-2">
              <span class="text-sm text-success flex items-center">
                <span class="mr-1">✓</span> 已生成
              </span>
              <button 
                v-if="!isRightTemplateHidden"
                class="text-gray-400 hover:text-gray-600 transition-all duration-300"
                @click="isRightTemplateHidden = true"
                title="隐藏原文件"
              >
                ▶
              </button>
            </div>
          </div>
          <div class="flex-1 p-4 overflow-auto">
            <div v-if="selectedFileData" class="space-y-4">
              <div class="border border-gray-100 rounded-lg p-6">
                <h4 class="text-xl font-bold text-gray-800 mb-4">{{ selectedFileData.name }}</h4>
                <div v-if="isSelectingElement" class="mb-4 p-3 bg-primary/10 border border-primary/20 rounded-lg text-sm text-primary">
                  <span class="font-medium">选择元素模式：</span>请点击下方需要修改的文字元素
                </div>
                <div class="space-y-4">
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">项目名称</label>
                    <div 
                      class="bg-gray-50 rounded px-3 py-2 text-gray-800 cursor-pointer hover:bg-gray-100 transition-all duration-200"
                      :class="{ 'ring-2 ring-primary ring-offset-1': isSelectingElement }"
                      @click="isSelectingElement && selectElement('projectName', '某城市智能交通系统建设项目')"
                    >
                      某城市智能交通系统建设项目
                    </div>
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">投标人名称</label>
                    <div 
                      class="bg-gray-50 rounded px-3 py-2 text-gray-800 cursor-pointer hover:bg-gray-100 transition-all duration-200"
                      :class="{ 'ring-2 ring-primary ring-offset-1': isSelectingElement }"
                      @click="isSelectingElement && selectElement('bidderName', '某某科技有限公司')"
                    >
                      某某科技有限公司
                    </div>
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">投标日期</label>
                    <div 
                      class="bg-gray-50 rounded px-3 py-2 text-gray-800 cursor-pointer hover:bg-gray-100 transition-all duration-200"
                      :class="{ 'ring-2 ring-primary ring-offset-1': isSelectingElement }"
                      @click="isSelectingElement && selectElement('bidDate', '2024年5月5日')"
                    >
                      2024年5月5日
                    </div>
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">投标说明</label>
                    <div 
                      class="bg-gray-50 rounded px-3 py-2 text-gray-800 cursor-pointer hover:bg-gray-100 transition-all duration-200"
                      :class="{ 'ring-2 ring-primary ring-offset-1': isSelectingElement }"
                      @click="isSelectingElement && selectElement('bidDescription', '我方完全响应招标文件的所有要求，承诺提供优质的产品和服务。')"
                    >
                      我方完全响应招标文件的所有要求，承诺提供优质的产品和服务。
                    </div>
                  </div>
                </div>
              </div>
              <div class="flex justify-center">
                <button class="px-4 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-100 transition-all duration-300">
                  下载文件
                </button>
              </div>
            </div>
            <div v-else class="flex items-center justify-center h-full text-gray-400">
              <div class="text-center">
                <div class="text-4xl mb-2">🤖</div>
                <p>请选择文件查看AI生成内容</p>
              </div>
            </div>
          </div>
        </div>

        <!-- 右侧：模版原文件（可隐藏） -->
        <div 
          :class="[ 
            'border-r border-gray-100 flex flex-col transition-all duration-300', 
            isRightTemplateHidden ? 'w-0 hidden' : 'w-1/3'
          ]"
        >
          <div class="flex items-center justify-between p-4 border-b border-gray-100 bg-gray-50">
            <div class="flex items-center space-x-3">
              <h3 class="font-medium text-gray-800">模版原文件</h3>
            </div>
            <button 
              class="text-gray-400 hover:text-gray-600 transition-all duration-300"
              @click="isRightTemplateHidden = true"
            >
              ✕
            </button>
          </div>
          <div class="flex-1 p-4 overflow-auto">
            <div v-if="selectedFileData" class="space-y-4">
              <div class="bg-gray-50 rounded-lg p-4">
                <h4 class="font-medium text-gray-800 mb-2">{{ selectedFileData.name }}</h4>
                <div class="text-sm text-gray-600 space-y-2">
                  <p>项目名称：某城市智能交通系统建设项目</p>
                  <p>招标方：市政府交通局</p>
                  <p>发布日期：2024年4月1日</p>
                  <div class="mt-4 border-t border-gray-200 pt-4">
                    <p class="text-gray-500 text-xs">这是招标文件的原始内容...</p>
                    <p class="text-gray-500 text-xs mt-2">请根据招标文件要求编写投标文件。</p>
                    <p class="text-gray-500 text-xs mt-2">重点关注技术方案和报价部分。</p>
                  </div>
                </div>
              </div>
            </div>
            <div v-else class="flex items-center justify-center h-full text-gray-400">
              <div class="text-center">
                <div class="text-4xl mb-2">📄</div>
                <p>请选择文件查看原模版</p>
              </div>
            </div>
          </div>
        </div>

        <!-- 右侧：AI对话框 -->
        <div :class="[ 
          'flex flex-col transition-all duration-300', 
          isRightTemplateHidden ? 'w-1/3' : 'w-1/6'
        ]">
          <div class="flex items-center justify-between p-4 border-b border-gray-100 bg-gray-50">
            <h3 class="font-medium text-gray-800">AI助手</h3>
            <button 
              v-if="isRightTemplateHidden"
              class="text-primary hover:text-primary/80 transition-all duration-300 text-sm flex items-center"
              @click="isRightTemplateHidden = false"
              title="展开原文件"
            >
              <span class="mr-1">◀</span> 原文件
            </button>
          </div>
          
          <!-- 选择元素按钮 -->
          <div class="p-4 border-b border-gray-100">
            <button 
              v-if="!isSelectingElement"
              class="w-full px-3 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-all duration-300 text-sm"
              @click="startSelectElement"
            >
              选择元素
            </button>
            <button 
              v-else
              class="w-full px-3 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-all duration-300 text-sm"
              @click="cancelSelect"
            >
              取消选择
            </button>
          </div>

          <!-- 对话历史 -->
          <div class="flex flex-col flex-1 min-h-0">
            <div class="p-4 overflow-auto space-y-4" style="height: 400px;">
              <div class="flex space-x-2">
                <div class="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
                  🤖
                </div>
                <div class="bg-gray-100 rounded-lg px-3 py-2 text-sm text-gray-800">
                  你好！我可以帮你修改投标文件。你可以点击"选择元素"来选择需要修改的内容，然后告诉我你的修改需求。
                </div>
              </div>
              <div class="flex space-x-2">
                <div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                  <span class="text-white text-xs">我</span>
                </div>
                <div class="bg-primary/10 rounded-lg px-3 py-2 text-sm text-gray-800">
                  帮我修改一下项目名称的格式
                </div>
              </div>
              <div class="flex space-x-2">
                <div class="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
                  🤖
                </div>
                <div class="bg-gray-100 rounded-lg px-3 py-2 text-sm text-gray-800">
                  好的，我已经帮你调整了项目名称的格式，现在看起来更规范了。
                </div>
              </div>
            </div>
            
            <!-- 填充区域 -->
            <div class="flex-1 bg-gray-50 border-t border-gray-100"></div>
          </div>

          <textarea 
            v-model="aiMessage"
            placeholder="输入修改需求..."
            class="mx-3 mb-2 px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary text-sm resize-none"
            style="height: 115px;"
            @keyup.enter="sendAiMessage"
          ></textarea>

          <!-- 操作按钮 -->
          <div class="p-3 border-t border-gray-100">
            <div class="flex items-center justify-end space-x-2">
              <input 
                type="file" 
                accept="image/*" 
                class="hidden" 
                ref="fileInput"
                @change="handleImageUpload"
              />
              <select class="px-2 py-1.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary text-sm text-gray-700">
                <option>GPT-4</option>
                <option>Claude-3</option>
                <option>GPT-3.5</option>
                <option>自定义模型</option>
              </select>
              <button 
                class="p-1.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all duration-300 text-gray-600"
                @click="$refs.fileInput.click()"
                title="上传图片"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"></path>
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"></path>
                </svg>
              </button>
              <button 
                class="px-4 py-1.5 bg-primary text-white rounded-lg hover:bg-primary/90 transition-all duration-300 text-sm ml-auto"
                @click="sendAiMessage"
              >
                发送
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 星标项确认 Tab 内容 -->
    <div v-else class="flex-1 flex space-x-6 min-h-0">
      <!-- 左侧：星标项列表 -->
      <div class="w-1/3 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col">
        <div class="p-4 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
          <h3 class="font-medium text-gray-800">星标项列表</h3>
          <div class="flex items-center space-x-2">
            <span v-if="areAllStarItemsConfirmed && !hasUnsatisfiedItems" class="text-success text-xs font-medium">全部满足 ✅</span>
            <span v-else-if="areAllStarItemsConfirmed && hasUnsatisfiedItems" class="text-danger text-xs font-medium">存在不满足 ❌</span>
          </div>
        </div>
        <div class="flex-1 overflow-auto p-3 space-y-2">
          <div 
            v-for="(item, index) in starItems" 
            :key="index"
            class="p-4 border rounded-lg transition-all cursor-pointer group"
            :class="[
              selectedStarItem?.name === item.name ? 'border-primary bg-primary/5' : 'border-gray-100 hover:border-primary/30',
            ]"
            @click="selectStarItem(item)"
          >
            <div class="flex items-start justify-between">
              <div class="flex-1">
                <p class="text-sm font-medium transition-colors" :class="selectedStarItem?.name === item.name ? 'text-primary' : 'text-gray-800'">{{ item.name }}</p>
                <p class="text-xs text-gray-500 mt-1 flex items-center">
                  <span class="mr-1">📄</span> {{ item.source }}
                </p>
              </div>
              <div class="flex flex-col items-end space-y-2">
                <div class="flex space-x-1">
                  <button 
                    class="w-6 h-6 flex items-center justify-center rounded-full border transition-all text-xs"
                    :class="item.satisfied === true ? 'bg-success text-white border-success' : 'border-gray-200 text-gray-400 hover:bg-success/10'"
                    @click.stop="item.satisfied = true"
                    title="满足"
                  >
                    ✓
                  </button>
                  <button 
                    class="w-6 h-6 flex items-center justify-center rounded-full border transition-all text-xs"
                    :class="item.satisfied === false ? 'bg-danger text-white border-danger' : 'border-gray-200 text-gray-400 hover:bg-danger/10'"
                    @click.stop="item.satisfied = false"
                    title="不满足"
                  >
                    ✕
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧：对应应答文字 -->
      <div class="flex-1 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col">
        <div class="p-4 border-b border-gray-100 bg-gray-50">
          <h3 class="font-medium text-gray-800">标书应答内容</h3>
        </div>
        <div class="flex-1 overflow-auto p-8">
          <div v-if="selectedStarItem" class="max-w-3xl mx-auto space-y-6">
            <div class="flex items-center space-x-2">
              <span class="px-2 py-1 bg-primary/10 text-primary text-xs font-bold rounded">应答章节</span>
              <span class="text-gray-800 font-bold">{{ starItemResponses[selectedStarItem.name]?.section || '待编写' }}</span>
            </div>
            
            <div class="bg-gray-50 rounded-xl p-6 border border-gray-100 relative">
              <div class="absolute -top-3 left-6 px-3 py-1 bg-white border border-gray-100 rounded-full text-xs text-gray-400 font-medium">
                应答详情
              </div>
              <pre class="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed font-sans">{{ starItemResponses[selectedStarItem.name]?.content || '暂无对应应答文字内容，请在编辑器中编写。' }}</pre>
            </div>

            <div class="flex justify-end space-x-3">
              <button 
                class="px-4 py-2 text-sm border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition-all"
                @click="activeTab = 'writing'"
              >
                前往编辑
              </button>
              <button class="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary/90 transition-all">
                确认为满足
              </button>
            </div>
          </div>
          <div v-else class="flex items-center justify-center h-full text-gray-400">
            <div class="text-center">
              <div class="text-5xl mb-4">🔍</div>
              <p>请点击左侧星标项查看对应应答文字</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const selectedSection = ref(1)
const selectedFile = ref(1)
const selectedProject = ref('某城市智能交通系统建设项目')
const showProjectDropdown = ref(false)
const isLeftSidebarHidden = ref(false)
const aiMessage = ref('')
const isSelectingElement = ref(false)
const selectedElement = ref(null)
const isStarItemsExpanded = ref(false)
const isRightTemplateHidden = ref(false)
const activeTab = ref('writing') // 'writing' or 'star'
const selectedStarItem = ref(null)

// 星标项列表
const starItems = ref([
  { name: '系统安全性', source: '技术规格书.docx', satisfied: null },
  { name: '技术创新性', source: '技术规格书.docx', satisfied: null },
  { name: '售后服务', source: '商务要求.docx', satisfied: null },
  { name: '接口日志完整性', source: '技术规格书.docx', satisfied: null },
  { name: '入侵检测功能', source: '技术规格书.docx', satisfied: null }
])

const starItemResponses = {
  '系统安全性': {
    section: '第三章 技术要求 - 3.1 安全防护',
    content: '应答方承诺系统具备多重安全防护机制，包括：\n1. 数据加密存储：采用AES-256算法对核心数据进行加密。\n2. 访问控制：基于角色的权限管理系统（RBAC）。\n3. 审计日志：记录所有关键操作行为，支持回溯。'
  },
  '技术创新性': {
    section: '第二章 总体方案 - 2.2 核心技术优势',
    content: '本项目采用了最新的分布式计算框架，相比传统方案：\n- 吞吐量提升了40%\n- 响应延迟降低了25%\n- 支持动态扩容，满足未来5年的业务增长需求。'
  },
  '售后服务': {
    section: '第五章 商务部分 - 5.3 售后服务承诺',
    content: '我司承诺提供以下售后服务：\n- 7*24小时技术支持热线。\n- 1小时内响应需求，4小时内提供解决方案。\n- 每季度一次的系统健康巡检服务。'
  },
  '接口日志完整性': {
    section: '第三章 技术要求 - 3.4 接口规范',
    content: '系统将完整记录所有外部接口的调用日志，包含：\n- 请求时间与来源IP\n- 输入参数与输出结果\n- 接口耗时与异常堆栈信息\n确保所有接口操作均可追溯。'
  },
  '入侵检测功能': {
    section: '第三章 技术要求 - 3.1.5 入侵防御',
    content: '系统集成了先进的入侵检测系统（IDS），能够：\n- 实时监控异常网络流量。\n- 识别并拦截常见的SQL注入、XSS攻击。\n- 发现可疑行为时自动触发告警并阻断连接。'
  }
}

const selectStarItem = (item) => {
  selectedStarItem.value = item
}

// 项目数据
const projects = ref([
  { id: 1, name: '某城市智能交通系统建设项目' },
  { id: 2, name: '企业数字化转型平台采购' },
  { id: 3, name: '智慧城市安防系统升级' },
  { id: 4, name: '医院信息系统(HIS)建设' },
  { id: 5, name: '教育云平台扩容项目' },
  { id: 6, name: '金融风控系统研发' },
  { id: 7, name: '智能工厂系统集成项目' },
  { id: 8, name: '智慧农业物联网平台' }
])

// 过滤项目
const filteredProjects = computed(() => {
  if (!selectedProject.value) return projects.value
  return projects.value.filter(project => 
    project.name.toLowerCase().includes(selectedProject.value.toLowerCase())
  )
})

// 选择项目
const selectProject = (project) => {
  selectedProject.value = project.name
  showProjectDropdown.value = false
}

// 检查所有星标项是否都已确认
const areAllStarItemsConfirmed = computed(() => {
  return starItems.value.every(item => item.satisfied !== null)
})

// 检查是否有不满足的星标项
const hasUnsatisfiedItems = computed(() => {
  return starItems.value.some(item => item.satisfied === false)
})

// 处理文件修改
const handleEditFile = (file) => {
  selectedFile.value = file.id
  console.log('修改文件:', file.name)
}

// 发送AI消息
const sendAiMessage = () => {
  if (aiMessage.value.trim()) {
    console.log('发送消息:', aiMessage.value)
    aiMessage.value = ''
  }
}

// 处理图片上传
const handleImageUpload = (event) => {
  const file = event.target.files[0]
  if (file) {
    console.log('上传图片:', file.name)
    // 实际项目中，这里应该将图片上传到服务器
    // 然后将图片URL添加到对话中
    alert('图片上传功能已触发，实际项目中会上传到服务器')
  }
}



// 开始选择元素
const startSelectElement = () => {
  isSelectingElement.value = true
  selectedElement.value = null
  console.log('开始选择元素')
}

// 选择元素
const selectElement = (element, text) => {
  selectedElement.value = { element, text }
  isSelectingElement.value = false
  console.log('选择元素:', text)
  // 将选中的文本添加到AI输入框
  aiMessage.value = `修改这段文字: "${text}"`
}

// 取消选择
const cancelSelect = () => {
  isSelectingElement.value = false
  selectedElement.value = null
  console.log('取消选择')
}

const fileTree = ref([
  {
    id: 1,
    name: '商务部分',
    icon: '📁',
    completed: 3,
    total: 5,
    files: [
      { id: 1, name: '投标函', completed: true },
      { id: 2, name: '法定代表人授权书', completed: true },
      { id: 3, name: '营业执照', completed: true },
      { id: 4, name: '资质证书', completed: false },
      { id: 5, name: '近年财务状况表', completed: false }
    ]
  },
  {
    id: 2,
    name: '技术部分',
    icon: '📄',
    completed: 2,
    total: 6,
    files: [
      { id: 6, name: '技术方案', completed: true },
      { id: 7, name: '项目实施计划', completed: true },
      { id: 8, name: '质量保证措施', completed: false },
      { id: 9, name: '售后服务承诺', completed: false },
      { id: 10, name: '人员配置方案', completed: false },
      { id: 11, name: '设备配置清单', completed: false }
    ]
  },
  {
    id: 3,
    name: '报价部分',
    icon: '💰',
    completed: 1,
    total: 3,
    files: [
      { id: 12, name: '报价一览表', completed: true },
      { id: 13, name: '分项报价表', completed: false },
      { id: 14, name: '报价说明', completed: false }
    ]
  }
])

const selectedFileData = computed(() => {
  let file = null
  for (const section of fileTree.value) {
    file = section.files.find(f => f.id === selectedFile.value)
    if (file) break
  }
  if (!file) return null

  return {
    ...file,
    fields: [
      { id: 1, label: '项目名称', type: 'text', value: '某城市智能交通系统建设项目' },
      { id: 2, label: '投标人名称', type: 'text', value: '某某科技有限公司' },
      { id: 3, label: '投标日期', type: 'text', value: '2024年5月5日' },
      { id: 4, label: '投标说明', type: 'textarea', value: '我方完全响应招标文件的所有要求...' }
    ]
  }
})
</script>

<style scoped>
</style>
