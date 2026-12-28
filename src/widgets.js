import {coin,I} from './art.js'
import {money} from './game.js'

export const btn=(cmd,html,cl='',text='')=>'<button type="button" data-do="'+cmd+'" class="'+cl+'" '+(text?'title="'+text+'" aria-label="'+text+'"':'')+'>'+html+'</button>'
export const price=n=>'<span class="price">'+coin+money(n)+'</span>'
export const icon=(cmd,id,text,cl='')=>btn(cmd,I(id),'round '+cl,text)
export const weather=i=>I(['Sun','Sunset','MoonStar'][i])
