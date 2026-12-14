import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import Home from './views/Home.vue'
import Login from './views/Login.vue'
import Gestion from './views/Gestion.vue'
import { useAuth } from './stores/auth'
import { resources } from './services/resources'
import './style.css'
const pinia=createPinia()
const router=createRouter({history:createWebHistory(),scrollBehavior:()=>({top:0}),routes:[
 {path:'/',component:Home},
 {path:'/connexion',component:Login},
 {path:'/inscription',component:Login,props:{register:true}},
 ...Object.keys(resources).map(key=>({path:'/gestion/'+key,component:Gestion,props:{resource:key},meta:{staff:true,admin:!!resources[key].admin}})),
 {path:'/:pathMatch(.*)*',redirect:'/'}
]})
router.beforeEach(async to=>{const auth=useAuth(pinia);await auth.initialise();if(to.meta.staff&&!auth.logged)return {path:'/connexion',query:{redirect:to.fullPath}};if(to.meta.staff&&!auth.staff||to.meta.admin&&auth.role!=='admin')return '/';return true})
createApp(App).use(pinia).use(router).mount('#app')
