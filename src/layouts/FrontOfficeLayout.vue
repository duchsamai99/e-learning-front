<template>
  <v-app>
    <!-- ── Custom Navbar ── -->
    <header class="site-nav" :class="{ 'is-solid': navSolid }">
      <div class="nav-inner">

        <!-- Logo -->
        <router-link to="/" class="nav-logo" :class="{ solid: navSolid }">
          <img v-if="siteLogo" :src="siteLogo" alt="Logo" class="site-logo-img" />
          <template v-else>
            <v-icon icon="mdi-school" size="24" class="mr-2" />
            <span>E-Learning</span>
          </template>
        </router-link>

        <!-- Desktop links -->
        <nav class="desktop-nav">

          <!-- Services dropdown -->
          <div class="nav-item has-dropdown">
            <button class="nav-link" @click="toggleMenu('services')">
              Services
              <v-icon icon="mdi-chevron-down" size="16" class="ml-1" :class="{ 'rotate-icon': openMenu==='services' }" />
            </button>
            <div class="dropdown" :class="{ open: openMenu==='services' }">
              <router-link to="/courses" class="dropdown-item" @click="closeAllMenus">
                <span class="di-icon"><v-icon icon="mdi-laptop" size="20" /></span>
                <span>
                  <strong>Online Courses</strong>
                  <small>Self-paced · Video lessons</small>
                </span>
              </router-link>
              <router-link to="/classes" class="dropdown-item" @click="closeAllMenus">
                <span class="di-icon"><v-icon icon="mdi-school" size="20" /></span>
                <span>
                  <strong>In-Person Classes</strong>
                  <small>Live · Expert instructors</small>
                </span>
              </router-link>
            </div>
          </div>

          <!-- About Us dropdown -->
          <div class="nav-item has-dropdown">
            <button class="nav-link" @click="toggleMenu('about')">
              About Us
              <v-icon icon="mdi-chevron-down" size="16" class="ml-1" :class="{ 'rotate-icon': openMenu==='about' }" />
            </button>
            <div class="dropdown" :class="{ open: openMenu==='about' }">
              <a v-for="item in aboutItems" :key="item.id" class="dropdown-item" @click="scrollToSection(item.id)">
                <span class="di-icon"><v-icon :icon="item.icon" size="20" /></span>
                <span><strong>{{ item.label }}</strong></span>
              </a>
            </div>
          </div>

          <a class="nav-link" @click.prevent="scrollTo('contact')">Contact Us</a>

          <!-- My Learning dropdown (authenticated) -->
          <div v-if="auth.isAuthenticated" class="nav-item has-dropdown">
            <button class="nav-link" @click="toggleMenu('learning')">
              My Learning
              <v-icon icon="mdi-chevron-down" size="16" class="ml-1" :class="{ 'rotate-icon': openMenu==='learning' }" />
            </button>
            <div class="dropdown" :class="{ open: openMenu==='learning' }">
              <router-link to="/dashboard" class="dropdown-item" @click="closeAllMenus">
                <span class="di-icon"><v-icon icon="mdi-view-dashboard" size="20" /></span>
                <span><strong>Dashboard</strong><small>Your overview</small></span>
              </router-link>
              <router-link to="/my-courses" class="dropdown-item" @click="closeAllMenus">
                <span class="di-icon"><v-icon icon="mdi-bookshelf" size="20" /></span>
                <span><strong>My Online Courses</strong><small>Continue learning</small></span>
              </router-link>
              <router-link to="/my-registrations" class="dropdown-item" @click="closeAllMenus">
                <span class="di-icon"><v-icon icon="mdi-calendar-check" size="20" /></span>
                <span><strong>My Class Registrations</strong><small>Upcoming sessions</small></span>
              </router-link>
            </div>
          </div>
        </nav>

        <!-- Right side -->
        <div class="nav-right">
          <template v-if="auth.isAuthenticated">
            <v-btn
              v-if="auth.isInstructor || auth.isAdmin"
              to="/admin"
              :color="navSolid ? 'primary' : 'white'"
              :variant="navSolid ? 'tonal' : 'outlined'"
              size="small"
              rounded="lg"
              prepend-icon="mdi-view-dashboard"
              class="mr-2"
            >
              Back Office
            </v-btn>

            <!-- Avatar dropdown -->
            <div class="nav-item has-dropdown">
              <button class="avatar-btn" @click="toggleMenu('user')">
                <span class="avatar-circle">{{ auth.user?.name?.charAt(0).toUpperCase() }}</span>
              </button>
              <div class="dropdown dropdown-right" :class="{ open: openMenu==='user' }">
                <div class="dropdown-header">
                  <strong>{{ auth.user?.name }}</strong>
                  <small>{{ auth.user?.email }}</small>
                </div>
                <div class="dropdown-divider" />
                <router-link to="/profile" class="dropdown-item" @click="closeAllMenus">
                  <span class="di-icon"><v-icon icon="mdi-account-circle" size="20" /></span>
                  <span><strong>Profile</strong></span>
                </router-link>
                <div class="dropdown-divider" />
                <button class="dropdown-item danger" @click="logout">
                  <span class="di-icon"><v-icon icon="mdi-logout" size="20" /></span>
                  <span><strong>Logout</strong></span>
                </button>
              </div>
            </div>
          </template>

          <template v-else>
            <router-link to="/login" class="nav-link">Log In</router-link>
            <router-link to="/register" class="btn-signup">Sign Up Free</router-link>
          </template>
        </div>

        <!-- Mobile hamburger -->
        <button class="hamburger" @click="mobileDrawer = true">
          <v-icon icon="mdi-menu" size="26" />
        </button>
      </div>
    </header>

    <!-- Mobile Drawer -->
    <v-navigation-drawer v-model="mobileDrawer" temporary location="right" width="290">
      <div class="pa-4 d-flex align-center">
        <v-icon icon="mdi-school" color="primary" size="26" class="mr-2" />
        <span class="font-weight-bold text-body-1">E-Learning</span>
        <v-spacer />
        <v-btn icon variant="text" size="small" @click="mobileDrawer=false">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </div>
      <v-divider />

      <v-list nav class="px-2 pt-2">
        <v-list-subheader>OUR SERVICES</v-list-subheader>
        <v-list-item to="/courses" prepend-icon="mdi-laptop" rounded="lg" @click="mobileDrawer=false">
          <v-list-item-title>Online Courses</v-list-item-title>
          <v-list-item-subtitle>Self-paced video lessons</v-list-item-subtitle>
        </v-list-item>
        <v-list-item to="/classes" prepend-icon="mdi-school" rounded="lg" @click="mobileDrawer=false">
          <v-list-item-title>In-Person Classes</v-list-item-title>
          <v-list-item-subtitle>Live instructor sessions</v-list-item-subtitle>
        </v-list-item>
        <v-list-item title="About Us" prepend-icon="mdi-information-outline" rounded="lg" @click="mobileDrawer=false; scrollTo('about')" />
        <v-list-item title="Contact Us" prepend-icon="mdi-email-outline" rounded="lg" @click="mobileDrawer=false; scrollTo('contact')" />

        <template v-if="auth.isAuthenticated">
          <v-divider class="my-2" />
          <v-list-subheader>MY LEARNING</v-list-subheader>
          <v-list-item to="/dashboard" title="Dashboard" prepend-icon="mdi-view-dashboard" rounded="lg" @click="mobileDrawer=false" />
          <v-list-item to="/my-courses" title="My Online Courses" prepend-icon="mdi-bookshelf" rounded="lg" @click="mobileDrawer=false" />
          <v-list-item to="/my-registrations" title="My Class Registrations" prepend-icon="mdi-calendar-check" rounded="lg" @click="mobileDrawer=false" />
          <v-list-item to="/profile" title="Profile" prepend-icon="mdi-account-circle" rounded="lg" @click="mobileDrawer=false" />
          <v-list-item v-if="auth.isInstructor || auth.isAdmin" to="/admin" title="Back Office" prepend-icon="mdi-cog" rounded="lg" @click="mobileDrawer=false" />
          <v-divider class="my-2" />
          <v-list-item title="Logout" prepend-icon="mdi-logout" base-color="error" rounded="lg" @click="logout" />
        </template>
        <template v-else>
          <v-divider class="my-3" />
          <div class="px-2 d-flex flex-column" style="gap:10px">
            <v-btn to="/login" variant="outlined" color="primary" block rounded="lg" @click="mobileDrawer=false">Log In</v-btn>
            <v-btn to="/register" color="primary" block rounded="lg" @click="mobileDrawer=false">Sign Up Free</v-btn>
          </div>
        </template>
      </v-list>
    </v-navigation-drawer>

    <v-main style="padding-top:0">
      <router-view />
    </v-main>

    <!-- Footer -->
    <v-footer color="grey-darken-4" class="mt-auto pt-10 pb-6">
      <v-container style="max-width:1320px">
        <v-row>
          <v-col cols="12" md="4" class="mb-4">
            <div class="d-flex align-center mb-3">
              <v-icon icon="mdi-school" color="primary" size="26" class="mr-2" />
              <span class="text-white font-weight-bold text-h6">E-Learning</span>
            </div>
            <p class="text-grey-lighten-1 text-body-2" style="line-height:1.7">
              Learn without limits. Expert-led online courses and live in-person classes to grow your skills.
            </p>
          </v-col>
          <v-col cols="6" md="2">
            <div class="text-white font-weight-semibold mb-3 text-body-2 text-uppercase" style="letter-spacing:.06em">Courses</div>
            <div class="mb-2"><router-link to="/courses" class="footer-link">Online Courses</router-link></div>
            <div class="mb-2"><router-link to="/classes" class="footer-link">In-Person Classes</router-link></div>
          </v-col>
          <v-col cols="6" md="2">
            <div class="text-white font-weight-semibold mb-3 text-body-2 text-uppercase" style="letter-spacing:.06em">Company</div>
            <div class="mb-2"><router-link to="/about" class="footer-link">About Us</router-link></div>
            <div class="mb-2"><router-link to="/contact" class="footer-link">Contact Us</router-link></div>
          </v-col>
          <v-col cols="6" md="2">
            <div class="text-white font-weight-semibold mb-3 text-body-2 text-uppercase" style="letter-spacing:.06em">Account</div>
            <div class="mb-2"><router-link to="/login" class="footer-link">Log In</router-link></div>
            <div class="mb-2"><router-link to="/register" class="footer-link">Sign Up Free</router-link></div>
          </v-col>
        </v-row>
        <v-divider color="grey-darken-2" class="my-6" />
        <div class="text-grey text-caption text-center">
          &copy; {{ year }} E-Learning Platform. All rights reserved.
        </div>
      </v-container>
    </v-footer>
  </v-app>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useRouter, useRoute } from 'vue-router';
import { settingsApi } from '@/api';

const auth = useAuthStore();
const router = useRouter();
const route = useRoute();
const mobileDrawer = ref(false);
const navSolid = ref(false);
const siteLogo = ref('');

const aboutItems = [
  { id: 'about-profile',  label: 'Company Profile',       icon: 'mdi-domain' },
  { id: 'about-mission',  label: 'Vision & Mission',      icon: 'mdi-eye-outline' },
  { id: 'about-values',   label: 'Core Values',           icon: 'mdi-star-outline' },
  { id: 'about-team',     label: 'Management Team',       icon: 'mdi-account-group-outline' },
  { id: 'about-news',     label: 'Latest News',           icon: 'mdi-newspaper-variant-outline' },
  { id: 'contact',        label: 'Careers',               icon: 'mdi-briefcase-outline' },
];
const openMenu = ref('');
const year = new Date().getFullYear();

function toggleMenu(name) {
  openMenu.value = openMenu.value === name ? '' : name;
}
function closeAllMenus() {
  openMenu.value = '';
}

onMounted(() => {
  document.addEventListener('click', handleOutsideClick);
});
onUnmounted(() => {
  document.removeEventListener('click', handleOutsideClick);
});
function handleOutsideClick(e) {
  if (!e.target.closest('.has-dropdown')) {
    openMenu.value = '';
  }
}

function onScroll() {
  navSolid.value = route.path !== '/' || window.scrollY > 50;
}
watch(() => route.path, onScroll);

onMounted(async () => {
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  try {
    const { data } = await settingsApi.public();
    siteLogo.value = data.site_logo || '';
  } catch { /* no logo set yet */ }
});
onUnmounted(() => window.removeEventListener('scroll', onScroll));

function scrollTo(id) {
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else {
    router.push('/').then(() => {
      setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 300);
    });
  }
}

function scrollToSection(id) {
  closeAllMenus();
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else {
    router.push('/').then(() => {
      setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 300);
    });
  }
}

function logout() {
  auth.logout();
  mobileDrawer.value = false;
  openMenu.value = '';
  router.push('/');
}
</script>

<style scoped>
/* ── Navbar shell ── */
.site-nav {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  transition: background 0.3s ease, backdrop-filter 0.3s ease, box-shadow 0.3s ease;
  /* Default: transparent with dark gradient so white text reads on video */
  background: linear-gradient(to bottom, rgba(0, 0, 0, 0.55) 0%, rgba(0,0,0,0) 100%);
}
.site-nav.is-solid {
  background: #ffffff;
  box-shadow: 0 2px 16px rgba(0, 0, 0, 0.10);
  backdrop-filter: none;
}

/* ── Nav inner layout ── */
.nav-inner {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  max-width: 1320px;
  margin: 0 auto;
  padding: 0 24px;
  height: 76px;
  gap: 16px;
}

/* ── Logo ── */
.nav-logo {
  display: flex;
  align-items: center;
  font-size: 1.15rem;
  font-weight: 700;
  color: #fff;
  text-decoration: none;
  letter-spacing: -0.01em;
  white-space: nowrap;
  margin-right: 12px;
  transition: color 0.3s;
}
.is-solid .nav-logo { color: #1976d2; }
.site-logo-img {
  height: 58px;
  max-width: 220px;
  object-fit: contain;
  mix-blend-mode: multiply;
}

/* ── Desktop nav ── */
.desktop-nav {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 2px;
}
@media (max-width: 900px) { .desktop-nav { display: none; } }

/* ── Nav link ── */
.nav-link {
  display: flex;
  align-items: center;
  padding: 8px 14px;
  border-radius: 8px;
  border: none;
  background: none;
  font-size: 0.9rem;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.95);
  text-decoration: none;
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
  white-space: nowrap;
}
.nav-link:hover { background: rgba(255,255,255,0.15); }
.is-solid .nav-link { color: #334155; }
.is-solid .nav-link:hover { background: #f1f5f9; color: #1976d2; }
.nav-link.router-link-active { font-weight: 600; }
.is-solid .nav-link.router-link-active { color: #1976d2; }

/* ── Dropdown ── */
.nav-item { position: relative; }
.dropdown {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  box-shadow: 0 12px 40px rgba(0,0,0,0.14);
  min-width: 260px;
  padding: 8px;
  opacity: 0;
  pointer-events: none;
  transform: translateY(-8px);
  transition: opacity 0.18s, transform 0.18s;
  z-index: 100;
}
.dropdown.open {
  opacity: 1;
  pointer-events: all;
  transform: translateY(0);
}
.dropdown-right { left: auto; right: 0; }

.dropdown-header {
  padding: 12px 14px 10px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.dropdown-header strong { font-size: 0.95rem; color: #1e293b; }
.dropdown-header small { font-size: 0.8rem; color: #94a3b8; }

.dropdown-divider { height: 1px; background: #f1f5f9; margin: 4px 0; }

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 10px;
  border: none;
  background: none;
  text-decoration: none;
  color: #1e293b;
  width: 100%;
  cursor: pointer;
  transition: background 0.15s;
  text-align: left;
}
.dropdown-item:hover { background: #f8faff; }
.dropdown-item.danger { color: #dc2626; }
.dropdown-item.danger:hover { background: #fff5f5; }

.di-icon {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: #f0f4ff;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: #1976d2;
}
.danger .di-icon { background: #fff0f0; color: #dc2626; }

.dropdown-item strong { display: block; font-size: 0.9rem; line-height: 1.3; }
.dropdown-item small { display: block; font-size: 0.78rem; color: #94a3b8; margin-top: 1px; }

/* ── Right side ── */
.nav-right {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
}
@media (max-width: 900px) { .nav-right { display: none; } }

/* ── Avatar ── */
.avatar-btn {
  border: none;
  background: none;
  cursor: pointer;
  padding: 4px;
}
.avatar-circle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: #1976d2;
  color: #fff;
  font-weight: 700;
  font-size: 0.95rem;
  transition: box-shadow 0.15s;
}
.avatar-btn:hover .avatar-circle { box-shadow: 0 0 0 3px rgba(25,118,210,0.25); }

/* ── Sign up button ── */
.btn-signup {
  display: flex;
  align-items: center;
  padding: 8px 18px;
  border-radius: 8px;
  background: #1976d2;
  color: #fff;
  font-size: 0.88rem;
  font-weight: 600;
  text-decoration: none;
  transition: background 0.15s, transform 0.1s;
  white-space: nowrap;
}
.btn-signup:hover { background: #1565c0; transform: translateY(-1px); }

/* ── Rotate chevron ── */
.rotate-icon { transform: rotate(180deg); transition: transform 0.2s; }

/* ── Hamburger ── */
.hamburger {
  display: none;
  border: none;
  background: none;
  cursor: pointer;
  color: #fff;
  justify-content: flex-end;
  padding: 4px;
}
.is-solid .hamburger { color: #334155; }
@media (max-width: 900px) { .hamburger { display: flex; } }

/* ── Footer links ── */
.footer-link {
  color: #94a3b8;
  font-size: 0.875rem;
  text-decoration: none;
  transition: color 0.15s;
}
.footer-link:hover { color: #fff; }
</style>
