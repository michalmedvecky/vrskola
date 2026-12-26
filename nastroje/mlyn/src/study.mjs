import {millToWorld} from './ground.mjs'
import {views} from './walk.mjs'
const saw=(x,y,z,yaw,pitch)=>{
 const [u,v]=millToWorld(x,z)
 return [u,y,v,yaw-.535,pitch]
}
// Alternative inspection positions are on the normal navigation mesh.
export const stations=[
 ['Kolo na horní vodu','Obruč má průměr 3,84 m. Voda dopadá za vrchol a stáčí kolo po směru proudu.','Vodní kolo',22],
 ['Od kola ke stropu','Velká řemenice zrychluje předlohu na trojnásobek. Pod stropem vede řemen přes uličku.','Předlohový hřídel',21,[3.055,-2.95,1.42,2.426,-.158]],
 ['Hlavní soukolí','Velké kolo má 80 zubů, pastorek 20. Pastorek se otáčí čtyřikrát rychleji v opačném směru.','Pastorek',21,[-2.747,-2.95,-3.645,1.331,-.387]],
 ['Hřídel mlýnice','Řemen od pastorku prochází otvorem v podlaze. Horní hřídel rozvádí pohon k oběma stolicím a čističce.','Hřídel mlýnice',1,[2.366,0,-2.36,-.455,.151]],
 ['Mlecí válce','Zadní a přední válec vtahují zrno do mezery. Rychlejší válec se otočí pětkrát, zatímco pomalejší dvakrát.','Rychlý válec II',2,[-.59,0,-.478,-.089,-.339]],
 ['Boční převod stolice','Čelní soukolí obrací druhý válec. Malá řemenice na jeho konci pohání dávkování zrna.','Podávací rýhovaný váleček II',2,[.972,0,-1.624,-1.108,-.511]],
 ['Čistička krupice','Pod oblým krytem běží ventilátor. Boční řemen roztáčí výstředník, který pohybuje síty.','Ventilátor reformy',18],
 ['Převod do podkroví','Šikmý řemen prochází stropem a pohání předlohu pod hřebenem střechy.','Půdní předloha',8,[4.235,6.0348,.551,-.963,.159]],
 ['Kapsový výtah','Na jednom pásu stoupají kapsy z přízemí. U horního bubnu se převrátí a prázdné se vracejí dolů.','Dolní buben výtahu',1,[-1.697,0,.227,-1.378,-.181]],
 ['Hranolový vysévač','Otáčející se hranol má tři pole potažená sítem. Pod nimi jsou samostatné výsypky.','Hranolový vysévač',8,[1.488,6.0348,.056,-2.691,-.339]],
 ['Samostatný pohon pily','Druhé kolo má průměr 3,65 m. Jeho soukolí vede na předlohu pod podlahou pilnice.','Vodní kolo pily',17,saw(-1.343,-3.17,-5.478,2.059,-.127)],
 ['Klika a ojnice','Klikové čepy mění otáčení na zdvih rámu. Obě ojnice mají stálou délku.','Klika rámové pily',17,saw(-1.039,-3.17,-2.856,2.292,.298)],
 ['Rám a podávací válec','Jeden oběh kliky odpovídá pohybu rámu nahoru a dolů. Redukční převod otáčí podávacím válcem.','Podávací válec pily',16,saw(-1.425,.37,1.899,.687,-.175)]
].map(([title,desc,shaft,id,pose])=>({title,desc,shaft,id,pose:pose||views[id-1].slice(2,7)}))
