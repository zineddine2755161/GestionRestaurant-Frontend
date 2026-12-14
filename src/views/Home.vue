<script setup>
import { ref,onMounted } from 'vue'
import { all,imageUrl,message } from '../services/api'
import { useAuth } from '../stores/auth'
const auth=useAuth(),plats=ref([]),error=ref(''),loading=ref(true)
onMounted(async()=>{try{plats.value=(await all('/plats','plats')).filter(p=>p.disponible)}catch(e){error.value=message(e)}finally{loading.value=false}})
</script>
<template>
 <section class="hero"><div class="hero-text"><p class="eyebrow">GestionRestaurant</p><h1>Bienvenue au restaurant</h1><p>Découvrez les plats disponibles et retrouvez les outils de gestion de votre établissement.</p><RouterLink v-if="!auth.logged || auth.staff" class="button" :to="auth.staff?'/gestion/reservations':'/connexion'">{{auth.staff?'Gérer les réservations':'Se connecter'}}</RouterLink></div><div class="hero-art" aria-hidden="true"><div class="plate"><span>R</span></div></div></section>
 <section class="menu-section"><h2>Notre menu</h2><p v-if="loading">Chargement des plats…</p><p v-else-if="error" class="error">{{error}}</p><p v-else-if="!plats.length" class="muted">Aucun plat disponible pour le moment.</p><div v-else class="cards"><article class="dish" v-for="p in plats" :key="p.id"><img v-if="p.photo_url" :src="imageUrl(p.photo_url)" :alt="p.nom"><div v-else class="dish-placeholder">🍽</div><div class="dish-body"><h3>{{p.nom}}</h3><p>{{p.description}}</p><strong>{{Number(p.prix).toFixed(2)}} $</strong></div></article></div></section>
</template>
