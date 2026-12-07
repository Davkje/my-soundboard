<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <header>
    ç
    <div class="wrapper">
      <nav>
        <RouterLink to="/">Home</RouterLink>
        <RouterLink to="/about">About</RouterLink>
      </nav>
    </div>
  </header>

  <RouterView />
</template>

<style lang="scss" scoped>
header {
  display: flex;
  justify-content: end;
  nav {
    display: flex;
    a {
      text-decoration: none;
      color: var(--color-text);
    }
  }
}

nav a.router-link-exact-active {
  color: white;
}

nav a:hover {
  color: rgb(20, 20, 226);
}

nav a {
  display: inline-block;
  padding: 0 1rem;
}
</style>
