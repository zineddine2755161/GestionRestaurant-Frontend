<script setup>
import { computed,ref,reactive,onMounted } from 'vue'
import { resources } from '../services/resources'
import { all,imageUrl,message } from '../services/api'
const props=defineProps({resource:{type:String,required:true}})
const r=computed(()=>resources[props.resource])
const records=ref([]),page=ref(1),pages=ref(1),total=ref(0),busy=ref(false),error=ref(''),notice=ref(''),editing=ref(false),id=ref(null),form=reactive({}),relations=reactive({}),allPlats=ref([]),query=ref('')
const shown=computed(()=>records.value.filter(row=>Object.values(row).some(v=>typeof v!=='object'&&String(v??'').toLowerCase().includes(query.value.toLowerCase()))))
const fields=computed(()=>r.value.fields.filter(f=>props.resource!=='commandes'||(id.value?f.name==='statut':f.name!=='statut')))
async function load(){busy.value=true;error.value='';try{const result=await r.value.service.list(page.value); records.value=result.items;pages.value=Math.max(1,result.totalPages);total.value=result.total;if(page.value>pages.value){page.value=pages.value;return await load()}}catch(e){error.value=message(e)}finally{busy.value=false}}
async function choices(){for(const f of r.value.fields.filter(f=>f.type==='relation')){relations[f.name]=await all(f.path,f.key)}if(props.resource==='commandes')allPlats.value=(await all('/plats','plats')).filter(p=>p.disponible)}
onMounted(async()=>{await load();try{await choices()}catch(e){error.value=message(e)}})
function dateInput(v){if(!v)return '';const d=new Date(v);return new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,16)}
function start(row=null){error.value='';notice.value='';id.value=row?.id||null;for(const key of Object.keys(form))delete form[key];for(const f of r.value.fields){if(f.type==='file')form[f.name]=null;else if(f.type==='lignes')form[f.name]=[{plat_id:'',quantite:1}];else if(f.type==='datetime-local')form[f.name]=dateInput(row?.[f.name]);else form[f.name]=row?.[f.name]??f.default??(f.type==='checkbox'?false:'')}editing.value=true}
function addLine(){form.lignes.push({plat_id:'',quantite:1})}
function removeLine(i){form.lignes.splice(i,1)}
function fileChange(e){form.photo=e.target.files[0]||null}
async function save(){error.value='';notice.value='';busy.value=true;try{
 const data={};for(const f of fields.value){let value=form[f.name];if(f.type==='file'){if(value){if(value.size>5*1024*1024||!['image/jpeg','image/png','image/webp'].includes(value.type))throw Error('Photo JPG, PNG ou WEBP, maximum 5 Mo');data[f.name]=value}}else if(f.type==='datetime-local'){data[f.name]=new Date(value).toISOString()}else if(['number','relation'].includes(f.type)){data[f.name]=Number(value)}else if(f.type==='password'&&!value&&id.value)continue;else data[f.name]=value}
 if(props.resource==='reservations'&&new Date(data.fin)<=new Date(data.debut))throw Error('La fin doit être après le début.')
 if(props.resource==='commandes'&&!id.value){if(!data.lignes?.length||data.lignes.some(l=>!l.plat_id||+l.quantite<1))throw Error('Ajoutez au moins un plat valide.');data.lignes=data.lignes.map(l=>({plat_id:+l.plat_id,quantite:+l.quantite}));if(new Set(data.lignes.map(l=>l.plat_id)).size!==data.lignes.length)throw Error('Un même plat ne peut apparaître deux fois.')}
 let body=data;if(r.value.multipart){body=new FormData();for(const [key,value] of Object.entries(data))body.append(key,value)}
 if(id.value)await r.value.service.update(id.value,body);else await r.value.service.create(body)
 editing.value=false;await load();await choices();notice.value='Enregistrement réussi.'
 }catch(e){error.value=e.response||e.request?message(e):e.message}finally{busy.value=false}}
async function remove(row){if(!window.confirm('Supprimer cet élément ?'))return;busy.value=true;error.value='';notice.value='';try{await r.value.service.remove(row.id);await load();notice.value='Élément supprimé.'}catch(e){error.value=message(e)}finally{busy.value=false}}
function show(row,key){
 const v=row[key];const f=r.value.fields.find(f=>f.name===key)
 if(f?.type==='relation')return relations[key]?.find(o=>o.id===v)?.[f.display]??v;
 if(['debut','fin','created_at'].includes(key))return v?new Date(v).toLocaleString('fr-CA'):'—'
 if(['prix','prix_unitaire'].includes(key))return Number(v).toFixed(2)+' $'
 if(key==='disponible')return v?'Disponible':'Indisponible'
 if(key==='lignes')return (v||[]).reduce((sum,l)=>sum+Number(l.prix_unitaire)*l.quantite,0).toFixed(2)+' $'
 return v??'—'
}
function changePage(n){page.value=n;load()}
</script>
<template>
 <section class="page-heading"><div><h1>{{r.title}}</h1><p class="muted">{{total}} élément(s)</p></div><button @click="start()">+ Ajouter</button></section>
 <p v-if="error" role="alert" class="error">{{error}}</p><p v-if="notice" role="status" class="success">{{notice}}</p>
 <form v-if="editing" class="editor" @submit.prevent="save">
  <div class="editor-head"><h2>{{id?'Modifier':'Ajouter'}} · {{r.singular}}</h2><button type="button" class="secondary" @click="editing=false">Fermer</button></div>
  <div class="form-grid"><div v-for="f in fields" :key="f.name" :class="{wide:['textarea','lignes'].includes(f.type)}">
  <label v-if="f.type==='checkbox'" class="check-label"><input v-model="form[f.name]" type="checkbox">{{f.label}}</label>
  <label v-else-if="f.type==='textarea'">{{f.label}}<textarea v-model.trim="form[f.name]" :maxlength="f.max" rows="3"></textarea></label>
  <label v-else-if="f.type==='relation'">{{f.label}}<select v-model="form[f.name]" required><option disabled value="">Choisir</option><option v-for="o in relations[f.name]||[]" :value="o.id" :key="o.id">{{o[f.display]}}</option></select></label>
  <label v-else-if="f.type==='select'">{{f.label}}<select v-model="form[f.name]" required><option disabled value="">Choisir</option><option v-for="o in f.items" :key="o" :value="o">{{o}}</option></select></label>
  <label v-else-if="f.type==='file'">{{f.label}}<input type="file" accept="image/jpeg,image/png,image/webp" @change="fileChange"><small>JPG, PNG ou WEBP · 5 Mo max.</small></label>
  <div v-else-if="f.type==='lignes'"><label>{{f.label}}</label><div class="line" v-for="(l,i) in form.lignes" :key="i"><select v-model="l.plat_id" required aria-label="Plat"><option disabled value="">Choisir un plat</option><option v-for="p in allPlats" :value="p.id" :key="p.id">{{p.nom}} — {{p.prix}} $</option></select><input v-model.number="l.quantite" type="number" min="1" required aria-label="Quantité"><button type="button" class="secondary" :disabled="form.lignes.length===1" @click="removeLine(i)">Retirer</button></div><button type="button" class="secondary" @click="addLine">+ Un autre plat</button></div>
  <label v-else>{{f.label}}<input v-model="form[f.name]" :type="f.type" :required="f.required||f.type==='password'&&!id" :maxlength="f.max" :minlength="f.minLength" :min="f.min" :step="f.step" :autocomplete="f.type==='password'?'new-password':undefined"><small v-if="f.type==='password'&&id">Laisser vide pour conserver le mot de passe.</small></label>
  </div></div>
  <div class="actions"><button :disabled="busy">Enregistrer</button><button type="button" class="secondary" @click="editing=false">Annuler</button></div>
 </form>
 <div class="table-panel"><div class="table-toolbar"><input v-model="query" type="search" placeholder="Rechercher dans cette page" aria-label="Rechercher"><button class="secondary" @click="query = ''">Effacer</button><button class="secondary" @click="load">Actualiser</button></div>
 <p v-if="busy&&!records.length" class="empty">Chargement…</p>
 <div v-else class="table-scroll"><table><thead><tr><th v-for="[k,label] in r.columns" :key="k">{{label}}</th><th>Actions</th></tr></thead>
 <tbody><tr v-for="row in shown" :key="row.id"><td v-for="[k] in r.columns" :key="k"><img v-if="k==='photo_url'&&row[k]" class="thumb" :src="imageUrl(row[k])" :alt="row.nom"><span v-else-if="k==='photo_url'">—</span><span v-else>{{show(row,k)}}</span></td><td><div class="row-actions"><button class="secondary" @click="start(row)">Modifier</button><button class="danger" @click="remove(row)">Supprimer</button></div></td></tr><tr v-if="!shown.length"><td :colspan="r.columns.length+1" class="empty">Aucun résultat.</td></tr></tbody></table></div>
 <div class="pagination"><button class="secondary" :disabled="page===1||busy" @click="changePage(page-1)">Précédent</button><span>Page {{page}} sur {{pages}}</span><button class="secondary" :disabled="page>=pages||busy" @click="changePage(page+1)">Suivant</button></div></div>
</template>
