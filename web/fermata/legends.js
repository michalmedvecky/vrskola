// Stable card indices are used in printed numbers and encrypted backups.
// Each move teaches a fact, followed by a retrieval cue and four choices (first is correct).
const Legends=(()=>{
const cards=[
['Mozart','Wolfgang Amadeus Mozart','Klasicismus',120,'Tichá flétna','Mozart kouzlí flétnou v pražském divadle.',
 ['Pražský úder','Jeho opera Don Giovanni měla premiéru v Praze.','Kde měl premiéru Don Giovanni?','V Praze|Ve Vídni|V Berlíně|V Římě','Praha/Praze'],
 ['Kouzlo tónu','V Kouzelné flétně doprovází Tamina ptáčník Papageno.','Jak se jmenuje ptáčník v Kouzelné flétně?','Papageno|Tamino|Sarastro|Figaro']],
['Bernstein','Leonard Bernstein','Broadway',140,'Ztracená taktovka','Bernstein mává taktovkou mezi dvěma gangy.',
 ['Pouliční tanec','Složil hudbu k muzikálu West Side Story.','Kdo složil hudbu k West Side Story? Stačí příjmení.','Bernstein|Sondheim|Webber|Kern','Leonard Bernstein'],
 ['Osudový duet','Příběh Tonyho a Marie vychází z Romea a Julie.','Která tragédie inspirovala West Side Story?','Romeo a Julie|Hamlet|Othello|Macbeth','Romeo and Juliet']],
['Dvořák','Antonín Dvořák','Jezero',150,'Suché koryto','Na Dvořákově dvoře zpívá Rusalka měsíci.',
 ['Měsíční příliv','Složil operu Rusalka. Libreto napsal Jaroslav Kvapil.','Kdo složil Rusalku? Stačí příjmení.','Dvořák|Kvapil|Smetana|Janáček','Antonín Dvořák'],
 ['Nový svět','Devátou symfonii Z Nového světa napsal v USA.','Ve které zemi napsal Dvořák Novosvětskou?','USA|Česko|Rakousko|Německo','v USA/Spojené státy/Spojené státy americké/Amerika']],
['Smetana','Bedřich Smetana','Řeka',150,'Zamrzlý proud','Vltava se pod Karlovým mostem zpění do smetany.',
 ['Říční vlna','Vltava je druhá symfonická báseň cyklu Má vlast.','Do kterého cyklu patří Vltava?','Má vlast|Slovanské tance|Kytice|V přírodě','Mé vlasti/Má vlast Bedřicha Smetany'],
 ['Svatební vír','Jeho komická opera Prodaná nevěsta vypráví o Mařence a Jeníkovi.','Ve které opeře vystupují Mařenka a Jeník?','Prodaná nevěsta|Rusalka|Libuše|Dalibor','Prodané nevěstě/V Prodané nevěstě']],
['Erben','Karel Jaromír Erben','Balada',130,'Půlnoční zvon','Na erbu je kytice. Z ní vykukuje Polednice.',
 ['Květ zkázy','Do sbírky Kytice patří Polednice i Vodník.','Jak se jmenuje Erbenova sbírka s Vodníkem?','Kytice|Máj|Knihy veršů|Slezské písně']],
['Neruda','Jan Neruda','Poezie',120,'Prázdná miska','Neruda nese dědovu mísu uličkou Malé Strany.',
 ['Rodinné zrcadlo','V Dědově míse syn ukáže otci, jak se jednou může chovat on k němu.','Kdo napsal Dědovu mísu? Stačí příjmení.','Neruda|Erben|Mácha|Seifert','Jan Neruda'],
 ['Malostranská stopa','Neruda napsal i prózu Povídky malostranské.','Doplň Nerudův titul. Povídky …','malostranské|pražské|vesnické|staroměstské','Povídky malostranské']],
['Shakespeare','William Shakespeare','Tragédie',160,'Zrada','Dánský princ drží lebku a váhá, zda jednat.',
 ['Princův stín','Hamlet se v Dánsku snaží odhalit vraždu svého otce.','Ve které zemi se odehrává Hamlet?','Dánsko|Anglie|Itálie|Francie','Dánsku/v Dánsku'],
 ['Ve spárech noci','Sen noci svatojánské je jeho komedie plná kouzel.','Jaký žánr je Sen noci svatojánské?','Komedie|Tragédie|Balada|Opera','veselohra']],
['Molière','Molière','Komedie',120,'Ztráta peněz','Za zlatou maskou svírá lakomec pokladnu.',
 ['Zlatá past','V Lakomci se Harpagon bojí o své peníze.','Jak se jmenuje hlavní postava Lakomce?','Harpagon|Tartuffe|Hamlet|Figaro']],
['Čapek','Karel Čapek','Drama',140,'Rez','Robot s čapkou nese Galénovi lék na bílou nemoc.',
 ['Ocelový roj','Ve hře R.U.R. se světu představili roboti.','Jak se jmenuje Čapkova hra o robotech?','R.U.R.|Bílá nemoc|Matka|Loupežník']],
['Mácha','Karel Hynek Mácha','Romantismus',130,'Svítání','Mácha máchá pláštěm nad májovým jezerem.',
 ['Májová noc','Jeho lyrickoepická báseň Máj vyšla v roce 1836.','Ve kterém roce poprvé vyšel Máj?','1836|1853|1868|1918']],
['Seifert','Jaroslav Seifert','Poezie',140,'Zapomnění','V sejfu vedle medaile leží sbírka Maminka.',
 ['Zlatá medaile','Nobelovu cenu za literaturu dostal roku 1984.','Kdy získal Seifert Nobelovu cenu? Napiš rok.','1984|1968|1921|2001']],
['Ibsen','Henrik Ibsen','Drama',140,'Zavřené dveře','Nora prchá z domu pro panenky do norské zimy.',
 ['Odchod','V dramatu Nora neboli Domeček pro panenky hrdinka opustí manžela.','Jak se jmenuje hrdinka Domečku pro panenky?','Nora|Julie|Maryša|Rusalka']],
['Houslový klíč','G klíč','Noty',110,'Záměna oktáv','Klička klíče objímá druhou linku zdola.',
 ['Zlatá smyčka','Na druhé lince zdola je jednočárkované g.','Na kolikáté lince zdola je v G klíči g¹?','2.|1.|3.|4.','druhé/na druhé/druhá']],
['Kvintakord','Tři tóny v souzvuku','Harmonie',150,'Falešná tercie','Tři dračí hlavy zpívají c, e, g. Prostřední mění náladu.',
 ['Dvojí dech','Durový kvintakord tvoří odspodu velká a malá tercie.','Kolik půltónů má spodní tercie durového kvintakordu?','4|3|5|7','čtyři']],
['Fantom opery','The Phantom of the Opera','Muzikál',170,'Denní světlo','Fantom má na masce pavoučí web. Web jako Webber.',
 ['Podzemní ozvěna','Hudbu k muzikálu složil Andrew Lloyd Webber.','Kdo napsal hudbu k muzikálu Fantom opery? Stačí příjmení.','Webber|Bernstein|Sondheim|Schönberg','Andrew Lloyd Webber/Lloyd Webber']],
['Metronom','Strážce pulzu','Rytmus',110,'Zrychlování','Při 60 BPM se kyvadlo ozve jednou za sekundu.',
 ['Přesný pulz','BPM udává počet dob za minutu. Při 120 BPM slyšíš dvě za sekundu.','Kolik dob za sekundu má tempo 120 BPM?','2|1|3|4','dvě/dva']],
['Polednice','Balada ze sbírky Kytice','Balada',160,'Úder dvanácté','Z Kytice se v poledne natáhne ruka pro dítě.',
 ['Volání','Matka v Erbenově baladě hrozí dítěti přivoláním Polednice.','Kdo v básni zavolá Polednici?','Matka|Otec|Dítě|Děda','máma/maminka']],
['Rusalka','Opera Antonína Dvořáka','Opera',170,'Ztráta hlasu','Měsíční světlo se na jezeře mění v noty sopránu.',
 ['Stříbrný svit','Rusalka prosí měsíc, aby vyřídil její vzkaz milému.','Koho Rusalka oslovuje ve své slavné árii?','Měsíc|Slunce|Vítr|Les','měsíce/měsíčku']]]
const extra={
4:['Osudový zlom','Balada vypráví příběh, který často skončí tragicky.','Jaký žánr je Erbenova Polednice?','Balada|Sonet|Óda|Komedie'],
7:['Maska pokrytce','Tartuffe předstírá zbožnost, aby získal důvěru rodiny.','Jak se jmenuje Molièrův falešný svatoušek?','Tartuffe|Harpagon|Jeník|Othello'],
8:['Lékařův štít','V Bílé nemoci žádá doktor Galén po mocných, aby zastavili válku.','Jaké je příjmení lékaře v Bílé nemoci?','Galén|Rossum|Karel|Čapek','doktor Galén/Dr. Galén'],
9:['Lesní král','Vilém zabije svého soka v lásce. Netuší, že je to jeho otec.','Jak se jmenuje odsouzený loupežník v Máji?','Vilém|Hynek|Jarmil|Václav'],
10:['Návrat domů','Ve sbírce Maminka vzpomíná na dětství a na matku.','Jak se jmenuje Seifertova sbírka o matce a dětství?','Maminka|Kytice|Máj|Těžká hodina'],
11:['Severní vítr','Norský dramatik Ibsen napsal také Divokou kachnu.','Ze které země pochází Henrik Ibsen?','Norsko|Švédsko|Dánsko|Finsko','z Norska/Norska'],
12:['Pomocná linka','Na první pomocné lince pod osnovou čti c¹.','Které písmeno patří první pomocné lince pod osnovou v G klíči?','c|e|g|a','c1/c¹/jednočárkované c'],
13:['Změna barvy','Z c, e, g uděláš c moll snížením e na es.','Jaký je prostřední tón kvintakordu c moll v základním tvaru?','es|e|fis|as','e♭/eb'],
14:['Tajemství masky','V pařížské opeře učí Fantom zpívat mladou Christine.','Jak se jmenuje zpěvačka, kterou Fantom učí?','Christine|Maria|Nora|Anita','Kristýna/Christine Daaé'],
15:['Brzda času','Rallentando znamená postupně zpomalovat. Síla tónu se měnit nemusí.','Který pokyn žádá postupné zpomalování a začíná na R?','Rallentando|Risoluto|Rinforzando|Rubato','rall'],
16:['Poslední stisk','Otec při návratu najde matku v mdlobách a dítě mrtvé.','Kdo se vrací domů a najde matku s dítětem?','Otec|Vodník|Syn|Dědeček','táta/tatínek'],
17:['Hlas jezera','Titulní roli Rusalky zpívá soprán. Za lidskou podobu zaplatí Rusalka hlasem.','Který pěvecký hlas zpívá titulní roli Rusalky?','Soprán|Alt|Tenor|Bas']}
const bosses=[
 ['Falešný klavírista','Noty, akordy a opera',[12,13,0]],
 ['Šílený bubeník','Rytmus a skladatelé',[15,1,3]],
 ['Vládce lóže','Muzikál a opera',[14,2,17]],
 ['Přísný režisér','Dramatici',[6,7,8]],
 ['Duch básníka','Balady a přednes',[4,5,16]],
 ['Král premiéry','Literatura a velké finále',[9,10,11]]]
const deck=cards.map(([name,full,type,hp,weak,memory,a,b],id)=>({
 id,name,full,type,hp,weak,memory,
 moves:[a,b||extra[id]].map(([name,fact,q,answers,aliases=''])=>({name,fact,q,options:answers.split('|'),aliases:aliases.split('/').filter(Boolean)}))
}))
const questions=deck.flatMap(c=>c.moves)
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f.\s]/g,'').trim()
const right=(q,v)=>[q.options[0],...q.aliases].some(x=>norm(x)===norm(v))
return {deck,bosses,questions,right}
})()
if(typeof module!=='undefined')module.exports=Legends
