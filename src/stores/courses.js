import { defineStore } from 'pinia';
import { coursesApi } from '@/api';

export const useCoursesStore = defineStore('courses', {
  state: () => ({
    courses: [],
    total: 0,
    current: null,
    loading: false,
    error: null,
  }),
  actions: {
    async fetchCourses(params = {}) {
      this.loading = true;
      try {
        const { data } = await coursesApi.list(params);
        this.courses = data.courses;
        this.total = data.total;
      } catch (err) {
        this.error = err.response?.data?.message || 'Failed to load courses';
      } finally {
        this.loading = false;
      }
    },
    async fetchCourse(id) {
      this.loading = true;
      try {
        const { data } = await coursesApi.get(id);
        this.current = data;
      } catch (err) {
        this.error = err.response?.data?.message || 'Failed to load course';
      } finally {
        this.loading = false;
      }
    },
    async createCourse(payload) {
      const { data } = await coursesApi.create(payload);
      return data;
    },
    async updateCourse(id, payload) {
      await coursesApi.update(id, payload);
    },
    async deleteCourse(id) {
      await coursesApi.remove(id);
      this.courses = this.courses.filter(c => c.id !== id);
    },
    async enroll(id) {
      await coursesApi.enroll(id);
    },
  },
});
