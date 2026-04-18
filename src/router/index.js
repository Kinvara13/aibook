import { createRouter, createWebHistory } from 'vue-router'
import Layout from '../layouts/MainLayout.vue'
import Home from '../views/Home.vue'
import PreEvaluation from '../views/PreEvaluation.vue'
import TenderList from '../views/TenderList.vue'
import TenderDetail from '../views/TenderDetail.vue'
import BidList from '../views/BidList.vue'
import ProposalEditor from '../views/ProposalEditor.vue'
import DemoWorkflow from '../views/DemoWorkflow.vue'
import PricingStrategy from '../views/PricingStrategy.vue'
import ProjectCreate from '../views/ProjectCreate.vue'

const routes = [
  {
    path: '/',
    component: Layout,
    redirect: '/home',
    children: [
      {
        path: 'home',
        name: 'Home',
        component: Home
      },
      {
        path: 'pre-evaluation',
        name: 'PreEvaluation',
        component: PreEvaluation
      },
      {
        path: 'tender-list',
        name: 'TenderList',
        component: TenderList
      },
      {
        path: 'tender-detail/:id',
        name: 'TenderDetail',
        component: TenderDetail
      },
      {
        path: 'bid-list',
        name: 'BidList',
        component: BidList
      },
      {
        path: 'proposal-editor',
        name: 'ProposalEditor',
        component: ProposalEditor
      },
      {
        path: 'demo-workflow',
        name: 'DemoWorkflow',
        component: DemoWorkflow
      },
      {
        path: 'pricing-strategy',
        name: 'PricingStrategy',
        component: PricingStrategy
      },
      {
        path: 'project-create',
        name: 'ProjectCreate',
        component: ProjectCreate
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
