import { createRouter, createWebHistory } from 'vue-router';
import HomePage from '@/views/Homepage.vue';


const routes = [
  { 
    path: '/', 
    name: 'Home', 
    component: HomePage 
  },
  { 
    path: '/login', 
    name: 'Login', 
    component: () => import('@/views/Login.vue')
  },
  { 
    path: '/getStarted', 
    name: 'GetStarted', 
    component: () => import('@/views/GetStarted.vue')
  },
  { 
    path: '/dashboard', 
    name: 'Dashboard', 
    component: () => import('@/views/Dashboard.vue')
  },
  { 
    path: '/tickets', 
    name: 'Tickets', 
    component: () => import('@/views/Tickets.vue')
  },
];

const router = createRouter({
  // Use HTML5 history mode (clean URLs)
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

export default router;