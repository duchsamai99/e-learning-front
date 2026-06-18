import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const routes = [
  // ─── Front Office ───────────────────────────────────────────────
  {
    path: '/',
    component: () => import('@/views/front/HomeView.vue'),
  },
  {
    path: '/login',
    component: () => import('@/views/front/LoginView.vue'),
    meta: { guest: true },
  },
  {
    path: '/register',
    component: () => import('@/views/front/RegisterView.vue'),
    meta: { guest: true },
  },
  {
    path: '/courses',
    component: () => import('@/views/front/CoursesView.vue'),
  },
  {
    path: '/about',
    component: () => import('@/views/front/AboutView.vue'),
  },
  {
    path: '/contact',
    component: () => import('@/views/front/ContactView.vue'),
  },
  {
    path: '/courses/:id',
    component: () => import('@/views/front/CourseDetailView.vue'),
  },
  {
    path: '/courses/:id/learn',
    component: () => import('@/views/front/LearnView.vue'),
    meta: { auth: true, layout: 'none' },
  },
  {
    path: '/courses/:id/checkout',
    component: () => import('@/views/front/CourseCheckoutView.vue'),
    meta: { auth: true },
  },
  {
    path: '/courses/:id/quiz',
    component: () => import('@/views/front/QuizView.vue'),
    meta: { auth: true },
  },
  {
    path: '/courses/:id/certificate',
    component: () => import('@/views/front/CertificateView.vue'),
    meta: { auth: true },
  },
  {
    path: '/dashboard',
    component: () => import('@/views/front/DashboardView.vue'),
    meta: { auth: true },
  },
  {
    path: '/my-courses',
    component: () => import('@/views/front/MyCoursesView.vue'),
    meta: { auth: true },
  },
  {
    path: '/profile',
    component: () => import('@/views/front/ProfileView.vue'),
    meta: { auth: true },
  },
  {
    path: '/classes',
    component: () => import('@/views/front/ClassesView.vue'),
  },
  {
    path: '/classes/:id',
    component: () => import('@/views/front/ClassDetailView.vue'),
  },
  {
    path: '/payment/checkout',
    component: () => import('@/views/front/PaymentCheckoutView.vue'),
    meta: { auth: true },
  },
  {
    path: '/payment/result',
    component: () => import('@/views/front/PaymentResultView.vue'),
    meta: { auth: true },
  },
  {
    path: '/payment/cancel',
    component: () => import('@/views/front/PaymentResultView.vue'),
    meta: { auth: true },
  },
  {
    path: '/my-registrations',
    component: () => import('@/views/front/MyRegistrationsView.vue'),
    meta: { auth: true },
  },

  // ─── Back Office ─────────────────────────────────────────────────
  {
    path: '/admin/login',
    component: () => import('@/views/backoffice/LoginView.vue'),
    meta: { layout: 'none', adminGuest: true },
  },
  {
    path: '/admin',
    component: () => import('@/views/backoffice/OverviewView.vue'),
    meta: { layout: 'backoffice', auth: true, role: 'instructor' },
  },
  {
    path: '/admin/users',
    component: () => import('@/views/backoffice/UsersView.vue'),
    meta: { layout: 'backoffice', auth: true, role: 'admin', breadcrumb: 'Users' },
  },
  {
    path: '/admin/categories',
    component: () => import('@/views/backoffice/CategoriesView.vue'),
    meta: { layout: 'backoffice', auth: true, role: 'admin', breadcrumb: 'Categories' },
  },
  {
    path: '/admin/courses',
    component: () => import('@/views/backoffice/CoursesView.vue'),
    meta: { layout: 'backoffice', auth: true, role: 'admin', breadcrumb: 'Online Classes' },
  },
  {
    path: '/admin/my-courses',
    component: () => import('@/views/backoffice/MyCoursesView.vue'),
    meta: { layout: 'backoffice', auth: true, role: 'instructor', breadcrumb: 'My Online Classes' },
  },
  {
    path: '/admin/my-courses/new',
    component: () => import('@/views/backoffice/CourseFormView.vue'),
    meta: { layout: 'backoffice', auth: true, role: 'instructor', breadcrumb: 'New Online Class' },
  },
  {
    path: '/admin/my-courses/:id/edit',
    component: () => import('@/views/backoffice/CourseFormView.vue'),
    meta: { layout: 'backoffice', auth: true, role: 'instructor', breadcrumb: 'Edit Online Class' },
  },
  {
    path: '/admin/my-courses/:id/lessons',
    component: () => import('@/views/backoffice/LessonsView.vue'),
    meta: { layout: 'backoffice', auth: true, role: 'instructor', breadcrumb: 'Lessons' },
  },
  {
    path: '/admin/payments',
    component: () => import('@/views/backoffice/PaymentsView.vue'),
    meta: { layout: 'backoffice', auth: true, role: 'admin', breadcrumb: 'Payment History' },
  },
  {
    path: '/admin/settings',
    component: () => import('@/views/backoffice/SettingsView.vue'),
    meta: { layout: 'backoffice', auth: true, role: 'admin', breadcrumb: 'Settings' },
  },
  {
    path: '/admin/classes',
    component: () => import('@/views/backoffice/ClassesView.vue'),
    meta: { layout: 'backoffice', auth: true, role: 'instructor', breadcrumb: 'In-Person Classes' },
  },
  {
    path: '/admin/classes/:id/slots',
    component: () => import('@/views/backoffice/ClassSlotsView.vue'),
    meta: { layout: 'backoffice', auth: true, role: 'instructor', breadcrumb: 'Slots' },
  },
  {
    path: '/admin/classes/:id/registrations',
    component: () => import('@/views/backoffice/ClassRegistrationsView.vue'),
    meta: { layout: 'backoffice', auth: true, role: 'instructor', breadcrumb: 'Registrations' },
  },
  {
    path: '/admin/my-courses/:id/quiz',
    component: () => import('@/views/backoffice/QuizView.vue'),
    meta: { layout: 'backoffice', auth: true, role: 'instructor', breadcrumb: 'Quiz' },
  },

  // ─── 404 ─────────────────────────────────────────────────────────
  {
    path: '/:pathMatch(.*)*',
    component: () => import('@/views/front/NotFoundView.vue'),
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
});

router.beforeEach(async (to) => {
  const auth = useAuthStore();
  if (auth.token && !auth.user) await auth.fetchMe();

  // Back office protected routes → redirect to admin login
  if (to.meta.auth && !auth.isAuthenticated && to.path.startsWith('/admin')) {
    return '/admin/login';
  }

  // Back office login page → redirect to admin if already logged in
  if (to.meta.adminGuest && auth.isAuthenticated && (auth.isAdmin || auth.isInstructor)) {
    return '/admin';
  }

  // Front office auth routes → redirect to front login
  if (to.meta.auth && !auth.isAuthenticated) return '/login';
  if (to.meta.guest && auth.isAuthenticated) return '/dashboard';
  if (to.meta.role === 'admin' && !auth.isAdmin) return '/admin/login';
  if (to.meta.role === 'instructor' && !auth.isInstructor) return '/admin/login';
});

export default router;
