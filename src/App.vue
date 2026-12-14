
<script setup>
import { useAuth } from './stores/auth'
import { useRouter } from 'vue-router'
import { resources } from './services/resources'
import { computed, ref, watch } from 'vue'
const auth=useAuth(),router=useRouter(),open=ref(false)
const links=computed(()=>Object.entries(resources).filter(([,v])=>!v.admin||auth.role==='admin'))
watch(()=>router.currentRoute.value.path,()=>open.value=false)
function logout(){auth.logout();router.push('/')}
</script>

<template>
  <header class="header"><div class="nav-container">
  <RouterLink class="brand" to="/"><span class="brand-mark">R</span> GestionRestaurant</RouterLink>
  <button class="mobile-toggle secondary" @click="open=!open" :aria-expanded="open">{{ open ? 'Fermer' : 'Menu' }}</button>
  <nav :class="{open}"><RouterLink to="/">Accueil</RouterLink><template v-if="auth.staff"><RouterLink v-for="[key,r] in links" :key="key" :to="'/gestion/'+key">{{r.title}}</RouterLink></template></nav>
  <div class="account"><template v-if="auth.logged"><span>{{auth.user.nom}} · {{auth.role}}</span><button class="secondary" @click="logout">Déconnexion</button></template><RouterLink v-else class="button" to="/connexion">Connexion</RouterLink></div>
  </div></header>
  <main class="container"><RouterView :key="$route.path"/></main>
  <footer>GestionRestaurant · Équipe IFM-30-9</footer>
</template>
