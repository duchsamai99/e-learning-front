<template>
  <div>
    <!-- Hero -->
    <v-sheet color="primary" class="py-16">
      <v-container style="max-width:900px">
        <v-row justify="center">
          <v-col cols="12" class="text-center">
            <h1 class="text-h3 font-weight-bold text-white mb-4">About Us</h1>
            <p class="text-h6 text-white opacity-90">
              We believe that education should be accessible to everyone, everywhere.
            </p>
          </v-col>
        </v-row>
      </v-container>
    </v-sheet>

    <!-- Mission -->
    <v-container style="max-width:900px" class="py-14">
      <v-row align="center" class="mb-14">
        <v-col cols="12" md="6">
          <h2 class="text-h4 font-weight-bold mb-4">Our Mission</h2>
          <p class="text-body-1 text-grey-darken-2 mb-3">
            E-Learning is a modern online education platform built to connect passionate learners with expert instructors around the world.
          </p>
          <p class="text-body-1 text-grey-darken-2">
            We offer high-quality courses across web development, data science, design, and more — empowering people to grow their skills and advance their careers.
          </p>
        </v-col>
        <v-col cols="12" md="6" class="text-center">
          <v-icon icon="mdi-school" size="160" color="primary" class="opacity-20" />
        </v-col>
      </v-row>

      <v-divider class="mb-14" />

      <!-- Stats -->
      <v-row class="mb-14">
        <v-col cols="6" md="3" class="text-center" v-for="stat in stats" :key="stat.label">
          <div class="text-h4 font-weight-bold text-primary mb-1">{{ stat.value }}</div>
          <div class="text-body-2 text-grey-darken-1">{{ stat.label }}</div>
        </v-col>
      </v-row>

      <v-divider class="mb-14" />

      <!-- Values -->
      <h2 class="text-h4 font-weight-bold text-center mb-8">Our Values</h2>
      <v-row>
        <v-col cols="12" sm="6" md="4" v-for="v in values" :key="v.title">
          <v-card variant="outlined" rounded="lg" class="pa-2 h-100">
            <v-card-text class="text-center">
              <v-icon :icon="v.icon" size="48" :color="v.color" class="mb-3" />
              <div class="text-h6 font-weight-bold mb-2">{{ v.title }}</div>
              <p class="text-body-2 text-grey-darken-1">{{ v.desc }}</p>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>

      <v-divider class="my-14" />

      <!-- Team -->
      <h2 class="text-h4 font-weight-bold text-center mb-8">Meet the Team</h2>
      <v-row justify="center">
        <v-col cols="12" sm="6" md="4" v-for="member in team" :key="member.name">
          <v-card rounded="lg" variant="outlined" class="text-center pa-4">
            <v-avatar size="80" :color="member.color" class="mb-3">
              <span class="text-h5 text-white font-weight-bold">{{ member.initials }}</span>
            </v-avatar>
            <div class="text-h6 font-weight-bold">{{ member.name }}</div>
            <div class="text-body-2 text-primary">{{ member.role }}</div>
            <p class="text-body-2 text-grey mt-2">{{ member.bio }}</p>
          </v-card>
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script setup>
const stats = [
  { value: '500+', label: 'Courses' },
  { value: '10K+', label: 'Students' },
  { value: '100+', label: 'Instructors' },
  { value: '50+', label: 'Categories' },
];

const values = [
  { icon: 'mdi-lightbulb-outline', color: 'warning', title: 'Innovation', desc: 'We constantly evolve our platform with the latest learning technologies.' },
  { icon: 'mdi-account-group-outline', color: 'primary', title: 'Community', desc: 'We foster a supportive community of learners and instructors worldwide.' },
  { icon: 'mdi-star-outline', color: 'success', title: 'Quality', desc: 'Every course is reviewed to ensure the highest educational standards.' },
  { icon: 'mdi-earth', color: 'info', title: 'Accessibility', desc: 'Education should have no borders — learn from anywhere, anytime.' },
  { icon: 'mdi-shield-check-outline', color: 'error', title: 'Integrity', desc: 'We are transparent, honest, and committed to our learners\' success.' },
  { icon: 'mdi-rocket-launch-outline', color: 'purple', title: 'Growth', desc: 'We believe in continuous growth — for our students and ourselves.' },
];

const team = [
  { name: 'Sarah Johnson', role: 'CEO & Co-Founder', initials: 'SJ', color: 'primary', bio: 'Former educator with 15 years of experience in online learning.' },
  { name: 'David Chen', role: 'CTO & Co-Founder', initials: 'DC', color: 'success', bio: 'Full-stack engineer passionate about building scalable EdTech solutions.' },
  { name: 'Aisha Patel', role: 'Head of Content', initials: 'AP', color: 'warning', bio: 'Curriculum designer ensuring every course meets world-class standards.' },
];
</script>
