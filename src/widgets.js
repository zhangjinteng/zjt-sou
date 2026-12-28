import {coin} from './art.js'
import {money} from './game.js'

export const btn=(cmd,html,cl='',text='')=>'<button type="button" data-do="'+cmd+'" class="'+cl+'" '+(text?'title="'+text+'" aria-label="'+text+'"':'')+'>'+html+'</button>'
export const price=n=>'<span class="price">'+coin+money(n)+'</span>'
