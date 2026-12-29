import {I,badges,gunArt,mapArt} from './art.js'
import {btn} from './widgets.js'
import {scanSeconds} from './operations.js'

// Each illustration reuses the corresponding item and scenery from the harbor.
const steps=()=>[
 ['搜物资','每图 11 只补给箱，其中 3 只是金箱。背包满了会优先保留高价物资。','port',badges.store],
 ['打守卫','按「射击」才会开火。点按单发，按住连射，自动瞄准射程内最近的可见敌人。','mine',gunArt(0)],
 ['带货撤离','每个出口有 4 名守卫。在绿圈内守住 3 秒即可撤离，倒地或超时会丢失物资。','wind',I('Flag')]
]
const keys=[
 ['WASD / 方向键','移动'],['移动鼠标','转向'],['点击射击','开火'],['空格','翻滚'],
 ['E','搜索拾取'],['R','换弹'],['Q','急救'],['C','技能'],
 ['M','战术地图'],['Tab','背包'],['Esc','暂停'],['A / D','大厅切图']
]
const touch=[
 ['左摇杆','移动'],['射击','按住连射'],['翻滚','躲避伤害'],['搜索','靠近补给箱'],
 ['换弹','补充弹匣'],['急救','恢复生命'],['技能','发动特长'],['小地图','查看路线'],
 ['背包','查看物资'],['暂停','中断计时']
]
const tips=[
 ['Target','可选委托','在青圈内停留 '+scanSeconds+' 秒激活委托。按任务要求撤离才有额外赏金，放弃委托仍能带回物资。'],
 ['Navigation','路线标记','打开战术地图，点选位置设置路线。绿色是撤离点，红色骷髅是队长，击败后搜索战利品可获得金冠。'],
 ['Gem','空投补给','搜完两箱或开局 42 秒后会有红色空投箱，里面藏有星海晶钻。']
]
export function guide(touchFirst){
 const tabs=[['键鼠操作',keys],['触屏操作',touch],['战场技巧',tips]]
 return {
   title:'行动指南',layout:'manual',footer:btn('close','知道了'+I('Check'),'gold'),
   part:`<div class="guide-steps">${steps().map(([name,text,scene,item],i)=>`
     <div><div class="sketch">${mapArt(0,scene,'guide')}${item}</div>
      <b><i>0${i+1}</i>${name}</b><p>${text}</p></div>`).join('')}</div>
    <div class="handbook" role="group" aria-label="指南分类">
      ${tabs.map(([title,entries],i)=>`<input type="radio" name="manual" id="guide-${i}" ${i===Number(touchFirst)?'checked':''}>
       <label for="guide-${i}">${title}</label>
       <div class="${i===2?'field-tips':'key-list'}">
        ${entries.map(([key,name,text])=>text?`<div>${I(key)}<b>${name}</b><p>${text}</p></div>`:
         `<div><kbd>${key}</kbd>${name}</div>`).join('')}
       </div>`).join('')}
    </div>`
 }
}
