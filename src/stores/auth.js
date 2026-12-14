import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authService, api, setToken } from '../services/api'
export const useAuth = defineStore('auth',()=>{
 const user=ref(null), token=ref(sessionStorage.getItem('restaurant-token')||''), ready=ref(false)
 const role=computed(()=>user.value?.role?.nom||'')
 const staff=computed(()=>['admin','employe'].includes(role.value))
 const logged=computed(()=>!!user.value)
 function logout(){user.value=null;token.value='';sessionStorage.removeItem('restaurant-token');setToken('')}
 async function initialise(){if(ready.value)return;setToken(token.value);if(token.value){try{user.value=(await authService.profil()).data}catch{logout()}}ready.value=true}
 async function login(body){const {data}=await authService.connexion(body);token.value=data.jeton;setToken(token.value);try{user.value=(await authService.profil()).data;sessionStorage.setItem('restaurant-token',token.value)}catch(e){logout();throw e}}
 api.interceptors.response.use(r=>r,e=>{if(e.response?.status===401 && token.value)logout();return Promise.reject(e)})
 return { user,role,staff,logged,ready,initialise,login,logout }
})
