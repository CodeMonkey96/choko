/* Choko languages: English, Afrikaans, isiZulu, Setswana.
   FLT("English text", ...values) returns the text in the chosen language ({0}, {1} are filled with values).
   DRAFT translations: have a native speaker of each language check them before schools use them.
   Translated so far: welcome page, menus, pop-ups, health bar and lenders, quizzes' look, rewards,
   and the full Bank Match and JSE Climb games. Budget, The Year and Scam Spotter stories are still English. */
(function(){
const LANGS={en:"English",af:"Afrikaans",zu:"isiZulu",tn:"Setswana"};
// "English": [Afrikaans, isiZulu, Setswana]
const D={
// welcome
"Welcome to Choko!":["Welkom by Choko!","Siyakwamukela ku-Choko!","O amogetswe mo Choko!"],
"Money games for South African learners.":["Geldspeletjies vir Suid-Afrikaanse leerders.","Imidlalo yemali yabafundi baseNingizimu Afrika.","Metshameko ya madi ya baithuti ba Aforikaborwa."],
"Enter your game code":["Tik jou speletjiekode in","Faka ikhodi yomdlalo wakho","Tsenya khoutu ya motshameko wa gago"],
"Your teacher or facilitator will give it to you.":["Jou onderwyser of fasiliteerder sal dit vir jou gee.","Uthisha noma umqondisi wakho uzokunika yona.","Morutabana kgotsa mofatlhosi wa gago o tla go e naya."],
"Next →":["Volgende →","Okulandelayo →","Se se latelang →"],
"Nice! 🎉":["Mooi! 🎉","Kuhle! 🎉","Go monate! 🎉"],
"You're in the {0} group ({1}).":["Jy is in die {0}-groep ({1}).","Usesiqenjini se-{0} ({1}).","O mo setlhopheng sa {0} ({1})."],
"What's your first name?":["Wat is jou voornaam?","Ubani igama lakho?","Leina la gago ke mang?"],
"Use your first name or a nickname. Use the same one next time to keep your progress.":["Gebruik jou voornaam of bynaam. Gebruik dieselfde een volgende keer om jou vordering te hou.","Sebenzisa igama lakho noma isidlaliso. Sebenzisa lona futhi ngokuzayo ukuze ugcine inqubekela-phambili yakho.","Dirisa leina la gago kgotsa leina la sefane. Dirisa le le tshwanang ka nako e e latelang go boloka tswelelopele ya gago."],
"Let's play →":["Kom ons speel →","Asidlale →","A re tshameke →"],
"← Different code":["← Ander kode","← Enye ikhodi","← Khoutu e nngwe"],
"Hi {0}! 👋":["Hallo {0}! 👋","Sawubona {0}! 👋","Dumela {0}! 👋"],
"{0} · code {1}. Pick a game.":["{0} · kode {1}. Kies 'n speletjie.","{0} · ikhodi {1}. Khetha umdlalo.","{0} · khoutu {1}. Tlhopha motshameko."],
"Not {0}? Switch player":["Nie {0} nie? Ruil speler","Akusiye u-{0}? Shintsha umdlali","Ga se {0}? Fetola motshameki"],
"▶ Continue":["▶ Gaan voort","▶ Qhubeka","▶ Tswelela"],
"That code doesn't work. Check it with your teacher.":["Daardie kode werk nie. Vra jou onderwyser.","Leyo khodi ayisebenzi. Buza uthisha wakho.","Khoutu eo ga e bereke. Botsa morutabana wa gago."],
"Type the code first.":["Tik eers die kode.","Bhala ikhodi kuqala.","Kwala khoutu pele."],
"Type your name first.":["Tik eers jou naam.","Bhala igama lakho kuqala.","Kwala leina la gago pele."],
"Language":["Taal","Ulimi","Puo"],
"📲 Install Choko":["📲 Installeer Choko","📲 Faka i-Choko","📲 Tsenya Choko"],
"Easy":["Maklik","Kulula","Bonolo"],"Medium":["Medium","Okuphakathi","Magareng"],"Hard":["Moeilik","Kunzima","Thata"],
"Budget":["Begroting","Isabelomali","Tekanyetso"],"The Year":["Die Jaar","Unyaka","Ngwaga"],"Scam Spotter":["Bedrogspeurder","Umbambi Wenkohliso","Mmoni wa Tsietso"],"Bank Match":["Bankpas","Fanisa Ibhange","Tshwantsha Banka"],"JSE Climb":["JSE-Klim","Ukukhuphuka kwe-JSE","Go Palama JSE"],
"Split your pocket money into jars and survive four weeks of surprises.":["Verdeel jou sakgeld in flesse en oorleef vier weke se verrassings.","Hlukanisa imali yakho ephaketheni ezitsheni bese usinda emasontweni amane okumangaza.","Arola madi a gago a kgwedi mo dinkgweng mme o fete dibeke di le nne tsa dilo tse di sa lebelelwang."],
"Changing income, rising prices, investing, scams and two big goals.":["Veranderende inkomste, stygende pryse, belê, bedrog en twee groot doelwitte.","Iholo elishintshayo, amanani akhuphukayo, ukutshala imali, inkohliso nemigomo emibili emikhulu.","Lotseno lo lo fetogang, ditlhwatlhwa tse di godileng, peeletso, tsietso le maikaelelo a mabedi a magolo."],
"Legit or scam? Then tap the red flags.":["Eg of bedrog? Tik dan op die rooi vlae.","Okwangempela noma inkohliso? Bese uthinta amafulegi abomvu.","Ke nnete kgotsa tsietso? Morago tobetsa difolaga tse dikhibidu."],
"Pick the right bank product for each life moment. Keep your health and credit strong.":["Kies die regte bankproduk vir elke lewensoomblik. Hou jou gesondheid en krediet sterk.","Khetha umkhiqizo webhange ofanele isikhathi ngasinye sempilo. Gcina impilo nesikweletu sakho siqinile.","Tlhopha setlamelwa sa banka se se siameng mo nakong nngwe le nngwe ya botshelo. Tshola boitekanelo le sekoloto sa gago di nonofile."],
"Grow R10,000 in shares. Can you beat Lazy Lerato?":["Laat R10 000 in aandele groei. Kan jy Lui Lerato klop?","Khulisa u-R10,000 ngamasheya. Ungamshaya uLerato Ovilaphayo?","Godisa R10,000 ka dishere. A o ka fenya Lerato yo o Bodutu?"],
"Finish any game":["Voltooi enige speletjie","Qeda noma yimuphi umdlalo","Fetsa motshameko ofe kapa ofe"],
"Finish all five games":["Voltooi al vyf speletjies","Qeda yonke imidlalo emihlanu","Fetsa metshameko yotlhe e metlhano"],
"Finish 3 games without a loan shark":["Voltooi 3 speletjies sonder 'n woekeraar","Qeda imidlalo emi-3 ngaphandle kukamashonisa","Fetsa metshameko e le 3 kwa ntle ga mashonisa"],
"End a game with a credit score of 700+":["Eindig 'n speletjie met 'n kredietpunt van 700+","Qeda umdlalo unamaphuzu esikweletu angu-700+","Fetsa motshameko o na le maduo a sekoloto a 700+"],
"End a game with financial health of 80+":["Eindig 'n speletjie met finansiële gesondheid van 80+","Qeda umdlalo unempilo yezimali engu-80+","Fetsa motshameko o na le boitekanelo jwa madi jwa 80+"],
"Reach a savings goal in Budget or The Year":["Bereik 'n spaardoelwit in Begroting of Die Jaar","Finyelela umgomo wokonga ku-Isabelomali noma ku-Unyaka","Fitlhelela maikaelelo a polokelo mo Tekanyetsong kgotsa mo Ngwageng"],
"Spot 80%+ of messages correctly in Scam Spotter":["Identifiseer 80%+ van boodskappe reg in Bedrogspeurder","Bona kahle u-80%+ wemilayezo ku-Umbambi Wenkohliso","Lemoga 80%+ ya melaetsa sentle mo go Mmoni wa Tsietso"],
"Beat Lazy Lerato in JSE Climb":["Klop Lui Lerato in JSE-Klim","Shaya uLerato Ovilaphayo ku-JSE","Fenya Lerato yo o Bodutu mo JSE"],
"Get 3 stars in Bank Match":["Kry 3 sterre in Bankpas","Thola izinkanyezi ezi-3 ku-Fanisa Ibhange","Bona dinaledi di le 3 mo Tshwantsha Banka"],
"Score higher in a final quiz than in the warm-up":["Kry 'n hoër punt in die finale vasvra as in die opwarm","Thola amaphuzu aphezulu emibuzweni yokugcina kunasekuqaleni","Bona maduo a a kwa godimo mo dipotsong tsa bofelo go feta tsa go itshidila"],
"Finish a game on Hard":["Voltooi 'n speletjie op Moeilik","Qeda umdlalo ezingeni Elinzima","Fetsa motshameko mo legatong le le Thata"],
"Play on 3 different days":["Speel op 3 verskillende dae","Dlala ezinsukwini ezi-3 ezihlukene","Tshameka ka malatsi a le 3 a a farologaneng"],
"Save a game and come back to finish it":["Stoor 'n speletjie en kom terug om dit klaar te maak","Gcina umdlalo bese ubuya uwuqede","Boloka motshameko mme o boe go o fetsa"],
// welcome card tags
// menu / nav
"Home":["Tuis","Ekhaya","Gae"],"Back":["Terug","Emuva","Morago"],"Playing as":["Speel as","Udlala njengo","O tshameka jaaka"],"My profile & badges":["My profiel en kentekens","Iphrofayela yami nezimpawu","Porofaele ya me le dibeche"],
"Facilitator":["Fasiliteerder","Umqondisi","Mofatlhosi"],"Lesson packs":["Lesplanne","Amaphakethe ezifundo","Diphuthego tsa dithuto"],"Brand & colours":["Handelsmerk en kleure","Uphawu nemibala","Leina la kgwebo le mebala"],
// save / resume
"Leaving the game?":["Verlaat jy die speletjie?","Uyaphuma emdlalweni?","A o tswa mo motshamekong?"],
"You're about to exit {0}. Your game will be saved, so you can carry on later from the same spot.":["Jy is op pad om {0} te verlaat. Jou speletjie word gestoor sodat jy later van dieselfde plek af kan voortgaan.","Usuzophuma ku-{0}. Umdlalo wakho uzogcinwa, ukuze uqhubeke kamuva kusukela lapho ugcine khona.","O tlile go tswa mo go {0}. Motshameko wa gago o tla bolokwa, gore o tswelele moragonyana go tswa fa o emetseng teng."],
"Save & exit":["Stoor en verlaat","Gcina uphume","Boloka o tswe"],"Keep playing":["Speel verder","Qhubeka udlala","Tswelela o tshameka"],
"Welcome back! 👋":["Welkom terug! 👋","Siyakwamukela futhi! 👋","O amogetswe gape! 👋"],
"You have a saved game of {0} from {1}. Carry on where you left off?":["Jy het 'n gestoorde {0}-speletjie van {1}. Gaan voort waar jy opgehou het?","Unomdlalo ogciniwe we-{0} kusukela ngo-{1}. Uqhubeke lapho ugcine khona?","O na le motshameko o o bolokilweng wa {0} go tswa ka {1}. Tswelela fa o emetseng teng?"],
"Continue":["Gaan voort","Qhubeka","Tswelela"],"Start over":["Begin oor","Qala phansi","Simolola gape"],
// health bar + lenders
"Financial health":["Finansiële gesondheid","Impilo yezimali","Boitekanelo jwa madi"],"Credit":["Krediet","Isikweletu","Sekoloto"],"Credit score":["Kredietpunt","Amaphuzu esikweletu","Maduo a sekoloto"],
"Strong":["Sterk","Uqinile","O nonofile"],"Shaky":["Wankelrig","Uyanyakazela","Ga o a tsepama"],"In trouble":["In die moeilikheid","Usenkingeni","O mo mathateng"],
"Cash":["Kontant","Imali","Madi"],"Debt":["Skuld","Isikweletu","Molato"],"Shares":["Aandele","Amasheya","Dishere"],
"You're short by {0}":["Jy kort {0}","Ushoda ngo-{0}","O tlhaela ka {0}"],"Two lenders are knocking…":["Twee leners klop aan…","Ababolekisi ababili bayangqongqoza…","Baadimi ba babedi ba kokota…"],
"Bank loan":["Banklening","Imali ebolekwe ebhange","Kadimo ya banka"],"Borrow from the bank":["Leen by die bank","Boleka ebhange","Adima mo bankeng"],
"Mashonisa (loan shark)":["Mashonisa (woekeraar)","Umashonisa (umbolekisi ongekho emthethweni)","Mashonisa (moadimi yo o kgatelelang)"],"Take the mashonisa's cash":["Vat die mashonisa se kontant","Thatha imali kamashonisa","Tsaya madi a mashonisa"],
"Borrow":["Leen","Boleka","Adima"],"Pay off debt now":["Betaal nou skuld af","Khokha isikweletu manje","Duela molato jaanong"],
"Don't borrow, cut back instead (health drops)":["Moenie leen nie, sny eerder terug (gesondheid daal)","Ungabolekí, kunalokho yehlisa ukusebenzisa (impilo iyehla)","O se ka wa adima, fokotsa go dirisa (boitekanelo bo a wela)"],
"{0} interest a month, paid back in 4 parts. The bank checks your credit first. Paying on time raises your credit score.":["{0} rente per maand, in 4 dele terugbetaal. Die bank kyk eers na jou krediet. As jy betyds betaal, styg jou kredietpunt.","Inzalo ka-{0} ngenyanga, ikhokhwa ngezingxenye ezi-4. Ibhange liqala lihlole isikweletu sakho. Ukukhokha ngesikhathi kukhuphula amaphuzu esikweletu sakho.","Tswala ya {0} ka kgwedi, e duelwa ka dikarolo di le 4. Banka e simolola ka go lebelela sekoloto sa gago. Go duela ka nako go tlhatlosa maduo a sekoloto sa gago."],
"Declined. Your credit score ({0}) or financial health is too low. Banks check that you can afford it.":["Geweier. Jou kredietpunt ({0}) of finansiële gesondheid is te laag. Banke kyk of jy dit kan bekostig.","Kwenqatshiwe. Amaphuzu esikweletu sakho ({0}) noma impilo yezimali iphansi kakhulu. Amabhange ahlola ukuthi uyakwazi ukukhokha.","Go ganetswe. Maduo a sekoloto sa gago ({0}) kgotsa boitekanelo jwa madi bo kwa tlase thata. Dibanka di lebelela gore a o kgona go duela."],
"Cash now, no questions. 30% of the loan added every round. Never helps your credit, and missing a payment gets ugly.":["Kontant nou, geen vrae nie. 30% van die lening word elke rondte bygevoeg. Help nooit jou krediet nie, en as jy 'n betaling mis, word dit lelik.","Imali manje, ayikho imibuzo. U-30% wemali ebolekiwe wengezwa njalo ngomzuliswano. Ayisizi isikweletu sakho, futhi uma ungakhokhi kuba kubi.","Madi jaanong, ga go dipotso. 30% ya kadimo e okediwa mo kgaolong nngwe le nngwe. Ga e thuse sekoloto sa gago, mme fa o sa duele go nna maswe."],
// rewards
"Level up! 🎉":["Vlak op! 🎉","Ukhuphukile! 🎉","O tlhatlogile! 🎉"],"New badge! 🏅":["Nuwe kenteken! 🏅","Uphawu olusha! 🏅","Beche e ntšhwa! 🏅"],"See my profile":["Sien my profiel","Bona iphrofayela yami","Bona porofaele ya me"],"Level":["Vlak","Izinga","Legato"],"LEVEL":["VLAK","IZINGA","LEGATO"],
"Rookie Saver":["Nuweling-spaarder","Umongi Osaqalayo","Mmoloki yo Mošwa"],"Smart Spender":["Slim Besteder","Umsebenzisi Ohlakaniphile","Mosenyi yo o Botlhale"],"Budget Boss":["Begrotingsbaas","Umphathi Wesabelomali","Mookamedi wa Tekanyetso"],"Money Maestro":["Geldmeester","Ingcweti Yemali","Mmetli wa Madi"],"Wealth Builder":["Rykdombouer","Umakhi Wengcebo","Moagi wa Khumo"],"Choko Legend":["Choko-legende","Iqhawe le-Choko","Mogaka wa Choko"],
"First Finish":["Eerste klaarmaak","Ukuqeda Kokuqala","Go Fetsa ga Ntlha"],"All-Rounder":["Alleskunner","Owenza Konke","Yo o Dirang Tsotlhe"],"Debt-Free":["Skuldvry","Ngaphandle Kwesikweletu","Kwa ntle ga Molato"],"Credit Star":["Kredietster","Inkanyezi Yesikweletu","Naledi ya Sekoloto"],"Healthy Wallet":["Gesonde Beursie","Isikhwama Esiphilile","Sepatšhe se se Itekanetseng"],"Goal Getter":["Doelwitbereiker","Ofinyelela Imigomo","Yo o Fitlhelelang Maikaelelo"],"Scam Buster":["Bedrogbreker","Umbambi Wenkohliso","Mofenyi wa Tsietso"],"Beat Lerato":["Klop Lerato","Shaya uLerato","Fenya Lerato"],"Bank Whiz":["Bankfundi","Ingcweti Yebhange","Setswerere sa Banka"],"Quiz Climber":["Vasvra-klimmer","Okhuphuka Kumbuzo","Mopalami wa Dipotso"],"Hard Mode Hero":["Moeilik-modus-held","Iqhawe Lezinga Elinzima","Mogaka wa Legato le le Thata"],"Regular":["Gereelde speler","Ovamile","Wa Ka Metlha"],"Comeback":["Terugkeer","Ukubuya","Go Boa"],
"games finished":["speletjies klaar","imidlalo eqediwe","metshameko e e fedileng"],"badges":["kentekens","izimpawu","dibeche"],"days played":["dae gespeel","izinsuku odlale ngazo","malatsi a o tshamekileng"],
"My badges":["My kentekens","Izimpawu zami","Dibeche tsa me"],"My games":["My speletjies","Imidlalo yami","Metshameko ya me"],"My certificate":["My sertifikaat","Isitifiketi sami","Setifikeiti sa me"],"Unlocked":["Ontsluit","Kuvuliwe","E butswe"],
"XP to the next level":["XP tot die volgende vlak","XP ukuya ezingeni elilandelayo","XP go ya kwa legatong le le latelang"],"Top level reached!":["Hoogste vlak bereik!","Ufinyelele izinga eliphezulu!","O fitlheletse legato le le kwa godimo!"],
"Print or save your certificate and show your family!":["Druk of stoor jou sertifikaat en wys dit vir jou familie!","Phrinta noma ugcine isitifiketi sakho ubonise umndeni wakho!","Gatisa kgotsa boloka setifikeiti sa gago mme o se bontshe lelapa la gago!"],
"Open my certificate":["Maak my sertifikaat oop","Vula isitifiketi sami","Bula setifikeiti sa me"],"Finish your first game to unlock your certificate.":["Voltooi jou eerste speletjie om jou sertifikaat te ontsluit.","Qeda umdlalo wakho wokuqala ukuze uvule isitifiketi sakho.","Fetsa motshameko wa gago wa ntlha go bula setifikeiti sa gago."],
"played":["gespeel","kudlalwe","o tshamekile"],"best":["beste","okungcono","se se gaisang"],"Play now →":["Speel nou →","Dlala manje →","Tshameka jaanong →"],
// quiz frame
"Warm-up game":["Opwarmspeletjie","Umdlalo wokuqala","Motshameko wa go itshidila"],"Warm-up round":["Opwarmrondte","Umzuliswano wokuqala","Kgaolo ya go itshidila"],"Warm-up check":["Opwarmtoets","Ukuhlola kokuqala","Tekolo ya go itshidila"],
"Final quiz":["Finale vasvra","Imibuzo yokugcina","Dipotso tsa bofelo"],"Final round":["Finale rondte","Umzuliswano wokugcina","Kgaolo ya bofelo"],"Final check":["Finale toets","Ukuhlola kokugcina","Tekolo ya bofelo"],
"Next question →":["Volgende vraag →","Umbuzo olandelayo →","Potso e e latelang →"],"See my results 🏆":["Sien my uitslae 🏆","Bona imiphumela yami 🏆","Bona maduo a me 🏆"],"Start the game 🚀":["Begin die speletjie 🚀","Qala umdlalo 🚀","Simolola motshameko 🚀"],
"Tap your answer. We'll show you straight away.":["Tik jou antwoord. Ons wys jou dadelik.","Thinta impendulo yakho. Sizokukhombisa ngokushesha.","Tobetsa karabo ya gago. Re tla go bontsha ka bonako."],
"Just guess! Warm-up answers don't count against you.":["Raai net! Opwarmantwoorde tel nie teen jou nie.","Qagela nje! Izimpendulo zokuqala azikubalelwa kabi.","Akanya fela! Dikarabo tsa go itshidila ga di go balelwe bosula."],
// Bank Match game
"Life throws a money moment at you every month. Pick the right <b>bank product</b> to earn more, pay less, and keep your <b>financial health</b> and <b>credit score</b> strong.":["Die lewe gooi elke maand 'n geldoomblik na jou. Kies die regte <b>bankproduk</b> om meer te verdien, minder te betaal en jou <b>finansiële gesondheid</b> en <b>kredietpunt</b> sterk te hou.","Impilo ikunika isikhathi semali njalo ngenyanga. Khetha <b>umkhiqizo webhange</b> ofanele ukuze uhole kakhulu, ukhokhe kancane, futhi ugcine <b>impilo yezimali</b> <b>namaphuzu esikweletu</b> eqinile.","Botshelo bo go naya nako ya madi kgwedi nngwe le nngwe. Tlhopha <b>setlamelwa sa banka</b> se se siameng go bona go feta, go duela go le gonnye, le go tshola <b>boitekanelo jwa madi</b> le <b>maduo a sekoloto</b> di nonofile."],
"Run out of money and lenders appear: the bank (only if your credit is good) or the mashonisa (always). Choose wisely.":["As jou geld opraak, daag leners op: die bank (net as jou krediet goed is) of die mashonisa (altyd). Kies verstandig.","Uma imali iphela, kuvela ababolekisi: ibhange (uma isikweletu sakho sisihle kuphela) noma umashonisa (njalo). Khetha ngokuhlakanipha.","Fa madi a fela, baadimi ba a tlhaga: banka (fela fa sekoloto sa gago se siame) kgotsa mashonisa (ka metlha). Tlhopha ka botlhale."],
"Your level":["Jou vlak","Izinga lakho","Legato la gago"],"Month {0} of {1}":["Maand {0} van {1}","Inyanga {0} kwezi-{1}","Kgwedi {0} ya {1}"],"Product cards":["Produkkaarte","Amakhadi emikhiqizo","Dikarata tsa ditlamelwa"],
"💡 Is this a need, a want, or a long-term goal? Tap a card.":["💡 Is dit 'n behoefte, 'n begeerte of 'n langtermyndoelwit? Tik 'n kaart.","💡 Ingabe lokhu kuyisidingo, isifiso, noma umgomo wesikhathi eside? Thinta ikhadi.","💡 A se ke tlhokego, keletso, kgotsa maikaelelo a nako e telele? Tobetsa karata."],
"Money in":["Geld in","Imali engenayo","Madi a a tsenang"],"Money out":["Geld uit","Imali ephumayo","Madi a a tswang"],"Fee {0}":["Fooi {0}","Imali ekhokhwayo {0}","Tuelo {0}"],"No fee":["Geen fooi","Ayikho imali ekhokhwayo","Ga go tuelo"],
"Next month →":["Volgende maand →","Inyanga elandelayo →","Kgwedi e e latelang →"],"See results":["Sien uitslae","Bona imiphumela","Bona maduo"],
"Rival: <b>Spend-it Sipho</b> owes {0} and counting…":["Teenstander: <b>Spandeer-dit Sipho</b> skuld {0} en dit groei…","Imbangi: <b>uSipho Osebenzisa Konke</b> ukweleta u-{0} futhi kuyanda…","Mophadisani: <b>Sipho yo o Senyang</b> o kolota {0} mme go a oketsega…"],
"<b>✅ Great match!</b>":["<b>✅ Uitstekende keuse!</b>","<b>✅ Kufanelana kahle!</b>","<b>✅ Tlhopho e e siameng!</b>"],"<b>👍 Not bad.</b>":["<b>👍 Nie sleg nie.</b>","<b>👍 Akukubi.</b>","<b>👍 Ga go a maswe.</b>"],"<b>❌ Costly.</b>":["<b>❌ Duur.</b>","<b>❌ Kubiza.</b>","<b>❌ Go a tura.</b>"],
"So close: a <b>{0}</b> would have earned {1} more.":["Amper: 'n <b>{0}</b> sou {1} meer verdien het.","Kancane nje: i-<b>{0}</b> ibizokuhola u-{1} ngaphezulu.","Go gaufi: <b>{0}</b> e ka bo e go dueletse {1} go feta."],
"That choice cost {0}. Best pick: <b>{1}</b>.":["Daardie keuse het {0} gekos. Beste keuse: <b>{1}</b>.","Lokho kukhetha kukubize u-{0}. Okungcono: <b>{1}</b>.","Tlhopho eo e go turetse {0}. Tlhopho e e gaisang: <b>{1}</b>."],
"💧 Fee leak: {0} in bank fees this month.":["💧 Fooi-lek: {0} aan bankfooie hierdie maand.","💧 Imali evuzayo: u-{0} ngezimali zebhange kule nyanga.","💧 Madi a a dutlang: {0} ka dituelo tsa banka kgwedi eno."],
"🔥 Streak bonus ×2!":["🔥 Reeks-bonus ×2!","🔥 Ibhonasi yokulandelana ×2!","🔥 Bonase ya tatellano ×2!"],"One more for a streak bonus!":["Nog een vir 'n reeks-bonus!","Okukodwa futhi ukuze uthole ibhonasi!","E nngwe gape go bona bonase!"],
"Year complete!":["Jaar voltooi!","Unyaka uphelile!","Ngwaga o fedile!"],"Play again":["Speel weer","Dlala futhi","Tshameka gape"],"Try the next level ⬆️":["Probeer die volgende vlak ⬆️","Zama izinga elilandelayo ⬆️","Leka legato le le latelang ⬆️"],"All games":["Alle speletjies","Yonke imidlalo","Metshameko yotlhe"],
"Meanwhile <b>Spend-it Sipho</b> ended the year owing {0}.":["Intussen het <b>Spandeer-dit Sipho</b> die jaar met {0} skuld geëindig.","Okwamanje <b>uSipho Osebenzisa Konke</b> uqede unyaka ekweleta u-{0}.","Ka nako eo <b>Sipho yo o Senyang</b> o feditse ngwaga a kolota {0}."],
// products
"Transaction account":["Transaksierekening","I-akhawunti yokuthenga","Akhaonto ya ditirisano"],"Savings account":["Spaarrekening","I-akhawunti yokonga","Akhaonto ya polokelo"],"Notice deposit":["Kennisgewingdeposito","Idiphozithi yesaziso","Polokelo ya kitsiso"],"Fixed deposit":["Vaste deposito","Idiphozithi engaguquki","Polokelo e e tsepameng"],"Tax-free savings":["Belastingvrye spaar","Ukonga okungakhokhelwa intela","Polokelo e e sa lefelweng lekgetho"],"Credit card":["Kredietkaart","Ikhadi lesikweletu","Karata ya sekoloto"],"Overdraft":["Oortrekking","I-overdraft","Kadimo ya akhaonto"],"Personal loan":["Persoonlike lening","Imali-mboleko yomuntu siqu","Kadimo ya motho ka namana"],"Funeral cover":["Begrafnisdekking","Umshwalense womngcwabo","Inshorense ya phitlho"],
"Your everyday account to get paid and pay. Little or no interest.":["Jou alledaagse rekening om betaal te word en te betaal. Min of geen rente.","I-akhawunti yakho yansuku zonke yokuholelwa nokukhokha. Inzalo encane noma ayikho.","Akhaonto ya gago ya letsatsi le letsatsi ya go duelwa le go duela. Tswala e nnye kgotsa ga e yo."],
"Earns some interest. You can take money out any time.":["Verdien 'n bietjie rente. Jy kan enige tyd geld uithaal.","Ithola inzalo encane. Ungakhipha imali noma nini.","E bona tswala e nnye. O ka ntsha madi nako nngwe le nngwe."],
"Better interest. You must give 32 days' notice to take money out.":["Beter rente. Jy moet 32 dae kennis gee om geld uit te haal.","Inzalo engcono. Kufanele unikeze isaziso sezinsuku ezingama-32 ukuze ukhiphe imali.","Tswala e e botoka. O tshwanetse go neela kitsiso ya malatsi a le 32 go ntsha madi."],
"Locked away for a set time for the best interest. Penalty if you break it early.":["Vir 'n vaste tyd weggesluit vir die beste rente. Boete as jy dit vroeg breek.","Ivalelwe isikhathi esithile ukuze ithole inzalo engcono kakhulu. Kunenhlawulo uma uyiphula ngaphambi kwesikhathi.","E notletswe sebaka se se tlhomilweng go bona tswala e e gaisang. Kotlo fa o e roba pele ga nako."],
"Growth is tax-free. Up to R36,000 a year. Best for long-term goals.":["Groei is belastingvry. Tot R36 000 per jaar. Beste vir langtermyndoelwitte.","Ukukhula akukhokhelwa intela. Kuze kufike ku-R36,000 ngonyaka. Kuhle kakhulu emigomweni yesikhathi eside.","Kgolo ga e lefelwe lekgetho. Go fitlha R36,000 ka ngwaga. E siame thata mo maikaelelong a nako e telele."],
"Borrow now, pay later. Interest-free only if you pay it all back each month.":["Leen nou, betaal later. Rentevry net as jy alles elke maand terugbetaal.","Boleka manje, ukhokhe kamuva. Ayinayo inzalo kuphela uma ukhokha konke njalo ngenyanga.","Adima jaanong, duela moragonyana. Ga e na tswala fela fa o busetsa tsotlhe kgwedi nngwe le nngwe."],
"A short-term buffer on your account. Expensive if you use it for long.":["'n Korttermynbuffer op jou rekening. Duur as jy dit lank gebruik.","Isivikelo sesikhashana ku-akhawunti yakho. Iyabiza uma uyisebenzisa isikhathi eside.","Thuso ya nakwana mo akhaontong ya gago. E a tura fa o e dirisa lobaka lo loleele."],
"A fixed amount with fixed instalments. For planned big costs.":["'n Vaste bedrag met vaste paaiemente. Vir beplande groot uitgawes.","Inani elinqunyiwe elinezitolimende ezinqunyiwe. Ezindlekweni ezinkulu ezihleliwe.","Selekanyo se se tlhomilweng ka dituelo tse di tlhomilweng. Ya ditshenyegelo tse dikgolo tse di rulagantsweng."],
"A small monthly premium that pays out quickly for funeral costs.":["'n Klein maandelikse premie wat vinnig vir begrafniskoste uitbetaal.","Inkokhelo encane yanyanga zonke ekhokha ngokushesha izindleko zomngcwabo.","Tuelo e nnye ya kgwedi e e duelang ka bonako ditshenyegelo tsa phitlho."],
// events
"You got your first pay from a weekend job.":["Jy het jou eerste salaris van 'n naweekwerk gekry.","Uthole iholo lakho lokuqala emsebenzini wangempelasonto.","O amogetse tuelo ya gago ya ntlha go tswa mo tirong ya beke."],
"Pay goes into a transaction account. Then move some into savings straight away.":["Salaris gaan in 'n transaksierekening. Skuif dan dadelik 'n deel na spaar.","Iholo lingena ku-akhawunti yokuthenga. Bese udlulisela enye ekongeni ngokushesha.","Tuelo e tsena mo akhaontong ya ditirisano. Morago fetisetsa bontlhanngwe mo polokelong ka bonako."],
"You want to save for the matric dance in 10 months.":["Jy wil vir die matriekafskeid oor 10 maande spaar.","Ufuna ukongela umdanso we-matric ezinyangeni eziyi-10.","O batla go bolokela mmino wa matriki mo dikgweding di le 10."],
"A notice deposit earns more than ordinary savings, and the 32-day wait stops impulse spending.":["'n Kennisgewingdeposito verdien meer as gewone spaar, en die 32 dae se wag keer impulsiewe besteding.","Idiphozithi yesaziso ithola okungaphezu kokonga okujwayelekile, futhi ukulinda izinsuku ezingama-32 kuvimbela ukusebenzisa imali ngokungazicabangi.","Polokelo ya kitsiso e bona go feta polokelo e e tlwaelegileng, mme go leta malatsi a le 32 go thibela go senya madi o sa akanye."],
"Gogo gives you money and says: \"Don't touch it for 5 years.\"":["Ouma gee vir jou geld en sê: \"Moenie dit vir 5 jaar aanraak nie.\"","UGogo ukunika imali athi: \"Ungayithinti iminyaka emi-5.\"","Nkuku o go naya madi a re: \"O se ka wa a ama dingwaga di le 5.\""],
"Long-term money grows tax-free in a tax-free savings account. A fixed deposit is fine too.":["Langtermyngeld groei belastingvry in 'n belastingvrye spaarrekening. 'n Vaste deposito is ook goed.","Imali yesikhathi eside ikhula ngaphandle kwentela ku-akhawunti yokonga engakhokhelwa intela. Idiphozithi engaguquki nayo ilungile.","Madi a nako e telele a gola kwa ntle ga lekgetho mo polokelong e e sa lefelweng lekgetho. Polokelo e e tsepameng le yone e siame."],
"Your phone is stolen. A new one costs money today.":["Jou foon is gesteel. 'n Nuwe een kos vandag geld.","Ifoni yakho intshontshiwe. Entsha ibiza imali namuhla.","Founu ya gago e utswitswe. E ntšhwa e tura madi gompieno."],
"An emergency fund in savings means no interest. A credit card is OK only if you pay it all back next month.":["'n Noodfonds in spaar beteken geen rente nie. 'n Kredietkaart is net reg as jy alles volgende maand terugbetaal.","Isikhwama sezimo eziphuthumayo ekongeni sisho ukuthi ayikho inzalo. Ikhadi lesikweletu lilungile kuphela uma ukhokha konke ngenyanga ezayo.","Letlole la tshoganyetso mo polokelong le raya gore ga go tswala. Karata ya sekoloto e siame fela fa o busetsa tsotlhe kgwedi e e tlang."],
"You want new sneakers, but you only have a third of the price.":["Jy wil nuwe tekkies hê, maar jy het net 'n derde van die prys.","Ufuna izicathulo ezintsha, kodwa unengxenye eyodwa kwezintathu yentengo.","O batla ditlhako tse dintšhwa, mme o na le karolo ya boraro fela ya tlhwatlhwa."],
"Save up first. Borrowing for wants is how debt traps start.":["Spaar eers. Om vir begeertes te leen, is hoe skuldstrikke begin.","Qala wonge. Ukubolekela izifiso yindlela izicupho zezikweletu eziqala ngayo.","Boloka pele. Go adimela dikeletso ke kafa merino ya melato e simololang ka teng."],
"Your family wants cover in case someone passes away.":["Jou familie wil dekking hê ingeval iemand sterf.","Umndeni wakho ufuna ukuvikeleka uma kwenzeka othile eshona.","Lelapa la gago le batla tshireletso fa mongwe a ka tlhokafala."],
"Funeral cover pays out fast, so families don't have to run to a loan shark.":["Begrafnisdekking betaal vinnig uit, sodat families nie na 'n woekeraar hoef te hardloop nie.","Umshwalense womngcwabo ukhokha ngokushesha, ukuze imindeni ingagijimeli kumashonisa.","Inshorense ya phitlho e duela ka bonako, gore malapa a se ka a tshwanela go tabogela kwa go mashonisa."],
"Where should your money sit day to day for airtime, taxis and lunch?":["Waar moet jou geld daagliks lê vir lugtyd, taxi's en middagete?","Imali yakho kufanele ihlale kuphi nsuku zonke ye-airtime, amatekisi nesidlo sasemini?","Madi a gago a tshwanetse go nna kae letsatsi le letsatsi a nako ya mogala, ditekesi le dijo tsa motshegare?"],
"A transaction account on a cheap fee plan. Always check the monthly fee.":["'n Transaksierekening op 'n goedkoop fooiplan. Kyk altyd na die maandelikse fooi.","I-akhawunti yokuthenga enohlelo lwezimali ezishibhile. Hlala uhlola imali yanyanga zonke.","Akhaonto ya ditirisano e e nang le leano la dituelo tse di tlhotlhwa tlase. Ka metlha lebelela tuelo ya kgwedi."],
"You have money you won't need for exactly 12 months.":["Jy het geld wat jy vir presies 12 maande nie nodig sal hê nie.","Unemali ongeke uyidinge izinyanga eziyi-12 ncamashi.","O na le madi a o ka se a tlhokeng dikgwedi di le 12 tota."],
"Known time + no need to touch it = fixed deposit for the best interest.":["Bekende tyd + geen nodigheid om dit aan te raak nie = vaste deposito vir die beste rente.","Isikhathi esaziwayo + asikho isidingo sokuyithinta = idiphozithi engaguquki ukuze uthole inzalo engcono.","Nako e e itsiweng + ga go tlhokego ya go a ama = polokelo e e tsepameng go bona tswala e e gaisang."],
"Your aunt needs money for a course that will raise her salary.":["Jou tante het geld nodig vir 'n kursus wat haar salaris sal verhoog.","Ubabekazi wakho udinga imali yesifundo esizokhuphula iholo lakhe.","Rakgadi wa gago o tlhoka madi a thuto e e tla tlhatlosang tuelo ya gagwe."],
"A personal loan with fixed instalments suits a planned investment in yourself.":["'n Persoonlike lening met vaste paaiemente pas by 'n beplande belegging in jouself.","Imali-mboleko yomuntu siqu enezitolimende ezinqunyiwe ifanele ukutshala imali kuwe okuhleliwe.","Kadimo ya motho ka namana ka dituelo tse di tlhomilweng e siametse peeletso e e rulagantsweng mo go wena."],
"Payday is 3 days away and your account is short for a debit order.":["Betaaldag is oor 3 dae en jou rekening kort geld vir 'n debietorder.","Usuku lokuhola lusele izinsuku ezi-3 futhi i-akhawunti yakho ishoda nge-debit order.","Letsatsi la tuelo le sa ntse le le malatsi a le 3 mme akhaonto ya gago e tlhaela mo debit order."],
"A small overdraft for a few days beats a bounced debit order, which hurts your credit score.":["'n Klein oortrekking vir 'n paar dae is beter as 'n teruggestuurde debietorder, wat jou kredietpunt seermaak.","I-overdraft encane yezinsuku ezimbalwa ingcono kune-debit order ebuyiswayo, elimaza amaphuzu esikweletu sakho.","Kadimo e nnye ya malatsi a se kae e botoka go na le debit order e e busediwang, e e utlwisang maduo a sekoloto botlhoko."],
// JSE Climb
"You get <b>R10,000</b> to invest in six (made-up) South African companies. Each round is one year. News moves prices, dividends pay you, and every trade costs a fee.":["Jy kry <b>R10 000</b> om in ses (versinde) Suid-Afrikaanse maatskappye te belê. Elke rondte is een jaar. Nuus beweeg pryse, dividende betaal jou en elke transaksie kos 'n fooi.","Uthola u-<b>R10,000</b> ukuze utshale ezinkampanini eziyisithupha (ezakhiwe) zaseNingizimu Afrika. Umzuliswano ngamunye ungunyaka owodwa. Izindaba zinyakazisa amanani, izabelo ziyakukhokhela, futhi ukuhweba ngakunye kubiza imali.","O bona <b>R10,000</b> go beeletsa mo dikhampaning di le thataro (tse di itlhametsweng) tsa Aforikaborwa. Kgaolo nngwe le nngwe ke ngwaga. Dikgang di sutisa ditlhwatlhwa, dikabelo di a go duela, mme kgwebo nngwe le nngwe e tura tuelo."],
"Can you beat <b>Lazy Lerato</b>, who just buys a bit of everything and never sells?":["Kan jy <b>Lui Lerato</b> klop, wat net 'n bietjie van alles koop en nooit verkoop nie?","Ungamshaya <b>uLerato Ovilaphayo</b>, othenga okuncane kukho konke futhi angalokothi athengise?","A o ka fenya <b>Lerato yo o Bodutu</b>, yo o rekang go le gonnye ga sengwe le sengwe mme a sa rekise?"],
"Year {0} of {1}":["Jaar {0} van {1}","Unyaka {0} kwe-{1}","Ngwaga {0} wa {1}"],"Next year →":["Volgende jaar →","Unyaka olandelayo →","Ngwaga o o latelang →"],"Next headline:":["Volgende opskrif:","Isihloko esilandelayo:","Setlhogo se se latelang:"],"Hint:":["Wenk:","Isixwayiso:","Kgakololo:"],
"Company":["Maatskappy","Inkampani","Khampani"],"Price":["Prys","Intengo","Tlhwatlhwa"],"You own":["Jy besit","Okungokwakho","O na le"],"Buy {0}":["Koop {0}","Thenga {0}","Reka {0}"],"Sell all":["Verkoop alles","Thengisa konke","Rekisa tsotlhe"],
"Each trade costs {0}. 😴 Lazy Lerato is on {1}.":["Elke transaksie kos {0}. 😴 Lui Lerato is op {1}.","Ukuhweba ngakunye kubiza u-{0}. 😴 ULerato Ovilaphayo uku-{1}.","Kgwebo nngwe le nngwe e tura {0}. 😴 Lerato yo o Bodutu o mo go {1}."],
"Load-shedding returns at Stage 6":["Beurtkrag keer terug op Vlak 6","Ukucishwa kukagesi kubuya ezingeni lesi-6","Go tima motlakase go boa ka Legato la 6"],
"Platinum prices hit a 5-year high":["Platinumpryse bereik 'n 5-jaar-hoogtepunt","Amanani eplatinamu afinyelela ezingeni eliphezulu leminyaka emi-5","Ditlhwatlhwa tsa platinamo di fitlha kwa godimo ga dingwaga di le 5"],
"Reserve Bank cuts interest rates":["Reserwebank verlaag rentekoerse","IReserve Bank yehlisa izinga lenzalo","Banka ya Polokelo e fokotsa dikelo tsa tswala"],
"The rand weakens sharply against the dollar":["Die rand verswak skerp teenoor die dollar","IRandi lehla kakhulu uma liqhathaniswa nedola","Ranta e fokotsega thata kgatlhanong le dolara"],
"Drought hits the northern provinces":["Droogte tref die noordelike provinsies","Isomiso sihlasela izifundazwe ezisenyakatho","Leuba le itaya diporofense tsa bokone"],
"Data prices are cut by the regulator":["Datapryse word deur die reguleerder verlaag","Amanani edatha ehliswa ngumlawuli","Ditlhwatlhwa tsa data di fokodiwa ke molaodi"],
"Record festive-season spending":["Rekordbesteding in die feesseisoen","Ukusetshenziswa kwemali okurekhodiwe ngesikhathi samaholide","Tiriso e e kwa godimo ya madi mo nakong ya meletlo"],
"New solar farm contracts awarded":["Nuwe sonplaaskontrakte toegeken","Izinkontileka ezintsha zamapulazi elanga zinikeziwe","Dikonteraka tse dintšhwa tsa dipolase tsa letsatsi di neilwe"],
"A bank is fined for reckless lending":["'n Bank word beboet vir roekelose lenings","Ibhange lihlawuliswa ngokubolekisa ngokunganaki","Banka e lefisiwa ka ntlha ya go adimisa ka bosilo"],
"A quiet year on the JSE":["'n Stil jaar op die JSE","Unyaka othule ku-JSE","Ngwaga o o didimetseng mo JSE"],
"Market crash: panic selling around the world":["Markineenstorting: paniekverkope regoor die wêreld","Ukuwa kwemakethe: ukuthengisa ngokwesaba emhlabeni wonke","Go wa ga mmaraka: go rekisa ka poifo lefatshe lotlhe"],
"Recovery! Investors come back":["Herstel! Beleggers kom terug","Ukululama! Abatshalizimali bayabuya","Go siama! Babeeletsi ba a boa"]
};
const KEY="finlit_lang";
function lang(){ try{ const l=localStorage.getItem(KEY); return LANGS[l]?l:"en"; }catch(e){ return "en"; } }
const IDX={af:0,zu:1,tn:2};
window.FLT=function(s,...v){
  let out=s; const l=lang();
  if(l!=="en" && D[s] && D[s][IDX[l]]) out=D[s][IDX[l]];
  else if(l!=="en" && typeof C!=="undefined" && C[s] && C[s][IDX[l]]) out=C[s][IDX[l]];
  return v.length?out.replace(/\{(\d)\}/g,(m,i)=>v[+i]!==undefined?v[+i]:m):out;
};
window.FLI18N={ LANGS, get:lang,
  set(l){ if(!LANGS[l]) l="en"; try{ localStorage.setItem(KEY,l); localStorage.setItem("moneymoves_lang", l==="tn"?"en":l); }catch(e){} document.documentElement.lang=l; document.dispatchEvent(new CustomEvent("finlit-lang",{detail:l})); },
  picker(){ const cur=lang(); return `<div class="fl-langs" role="group" aria-label="Language">${Object.entries(LANGS).map(([k,v])=>`<button data-lang-pick="${k}" class="${k===cur?"on":""}">${v}</button>`).join("")}</div>`; },
  bindPicker(root,after){ (root||document).querySelectorAll("[data-lang-pick]").forEach(b=>b.onclick=()=>{ FLI18N.set(b.dataset.langPick); if(after) after(); else location.reload(); }); }
};

/* ---------- Auto-translate page content ----------
   Games and pages write English text; when another language is chosen this swaps visible text
   for the translation from the content dictionaries in i18n/*.js. Keys are whole text pieces;
   {0}, {1} stand for numbers, names or amounts that change. Loaded only when needed. */
const PAGE_DICTS={"data-airtime-budget.html":["budget"],"scam-spotter.html":["scam"],"money-year.html":["budget","year1","year2","year3"]};
const C={}; const PATS=[];
function addDict(obj){ for(const k in obj){ C[norm(k)]=obj[k];
  if(/\{\d#?\}/.test(k)&&/[A-Za-z]{2,}/.test(k.replace(/\{\d#?\}/g,""))){
    const parts=norm(k).split(/(\{\d#?\})/); const idx=[];
    const re=parts.map(p=>{ const m=p.match(/^\{(\d)(#?)\}$/); if(m){ idx.push(+m[1]); return m[2]?"(\\d[\\d.,]*)":"(.+?)"; } return p.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"); }).join("");
    PATS.push({re:new RegExp("^"+re+"$"),idx,k:norm(k),w:k.replace(/\{\d#?\}/g,"").length}); } }
  PATS.sort((a,b)=>b.w-a.w); }   // most specific pattern first
function norm(t){ return String(t).replace(/\s+/g," ").trim(); }
window.FLI18N.add=function(obj){ addDict(obj); if(lang()!=="en") scan(document.body); };
function tr(text,depth){
  const l=lang(); if(l==="en") return null; depth=depth||0; const i=IDX[l], n=norm(text); if(!n||!/[A-Za-z]/.test(n)) return null;
  const hit=C[n]||D[n]; if(hit&&hit[i]) return hit[i];
  // "1. Question", "❌ Answer", "✅ ..." — translate the text after a number or symbol prefix
  const pm=n.match(/^((?:\d+[.)]\s*|[^\w\s"'(«“‘<{\[][\uFE0F\u200D]?\s*)+)(.+)$/u);
  if(pm&&depth<2){ const rest=tr(pm[2],depth+1); if(rest!=null) return pm[1]+rest; }
  for(const p of PATS){ const m=n.match(p.re); if(m){ const t=C[p.k]; if(!t||!t[i]) continue; const vals={}; p.idx.forEach((ix,j)=>{ const v=m[j+1]; const vt=depth<2?tr(v,depth+1):null; vals[ix]=vt!=null?vt:v; });
      return t[i].replace(/\{(\d)#?\}/g,(x,d)=>vals[d]!==undefined?vals[d]:x); } }
  return null;
}
window.FLI18N.tr=tr;
const SKIP={SCRIPT:1,STYLE:1,TEXTAREA:1,CODE:1,NOSCRIPT:1};
const done=new WeakMap();
let busy=false;
function doText(node){
  const v=node.nodeValue; if(!v||!/[A-Za-z]{2}/.test(v)) return;
  if(done.get(node)===v) return;
  const t=tr(v); if(t!=null){ const lead=v.match(/^\s*/)[0], trail=v.match(/\s*$/)[0]; const nv=lead+t+trail; node.nodeValue=nv; done.set(node,nv); } else done.set(node,v);
}
function doEl(el){
  ["placeholder","title","aria-label","alt"].forEach(a=>{ const v=el.getAttribute&&el.getAttribute(a); if(v&&/[A-Za-z]{2}/.test(v)){ const t=tr(v); if(t!=null) el.setAttribute(a,t); } });
  if(el.tagName==="INPUT"&&(el.type==="button"||el.type==="submit")&&el.value){ const t=tr(el.value); if(t!=null) el.value=t; }
}
function scan(root){
  if(!root||lang()==="en") return; busy=true;
  try{
    if(root.nodeType===3){ if(!root.parentNode||!SKIP[root.parentNode.nodeName]) doText(root); return; }
    if(root.nodeType!==1||SKIP[root.nodeName]||root.closest&&root.closest("[data-no-i18n]")) return;
    doEl(root);
    const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT,{acceptNode:n=>n.nodeType===1?(SKIP[n.nodeName]||n.hasAttribute("data-no-i18n")?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT):NodeFilter.FILTER_ACCEPT});
    let n; while((n=w.nextNode())){ if(n.nodeType===3) doText(n); else doEl(n); }
    if(document.title&&!done.get(document)){ const t=tr(document.title); if(t) document.title=t; done.set(document,1); }
  } finally { busy=false; }
}
let readyRes; window.FLI18N.ready=new Promise(r=>readyRes=r);
function startAuto(){
  if(lang()==="en"){ readyRes(); return; }
  const page=(location.pathname.split("/").pop()||"index.html");
  const files=["core"].concat(PAGE_DICTS[page]||[]);
  let left=files.length;
  const go=()=>{ scan(document.body); new MutationObserver(ms=>{ if(busy) return; for(const m of ms){ if(m.type==="characterData") doText(m.target); else m.addedNodes.forEach(scan); } }).observe(document.body,{childList:true,subtree:true,characterData:true}); };
  files.forEach(f=>{ const s=document.createElement("script"); s.src="i18n/"+f+".js"; s.onload=s.onerror=()=>{ if(--left===0){ readyRes(); if(document.body) go(); else document.addEventListener("DOMContentLoaded",go); } }; document.head.appendChild(s); });
}
window.FLI18N_C_ADD=addDict;
startAuto();
document.documentElement.lang=lang();
(window.ChokoCSS?ChokoCSS.add:(i,c)=>{const s=document.createElement("style");s.textContent=c;document.head.appendChild(s);})("fl-langs-css",`.fl-langs{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}.fl-langs button{font:inherit;font-weight:800;font-size:.85rem;border:2px solid #F0E6D2;background:#fff;color:#14213D;border-radius:99px;padding:6px 12px;cursor:pointer}.fl-langs button.on{background:#14213D;color:#fff;border-color:#14213D}`);
})();
