import {mine} from './mine.js'
import {snow} from './snow.js'
import {region} from './region.js'
import {green} from './green.js'
import {tech} from './tech.js'
import {fun} from './fun.js'
import {airfield} from './airfield.js'

// XZ coordinates in metres. Zone offsets and exit labels keep the tactical
// chart readable without changing the actual locations in the simulation.
const port={
 id:'port',name:'晴湾港',hint:'穿过集装箱，绕行椰林',
 spawn:[0,24],first:[2.8,21.3],patrol:[4,13],boss:[0,-19],bossZone:'雷达站',
 zones:[
  ['灯塔岬',-19,-18,0,2.5],['雷达站',0,-19,0,7],['集装箱港',19,-18,0,6],
  ['十字哨卡',0,0,-1,3.5],['椰林营地',-18,17,0,2],['车库工坊',17,13,0,.4],['南岸公路',0,25,0,3.7]
 ],
 exits:[
  {x:-26,z:-26,name:'西北码头',posts:[[-27,-20],[-20,-27],[-21,-22],[-27,-31]],label:[-21.7,-30.2]},
  {x:26,z:18,name:'东南停机坪',posts:[[20,15],[29,23],[23,11],[30.8,16]],label:[24.1,22.5]}
 ],
 caches:[
  [-6,24,false],[11,21,false],[19,25,false],[26,8,false],[1,11,false],
  [-10,8,false],[7,0,false],[-22,13,false],[-23,25,false],[-11,-7,false],
  [-26,-12,false],[21,-5,false],[25,-22,true],[-15,-22,true],[-4,-23,true],
  [2,-15,true],[13,-13,true],[-21,-2,false],[10,9,false],[1,0,true]
 ]
}

const regions=[...green,...tech,...fun,airfield].map(region)
export const maps=[port,mine,snow,...regions]
export const mapFor=id=>maps.find(map=>map.id===id)??port
