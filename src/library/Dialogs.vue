<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import { CornerDownLeft, FileText, Presentation, Search, Undo2, X } from '@lucide/vue'
import { asMarkdown, fileName, folderOf, isDeck, stem, under, vacant, type Note } from './model'
import { commands, hint, label, type Command } from './keys'
import { searchNotes } from './links'
import { type Popup, type Store } from './nav'

const props=defineProps<{store:Store;folder:string}>()
const emit=defineEmits<{choose:[path:string];created:[path:string];folder:[path:string];command:[id:Command]}>()
const {shelf,notes,note,active,trash,textOf,source,remove,discard,move,restore,makeFolder,error,working,create}=props.store
const titles={new:'新建文稿',duplicate:'另存为',folder:'新建文件夹',move:'重命名或移动',discard:'放弃草稿',
  remove:'移到回收站',quick:'快速打开',trash:'回收站',keys:'键盘快捷键'}
const kind=ref<Popup>('new')
const dialog=useTemplateRef('dialog')
const field=useTemplateRef('field')
const list=useTemplateRef('list')
const value=ref(''),index=ref(0)
const search=computed(()=>kind.value==='quick'?searchNotes(notes.value,value.value,textOf):[])
const deck=ref(false)
const hasPath=computed(()=>['new','duplicate','move','folder'].includes(kind.value))
const show=async(id:Popup)=>{
  error.value=''
  kind.value=id
  deck.value=false
  const folder=props.folder?props.folder+'/':''
  value.value=id==='new'?folder+stem(vacant(shelf.value,folder+'未命名.md')):id==='folder'?folder+'新文件夹':
    id==='move'?active.value:id==='duplicate'?vacant(shelf.value,under(folderOf(active.value),
      stem(active.value).replace(/-ppt$/i,'')+' 副本'+(isDeck(active.value)?'-ppt.md':'.md'))):''
  index.value=0
  await nextTick()
  dialog.value?.showModal()
  const el=field.value
  if(el){
    el.focus()
    const from=el.value.lastIndexOf('/')+1
    el.setSelectionRange(from,el.value.replace(/\.md$/i,'').length)
  }
}
defineExpose({show,close:()=>dialog.value?.close()})
const filename=computed(()=>{
  const base=value.value.trim()
  if(kind.value==='folder') return base
  if(!base || base.endsWith('/')) return ''
  const path=asMarkdown(base)
  return kind.value==='new' && deck.value && !isDeck(path)?path.replace(/\.md$/i,'-ppt.md'):path
})
function choose(path:string) {
  dialog.value?.close()
  emit('choose',path)
}
async function recover(item:Note) {
  const to=vacant(shelf.value,item.path)
  if (await restore(item,to)) choose(to)
}
async function submit() {
  if(working.value) return
  if(kind.value==='quick') {
    const hit=search.value[index.value]
    if(hit) choose(hit.note.path)
    return
  }
  const path=filename.value
  if(hasPath.value && !path) return
  let ok=false
  if(kind.value==='new'){
    const title=stem(path).replace(/-ppt$/i,'')
    const raw='# '+title+(isDeck(path)?' {layout: cover}':'')+'\n\n'
    ok=await create(path,raw,isDeck(path)?'split':'source')
  }
  if(kind.value==='duplicate') ok=await create(path,source.value)
  if(kind.value==='move' && note.value) ok=await move(note.value,path)
  if(kind.value==='folder') {
    ok=await makeFolder(path)
    if(ok) emit('folder',path)
  }
  if(kind.value==='discard') {discard();ok=true}
  if(kind.value==='remove' && note.value) ok=await remove(note.value)
  if(ok) {
    dialog.value?.close()
    if(kind.value==='new') emit('created',path)
    if(kind.value==='move'||kind.value==='duplicate') emit('choose',path)
  }
}
function arrow(dir:number) {
  const n=search.value.length
  if(!n) return
  index.value=(index.value+dir+n)%n
  list.value?.children.item(index.value)?.scrollIntoView({block:'nearest'})
}
watch(value,()=>{index.value=0;error.value=''})
</script>
<template>
  <dialog ref="dialog" class="v-modal frosted" :data-kind="kind" :aria-label="titles[kind]" @click.self="dialog?.close()">
    <form @submit.prevent="submit">
      <header><h2>{{titles[kind]}}</h2>
        <button type="button" class="v-icon" aria-label="关闭窗口" @click="dialog?.close()"><X /></button>
      </header>
      <template v-if="kind==='quick'">
        <label class="v-input"><Search /><input ref="field" v-model="value" type="search" aria-label="搜索文稿或内容"
          placeholder="输入文件名、目录或正文" @keydown.down.prevent="arrow(1)" @keydown.up.prevent="arrow(-1)" /></label>
        <div ref="list" class="v-results">
          <button v-for="({note:item,excerpt},i) in search" :key="item.path" type="button" :aria-current="index===i"
            @click="choose(item.path)" @pointermove="index=i">
            <component :is="isDeck(item.path)?Presentation:FileText" />
            <span>{{item.path}}<small v-if="excerpt">{{excerpt}}</small></span>
            <CornerDownLeft v-if="index===i" />
          </button>
          <p v-if="!search.length" class="v-quiet">没有匹配的文稿</p>
        </div>
        <small>↑ ↓ 选择　 Enter 打开　 Esc 关闭</small>
      </template>
      <template v-else-if="kind==='keys'">
        <p>按 Typora 键位操作，也可以点击下方命令。浏览器可能会优先处理部分组合键。</p>
        <div class="v-keymap">
          <button v-for="key in commands.filter(k=>hint(k))" type="button" :key="key" @click="dialog?.close();emit('command',key)">
            {{label(key)}}<kbd>{{hint(key)}}</kbd>
          </button>
        </div>
      </template>
      <template v-else-if="kind==='trash'">
        <div class="v-results">
          <button v-for="item in trash" type="button" :key="item.path" :disabled="working" @click="recover(item)">
            <FileText /><span>{{item.path}}</span><Undo2 />恢复
          </button>
          <p v-if="!trash.length" class="v-quiet">回收站为空</p>
        </div>
        <p v-if="trash.length">恢复时会保留现有文稿，遇到重名自动添加序号。</p>
      </template>
      <template v-else>
        <div v-if="kind==='new'" class="v-segment">
          <button type="button" :aria-pressed="!deck" @click="deck=false"><FileText />文章</button>
          <button type="button" :aria-pressed="deck" @click="deck=true"><Presentation />幻灯片</button>
        </div>
        <template v-if="hasPath">
          <label class="v-input"><input ref="field" v-model="value" :aria-label="kind==='folder'?'文件夹路径':'文稿路径'" placeholder="名称或文件夹/名称" /></label>
          <small>{{filename || '使用 / 分隔文件夹'}}{{kind==='move'?' · 修改路径即可移动，已有引用需同步修改':''}}</small>
        </template>
        <p v-if="kind==='remove'">将「{{fileName(active)}}」移到回收站？稍后可以在这里恢复。</p>
        <p v-if="kind==='discard'">放弃「{{fileName(active)}}」本次未保存的修改并重新读取文稿？</p>
        <footer>
          <button type="button" class="v-btn" @click="dialog?.close()">取消</button>
          <button class="v-primary" :disabled="working || (hasPath && !filename) || (kind==='move'&&filename===active)"
            type="submit">{{kind==='new'||kind==='folder'?'创建':kind==='duplicate'?'保存副本':kind==='move'?'确认修改':titles[kind]}}</button>
        </footer>
      </template>
      <p v-if="error" class="v-error" role="alert">{{error}}</p>
    </form>
  </dialog>
</template>
