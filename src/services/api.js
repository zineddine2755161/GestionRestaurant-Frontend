import axios from 'axios'
export const api = axios.create({baseURL: import.meta.env.VITE_API_URL || '/backend'})
export function setToken(token){ if(token) api.defaults.headers.common.Authorization='Bearer '+token; else delete api.defaults.headers.common.Authorization }
export function message(e){return e.response?.data?.message || e.response?.data?.erreurs?.map(x=>x.champ+': '+x.message).join(', ') || 'Impossible de communiquer avec le serveur. Vérifiez le backend.'}
export const authService={
  connexion:b=>api.post('/api/auth/connexion',b),
  inscription:b=>api.post('/api/auth/inscription',b),
  profil:()=>api.get('/api/utilisateurs/moi'),
  changerRole:(id,role)=>api.patch('/api/utilisateurs/'+id+'/role',{role}),
  roles:()=>api.get('/api/roles')
}
export const rows=(data,key)=>Array.isArray(data)?data:data.items || data[key] || []
export async function all(path,key){
  const result=[]; let page=1; let totalPages=1;
  do {const {data}=await api.get(path,{params:{page,limit:100}}); result.push(...rows(data,key)); totalPages=data.totalPages||1; page++} while(page<=totalPages);
  return result
}
export const service=(path,key)=>({
  list:async(page=1)=>{const {data}=await api.get(path,{params:{page,limit:10}});return {items:rows(data,key),totalPages:data.totalPages||1,total:data.total??rows(data,key).length}},
  all:()=>all(path,key),
  create:b=>api.post(path,b),
  update:(id,b)=>api.put(path+'/'+id,b),
  remove:id=>api.delete(path+'/'+id)
})
export const commandesService={...service('/commandes','commandes'),details:id=>api.get('/commandes/'+id),update:(id,b)=>api.patch('/commandes/'+id+'/statut',{statut:b.statut})}
export const annulerReservation=id=>api.patch('/reservations/'+id+'/annuler')
export function imageUrl(path){if(!path)return ''; return path.startsWith('/uploads/')?(import.meta.env.VITE_API_URL||'/backend')+path:path}
