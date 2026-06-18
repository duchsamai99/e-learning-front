<template>
  <v-app>
    <!-- Top bar -->
    <v-app-bar color="grey-darken-4" elevation="1" height="60">
      <v-app-bar-nav-icon color="white" @click="rail = !rail" />

      <v-app-bar-title>
        <span class="text-white font-weight-bold">
          <v-icon icon="mdi-view-dashboard" class="mr-1" color="primary" />
          Back Office
        </span>
      </v-app-bar-title>

      <v-spacer />

      <v-btn variant="text" color="grey-lighten-1" to="/" prepend-icon="mdi-arrow-left" size="small">
        Front Office
      </v-btn>

      <v-menu>
        <template #activator="{ props }">
          <v-btn v-bind="props" icon variant="text" class="ml-2">
            <v-avatar size="34" color="primary">
              <span class="text-white text-caption font-weight-bold">{{ initials }}</span>
            </v-avatar>
          </v-btn>
        </template>
        <v-list min-width="200">
          <v-list-item :subtitle="auth.user?.email">
            <template #title><strong>{{ auth.user?.name }}</strong></template>
          </v-list-item>
          <v-list-item :subtitle="auth.user?.role" prepend-icon="mdi-shield-account">
            <template #title>Role</template>
          </v-list-item>
          <v-divider />
          <v-list-item prepend-icon="mdi-logout" title="Logout" @click="logout" />
        </v-list>
      </v-menu>
    </v-app-bar>

    <!-- Sidebar -->
    <v-navigation-drawer v-model="drawer" :rail="rail" permanent color="grey-darken-3">
      <v-list nav density="compact" class="mt-2">
        <!-- Admin section -->
        <template v-if="auth.isAdmin">
          <v-list-subheader v-if="!rail" class="text-grey-lighten-1">ADMINISTRATION</v-list-subheader>
          <v-list-item
            v-for="item in adminItems"
            :key="item.to"
            :to="item.to"
            :prepend-icon="item.icon"
            :title="item.title"
            active-color="primary"
            rounded="lg"
            color="white"
          />
        </template>

        <!-- Instructor section -->
        <template v-if="auth.isInstructor && !auth.isAdmin">
          <v-divider v-if="auth.isAdmin" class="my-2" />
          <v-list-subheader v-if="!rail" class="text-grey-lighten-1">INSTRUCTOR</v-list-subheader>
          <v-list-item
            v-for="item in instructorItems"
            :key="item.to"
            :to="item.to"
            :prepend-icon="item.icon"
            :title="item.title"
            active-color="primary"
            rounded="lg"
            color="white"
          />
        </template>

        <v-divider class="my-2" />
        <v-list-subheader v-if="!rail" class="text-grey-lighten-1">ACCOUNT</v-list-subheader>
        <v-list-item
          prepend-icon="mdi-logout"
          title="Logout"
          rounded="lg"
          color="white"
          @click="logout"
        />
      </v-list>
    </v-navigation-drawer>

    <v-main>
      <v-container fluid class="pa-6" style="max-width:100%">
        <!-- Breadcrumb -->
        <v-breadcrumbs :items="breadcrumbs" density="compact" class="px-0 pb-4">
          <template #divider><v-icon icon="mdi-chevron-right" size="small" /></template>
        </v-breadcrumbs>

        <router-view />
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useRouter, useRoute } from 'vue-router';

const auth = useAuthStore();
const router = useRouter();
const route = useRoute();

const drawer = ref(true);
const rail = ref(false);

const initials = computed(() => {
  const name = auth.user?.name || '';
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
});

const adminItems = [
  { to: '/admin',              icon: 'mdi-view-dashboard-outline', title: 'Dashboard' },
  { to: '/admin/users',        icon: 'mdi-account-group',          title: 'Users' },
  { to: '/admin/categories',   icon: 'mdi-tag-multiple',           title: 'Categories' },
  { to: '/admin/courses',      icon: 'mdi-laptop',                 title: 'Online Classes' },
  { to: '/admin/classes',      icon: 'mdi-school',                 title: 'In-Person Classes' },
  { to: '/admin/payments',     icon: 'mdi-credit-card-outline',    title: 'Payment History' },
  { to: '/admin/settings',     icon: 'mdi-cog',                    title: 'Settings' },
];

const instructorItems = [
  { to: '/admin/my-courses', icon: 'mdi-bookshelf', title: 'My Online Classes' },
];

const breadcrumbs = computed(() => {
  const crumbs = [{ title: 'Back Office', to: '/admin', disabled: false }];
  const matched = route.matched.filter(r => r.meta?.breadcrumb);
  matched.forEach(r => crumbs.push({ title: r.meta.breadcrumb, disabled: true }));
  return crumbs;
});

function logout() {
  auth.logout();
  router.push('/admin/login');
}
</script>
