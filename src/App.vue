<template>
  <!-- No layout: render page directly (e.g. admin login) -->
  <router-view v-if="route.meta.layout === 'none'" />

  <!-- Back office layout -->
  <BackOfficeLayout v-else-if="route.meta.layout === 'backoffice'" />

  <!-- Front office layout (default) -->
  <FrontOfficeLayout v-else />
</template>

<script setup>
import { useRoute } from 'vue-router';
import FrontOfficeLayout from '@/layouts/FrontOfficeLayout.vue';
import BackOfficeLayout from '@/layouts/BackOfficeLayout.vue';

const route = useRoute();
</script>
