// Offline. Use the temporary React 18.3.1 and react-test-renderer set from hel582-screen-check.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const ts = require('typescript')
const renderer = require('react-test-renderer')
const React = require(require.resolve('react', { paths: [require.resolve('react-test-renderer')] }))
const { act } = renderer
const read = name => fs.readFileSync('native/src/' + name,'utf8')
const track = read('screens/TrackCaloriesScreen.tsx')
const add = read('screens/AddIngredientScreen.tsx')
const env = { API_BASE_URL:'https://fixture.invalid', React, ...React, AbortController, setTimeout, clearTimeout,
  Image:'Image', Switch:'Switch', Text:'Text', View:'View', Pressable:'Pressable',
  AppState:{addEventListener:(_,cb)=>{env.appState=cb;return { remove(){} }}},
  FormData:class { append(name, photo){ this[name] = photo } },
  FileReader:class { readAsDataURL(blob){ this.result='data:'+blob.type+';base64,QUJD';this.onload() } },
}
function run(code) {
  const output = ts.transpileModule(code.replace(/^import .*$/gm,''),{compilerOptions:{
    jsx:ts.JsxEmit.React, target:ts.ScriptTarget.ES2022, module:ts.ModuleKind.CommonJS,
  }}).outputText
  const exports = {}
  vm.runInNewContext(output,{ ...env, exports })
  return exports
}
const user = { user:{id:'me'}, token:'fixture', expiresAt:Date.now()+60000 }
const now = Date.now()
const path = 'food-photos/me/diary-v1-'+now+'-01234567-89ab-cdef-0123-456789abcdef.bin'
const url = '/api/blob?path='+encodeURIComponent(path)+'&token=fixture.signed.link'
const expiresAt = now+604800000
const day='2026-12-18'
const choice={ uri:'file:///photo.jpg',type:'image/jpeg',owner:'me',keep:true,day }
let session=user, routes=[], action
Object.assign(env,run(read('lib/nativeAuthHeaders.ts')),{
  getCurrentNativeAuthSession:()=>session,
  fetch:async(address,options)=>{
    const dest=address.slice(env.API_BASE_URL.length)
    assert(address.startsWith(env.API_BASE_URL+'/api/'))
    assert.match(options.headers.Cookie,/__Secure-next-auth.session-token=fixture/)
    routes.push(dest)
    return action(dest,options)
  }
})
Object.assign(env,run(read('lib/diaryPhoto.ts')))
const { MealPhotoSwitch, SavedMealPhoto }=run(read('components/DiaryPhoto.tsx'))
const attempt=(args={})=>env.saveDiaryPhoto({...choice,...args},day,'fixture')
const lookup=(link=url)=>env.readDiaryPhoto('meal',link,'me','fixture',new AbortController().signal)
const good=()=>new Response('ABC',{headers:{'content-type':'image/webp'}})
async function main(){
  for (const args of [{keep:false},{uri:'https://other.invalid/image'},{day:'different'},{owner:'other'}]) assert.equal(await attempt(args),null)
  for (const link of ['https://other.invalid'+url,'data:image/jpeg;base64,AAAA',url.replace('me%2F','other%2F'),url.replace(String(now),String(now-604800000))]) assert.equal(await lookup(link),null)
  assert.equal(routes.length,0)
  const upload=(dest,options)=>{
    assert.equal(dest,'/api/blob')
    assert.equal(options.method,'POST')
    assert.equal(options.headers['X-Helfi-Diary-Photo'],'keep-seven-days')
    assert.equal(options.body.photo.name,'meal')
    assert.equal(options.body.photo.uri,choice.uri)
    return Response.json({url,expiresAt})
  }
  action=upload
  assert.equal(await attempt(),url)
  action=()=>new Response(null,{status:503})
  assert.equal(await attempt(),null)
  action=()=>{ session=null;return Response.json({url,expiresAt}) }
  assert.equal(await attempt(),null)
  session=user
  action=dest=>dest===url?new Response(null,{status:401}):dest==='/api/food-log?id=meal'
    ?Response.json({log:{id:'meal',imageUrl:url+'a'}}):good()
  routes=[]
  assert.equal(await lookup(),'data:image/webp;base64,QUJD')
  assert.deepEqual(routes,[url,'/api/food-log?id=meal',url+'a'])
  action=dest=>dest===url?new Response(null,{status:401}):Response.json({log:{id:'meal',imageUrl:url.replace('01234567','98765432')}})
  assert.equal(await lookup(),null)
  action=()=>{session=null;return good()}
  assert.equal(await lookup(),null)
  session=user
  console.log('PASS consent, day, account, unavailable storage, expired link renewal and exact attachment')
  let screen, kept=false
  await act(async()=>{screen=renderer.create(React.createElement(MealPhotoSwitch,{choice:{...choice,keep:false},disabled:false,onChange:value=>{kept=value}}))})
  const toggle=screen.root.findByType('Switch')
  assert.equal(toggle.props.value,false)
  toggle.props.onValueChange(true)
  assert.equal(kept,true)
  await act(async()=>screen.unmount())
  routes=[]
  action=good
  await act(async()=>{screen=renderer.create(React.createElement(SavedMealPhoto,{url,owner:'me',entryId:'meal',token:'fixture'}))})
  assert.equal(routes.length,0)
  await act(async()=>screen.root.findByType('Pressable').props.onPress())
  assert.deepEqual(routes,[url])
  assert.equal(screen.root.findByType('Image').props.source.uri,'data:image/webp;base64,QUJD')
  await act(async()=>env.appState('background'))
  assert.equal(screen.root.findAllByType('Image').length,0)
  await act(async()=>screen.unmount())
  console.log('PASS default off, tap to view, hidden on leaving the app')
  const start=track.indexOf('const updateFavoriteFromEditor =')
  const stop=track.indexOf('if (favoriteEditItem?.entry && !favoriteEditItem.favorite)',start)
  assert(start>0 && stop>start)
  let saved, messages=[]
  Object.assign(env,{mealBuilderOpen:true, favoriteEditItem:null,mealRecipe:null,session:user,
    favoriteEditPortionControlEnabled:false,favoriteEditPortionScale:1,favoriteEditPortionAmount:'1',
    favoriteEditRecipeServings:1,favoriteEditPortionUnit:'unit',favoriteEditWholeGrams:null,
    favoriteEditItems:[{name:'Test',servings:1}],favoriteEditPortionItems:[],favoriteEditName:'Meal',
    favoriteEditTime:'12:00',favoritesTargetMeal:'lunch',selectedDate:day,editorTimeToDate:()=>day,
    favoriteAdjustPersistenceFields:()=>({}),normalizeFavoriteLabel:x=>x,calculateFavoriteAdjustTotals:()=>({calories:100}),optionalNutrient:()=>null,
    roundOptionalNutrient:()=>null,roundTo:x=>x,createFoodEntry:async x=>{saved=x;return true},
    Alert:{alert:m=>messages.push(m)}})
  for(const key of track.slice(start,stop).match(/\bset\w+(?=\()/g)||[])env[key]=()=>{}
  const { save }=run('export '+track.slice(start,stop).replace('updateFavoriteFromEditor','save')+'}')
  routes=[]
  await save({...choice,keep:false})
  assert.equal(saved.imageUrl,undefined)
  assert.equal(saved.calories,100)
  assert.equal(routes.length,0)
  action=upload
  await save(choice)
  assert.equal(saved.imageUrl,url)
  assert(!JSON.stringify(saved).includes(choice.uri))
  action=()=>new Response(null,{status:503})
  await save(choice)
  assert.equal(saved.calories,100)
  assert.equal(saved.imageUrl,undefined)
  assert.deepEqual(messages,['Meal saved without photo'])
  assert.match(track,/mealPhoto: payload.mealPhoto/)
  for(const src of [track,add])assert.match(src,/mealPhoto: \{ uri: photo.uri, type: photo.type, owner: session.user/)
  assert.match(track,/\.\.\.prefill.mealPhoto, keep: false/)
  assert.match(track,/await updateFavoriteFromEditor\(mealPhoto\)/)
  console.log('PASS actual meal save handler, both photo paths, no raw photo in meal, nutrition saved through failure')
}
main().catch(e=>{console.error(e);process.exitCode=1})
