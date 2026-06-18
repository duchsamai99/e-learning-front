import { defineStore } from 'pinia';
import { categoriesApi } from '@/api';

export const useCategoriesStore = defineStore('categories', {
  state: () => ({
    categories: [],
    loading: false,
  }),
  actions: {
    async fetch() {
      this.loading = true;
      try {
        const { data } = await categoriesApi.list();
        this.categories = data;
      } finally {
        this.loading = false;
      }
    },
  },
});
