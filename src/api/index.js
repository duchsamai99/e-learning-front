import api from './axios';

export const authApi = {
  register: data => api.post('/auth/register', data),
  login: data => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
  updateMe: data => api.put('/auth/me', data),
};

export const coursesApi = {
  list: params => api.get('/courses', { params }),
  get: id => api.get(`/courses/${id}`),
  create: data => api.post('/courses', data),
  update: (id, data) => api.put(`/courses/${id}`, data),
  remove: id => api.delete(`/courses/${id}`),
  enroll: id => api.post(`/courses/${id}/enroll`),
  reviews: id => api.get(`/courses/${id}/reviews`),
  addReview: (id, data) => api.post(`/courses/${id}/reviews`, data),
};

export const lessonsApi = {
  byCourse: courseId => api.get(`/lessons/course/${courseId}`),
  get: id => api.get(`/lessons/${id}`),
  create: data => api.post('/lessons', data),
  update: (id, data) => api.put(`/lessons/${id}`, data),
  remove: id => api.delete(`/lessons/${id}`),
  complete: id => api.post(`/lessons/${id}/complete`),
};

export const categoriesApi = {
  list: () => api.get('/categories'),
  create: data => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  remove: id => api.delete(`/categories/${id}`),
};

export const settingsApi = {
  get:            params => api.get('/settings', { params }),
  update:         data   => api.put('/settings', { settings: data }),
  public:         ()     => api.get('/settings/public'),
  paymentMethods: ()     => api.get('/settings/payment-methods'),
};

export const classApi = {
  list:          params    => api.get('/classes', { params }),
  get:           id        => api.get(`/classes/${id}`),
  create:        data      => api.post('/classes', data),
  update:        (id,data) => api.put(`/classes/${id}`, data),
  remove:        id        => api.delete(`/classes/${id}`),
  slots:         id        => api.get(`/classes/${id}/slots`),
  addSlot:       (id,data) => api.post(`/classes/${id}/slots`, data),
  updateSlot:    (sid,data)=> api.put(`/classes/slots/${sid}`, data),
  deleteSlot:    sid       => api.delete(`/classes/slots/${sid}`),
  registrations: id        => api.get(`/classes/${id}/registrations`),
};

export const paymentApi = {
  initiate:        data    => api.post('/payment/initiate', data),
  initiateCourse:  data    => api.post('/payment/initiate-course', data),
  status:          tranId  => api.get(`/payment/status/${tranId}`),
  myRegistrations: ()      => api.get('/payment/my-registrations'),
  all:             params  => api.get('/payment/all', { params }),
};

export const quizApi = {
  byCourse:       courseId  => api.get(`/quiz/course/${courseId}`),
  create:         data      => api.post('/quiz', data),
  update:         (id,data) => api.put(`/quiz/${id}`, data),
  remove:         id        => api.delete(`/quiz/${id}`),
  addQuestion:    (id,data) => api.post(`/quiz/${id}/questions`, data),
  updateQuestion: (qid,data)=> api.put(`/quiz/questions/${qid}`, data),
  deleteQuestion: qid       => api.delete(`/quiz/questions/${qid}`),
  submit:         (id,data) => api.post(`/quiz/${id}/submit`, data),
  certificate:    courseId  => api.get(`/quiz/certificate/${courseId}`),
};

export const uploadApi = {
  video: file => {
    const form = new FormData();
    form.append('video', file);
    return api.post('/upload/video', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  thumbnail: file => {
    const form = new FormData();
    form.append('thumbnail', file);
    return api.post('/upload/thumbnail', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  document: file => {
    const form = new FormData();
    form.append('document', file);
    return api.post('/upload/document', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

export const usersApi = {
  list: () => api.get('/users'),
  enrollments: () => api.get('/users/enrollments'),
  myCourses: () => api.get('/users/my-courses'),
  stats: () => api.get('/users/stats'),
};
