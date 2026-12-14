
<script setup>
import { ref,reactive } from 'vue'
import { useRoute,useRouter } from 'vue-router'
import { useAuth } from '../stores/auth'
import { authService,message } from '../services/api'

const props=defineProps({register:Boolean})
const auth=useAuth(),router=useRouter(),route=useRoute(),form=reactive({nom:'',email:'',mot_de_passe:''}),error=ref(''),busy=ref(false)

const showPassword = ref(false)

async function submit(){busy.value=true;error.value='';try{if(props.register){await authService.inscription(form);await router.push('/connexion')}else{await auth.login({email:form.email,mot_de_passe:form.mot_de_passe});const next=route.query.redirect;await router.push(typeof next==='string'&&next.startsWith('/gestion/')?next:'/')}}catch(e){error.value=message(e)}finally{busy.value=false}}
</script>

<template>
  <div class="login-panel">
    <h1>{{register?'Créer un compte':'Connexion'}}</h1>

    <form @submit.prevent="submit">
      <label v-if="register">
        Nom
        <input v-model.trim="form.nom" required maxlength="100" autocomplete="name">
      </label>

      <label>
        Courriel
        <input v-model.trim="form.email" type="email" required autocomplete="email">
      </label>

      <label>
        Mot de passe
        <input v-model="form.mot_de_passe"
          :type="showPassword ? 'text' : 'password'"
          required
          :minlength="register?8:1"
          :autocomplete="register?'new-password':'current-password'">
      </label>

      <button type="button" @click="showPassword = !showPassword">
        {{ showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe' }}
      </button>

      <p v-if="error" role="alert" class="error">{{error}}</p>

      <button :disabled="busy">
        {{busy?'Patientez…':register?'Créer mon compte':'Se connecter'}}
      </button>
    </form>

    <p>
      <RouterLink :to="register?'/connexion':'/inscription'">
        {{register?'Déjà un compte ? Se connecter':'Créer un compte'}}
      </RouterLink>
    </p>
  </div>
</template>
