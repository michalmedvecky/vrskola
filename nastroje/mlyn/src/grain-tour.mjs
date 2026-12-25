// Standing-height positions, looking towards the material instead of the drive train.
const F=3.1208,A=6.0348
export const grainTour=[
 ['Násypky','Dva pomocníci přinášejí pytle z lavic. Nad dřevěnými násypkami je nakloní a vytřesou poslední zrna.',5,[-2.08,F,-1.94,-2.009,-.242]],
 ['Přísun zrna','Spádová trubka přivádí pšenici nad stolici. Hradítko dávkuje zrno do násypky.',2,[-.497,0,.22,-.094,.409]],
 ['Mlecí válce','Rýhovaný váleček podává zrno. Dva válce ho vtahují mezi sebe a drtí na šrot.',2,[-.679,0,-.473,-.025,-.386]],
 ['Řez stolicí','V odkryté stolici se válce otáčejí proti sobě. Ve štěrbině se zrno rozdrtí na hrubé melivo.',2,[.754,0,-2.084,-1.463,-.616]],
 ['Sběr meliva','Pod oběma stolicemi běží šnek s opačnými závity. Posouvá šrot k patě výtahu.',2,[-1.803,0,.294,-.34,-.783]],
 ['Kapsový výtah','Na jedné straně stoupají plné kapsy, po druhé straně se vracejí prázdné.',1,[-1.937,0,-.201,-1.695,-.143]],
 ['Přes horní buben','Kapsy se obracejí nad bubnem. Šrot padá do žlabu, který ho vede k vysévači.',8,[-2.253,A,.182,-1.62,.722]],
 ['Hranolové síto','Uvnitř se převaluje melivo. Jemná mouka a hrubší podíl padají do oddělených výsypek.',8,[.152,A,.485,-3.04,-.487]],
 ['Rozdělení mouky','Hrubší podíl míří do dřevěné bedny. Jemnou mouku nese šnek pod stropem ke dvěma svodům.',5,[3.615,F,3.557,-.956,.144]],
 ['Dva svody','Rozbočka vede mouku střídavě k levému nebo pravému plnicímu hrdlu o patro níž.',5,[4.556,F,.618,-2.567,-.157]],
 ['Plnění pytlů','Mouka se sype střídavě do dvou pytlů. Když se proud přepne, pomocník stáhne hrdlo plného pytle.',1,[1.63,0,-.44,2.184,-.251]],
 ['Cesta k váze','Pomocník zvedne pytel, přitiskne si ho k tělu a přenese ho přes mlýnici na plošinovou váhu.',19,[5.06,0,-2.676,2.934,-.204]],
 ['Na váze','Mlynář počká, až se ručička ustálí, a odnese zvážený pytel na vozík. Pro ukázku váží jeden pytel 25 kg.',19,[8.041,0,1.674,.071,-.167]],
 ['Na vozík','Mlynář položí pytel na ruční vozík u dveří. Odtud může mouka na dvůr k zákazníkovi.',19,[7.09,0,1.15,2.371,-.217]],
 ['Ceník u váhy','Ceny z pražské plodinové bursy z 10. srpna 1932 jsou v korunách za 100 kg. Původní ceník mlýna se nepodařilo ověřit.',19,[9.868,0,-1.805,1.57,.013]]
].map(([title,desc,id,pose],i)=>({title,desc,id,pose,fov:[58,35,48,41,60,52,50,59,65,62,53,62,45,55,36][i]}))
