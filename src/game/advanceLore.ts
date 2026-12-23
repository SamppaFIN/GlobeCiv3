/**
 * advanceLore.ts — what each advance is and a saying from its time (STORY-109; Sami 2026-11-22:
 * each science gets an explanation of what it does and a historical saying).
 *
 * The explanations are own text. The sayings are real, from works long in the public domain,
 * translated into Finnish by us (own translation from the original, checked against the
 * English translation named). None is taken from the model games (rule 4). Sources:
 *  - Herodotus, Histories 5.58 (Godley 1920, Loeb): the Phoenicians with Cadmus brought letters
 *  - Plato, Phaedrus 275a (Jowett 1892): Thamus to Theuth on writing and memory
 *  - Hesiod, Works and Days 150–151 (Evelyn-White 1914): the race of bronze, no black iron
 *  - Pliny the Elder, Natural History 34.138 (Bostock & Riley 1857, ch. 39): iron the most
 *    useful and the most fatal instrument (optimo pessimoque vitae instrumento)
 *  - Thucydides 2.43 (Crawley 1874): Pericles' funeral oration, the whole earth the tomb
 *  - Hesiod, Works and Days 25 (Evelyn-White 1914): potter against potter, craftsman against craftsman
 *  - Suetonius, Life of Augustus 28.3 (Rolfe 1914): left marble the city he found brick
 *  - Aristotle, Nicomachean Ethics 5.5, 1133b (Ross 1908): money as a measure makes goods commensurate
 *  - The Code of Hammurabi, prologue (King 1910): that the strong should not harm the weak
 *  - Homer, Iliad 2.204 (Murray 1924): the rule of many is not good; let there be one ruler
 *  - Vitruvius, On Architecture 1.3.2 (Morgan 1914): durability, convenience and beauty
 *  - Ptolemy, Geography 1.1 (Stevenson 1932): a representation of the whole known world
 *  - Xenophon, On the Art of Horsemanship 11.6 (Marchant 1925, Perseus): what a horse does
 *    under constraint it does without understanding, like a dancer whipped and goaded
 *  - Boethius, The Consolation of Philosophy 2.2 (Cooper 1902): Fortune turns her wheel
 *  - Proclus, Commentary on Euclid's Elements I, 68 (Friedlein 1873; Morrow 1970): Euclid's
 *    answer to Ptolemy, no royal road to geometry
 * STORY-121 (each checked in its source 2026-11-26):
 *  - Heraclitus, fragment B123 Diels–Kranz (Burnet 1920, fr. 10): nature loves to hide
 *  - Francis Bacon, Essays (1625), L. Of Studies: reading maketh a full man; conference a ready
 *    man; and writing an exact man
 *  - Adam Smith, The Wealth of Nations (1776), book I, chapter 2 (Cannan 1904): not from the
 *    benevolence of the butcher, the brewer, or the baker
 *  - Plato, Apology 38a (Jowett 1892): the unexamined life is not worth living
 *  - Galileo, Il Saggiatore (1623) 6 (chapter 6 in Flora's Opere 1953; Edizione Nazionale VI,
 *    p. 232), from the Italian: philosophy is written in this grand book always open to our eyes
 *    (I mean the universe) … it is written in the language of mathematics. Two sentences, the
 *    words between them left out and marked (review by Utu)
 *  - Caesar, The Gallic War 4.17 (McDevitte & Bohn 1869): to cross by boats he deemed neither
 *    safe enough nor worthy of his own dignity or that of the Roman people, before the bridge
 *    over the Rhine
 *  - Cicero, De re publica 1.39 (1.25.39), from the Latin (STORY-125): the commonwealth is the
 *    people's affair; a people is not any gathering of humans assembled in any way, but a
 *    gathering of many joined by agreement on right and by sharing in advantage (Scipio speaks)
 * STORY-124 (each checked in its source 2026-12-21):
 *  - Archimedes in Pappus, Collection VIII (Hultsch 1878, p. 1060), from the Greek: give me where
 *    I may stand, and I move the earth
 *  - Fulbert of Chartres, letter to William of Aquitaine, 1020 (Cheyney, University of
 *    Pennsylvania Translations): he who swears fealty should always have six things in memory,
 *    harmless, safe, honorable, useful, easy, practicable
 *  - Augustine, Confessions 1.1 (Pusey 1838): our heart is restless, until it repose in Thee
 *  - Chaucer, The Canterbury Tales, General Prologue 308 (Skeat 1900), of the Clerk of Oxford:
 *    and gladly wolde he lerne, and gladly teche
 *  - Benjamin Franklin, Advice to a Young Tradesman (1748): money can beget money, and its
 *    offspring can beget more
 *  - Hippocrates, Aphorisms 1.1 (Adams 1849): life is short, and art long; the crisis fleeting;
 *    experience perilous, and decision difficult
 *  - Malory, Le Morte d'Arthur III.15 (Caxton 1485): never to do outrageousity nor murder, always
 *    to flee treason, and to give mercy unto him that asketh mercy
 *  - Francis Bacon, Novum Organum I.129 (Wood 1831), of printing, gunpowder and the compass:
 *    these three have changed the appearance and state of the whole world
 *  - Cervantes, Don Quixote I.38 (Ormsby 1885): happy the blest ages that knew not the dread fury
 *    of those devilish engines of artillery
 * STORY-122 (each checked in its source, or in a text of the edition named, 2026-12-22):
 *  - Thucydides 2.37 (Crawley 1874): favours the many instead of the few; called a democracy
 *  - Seneca, Medea 375-379, from the Latin (Miller 1917): the ages when Ocean loosens the bonds
 *    of things. The line on Tethys and the new worlds is left out
 *  - Newton, Principia, Law III (Motte 1729): to every action an equal reaction; and the General
 *    Scholium of 1713, from the Latin: hypotheses non fingo
 *  - William Gilbert, De Magnete (1600), author's preface (Thompson 1900): trustworthy experiments
 *    and demonstrated arguments over the probable guesses of the professors of philosophy
 *  - Lavoisier, Traité élémentaire de chimie (1789; Kerr 1790): nothing is created
 *  - Agricola, De re metallica (1556), book I (Hoover 1912): if we remove metals from the service of man
 *  - Sadi Carnot, Réflexions sur la puissance motrice du feu (1824; Thurston 1897): England's steam-engines
 *  - Thoreau, Walden (1854), chapter 2: it rides upon us
 *  - Carlyle, Signs of the Times (1829): the Age of Machinery
 *  - Faraday, laboratory journal 10,040, 19 March 1849 (Bence Jones 1870, II, p. 248)
 *  - Coke, The Case of Sutton's Hospital (1612), 10 Co. Rep. 32b, of corporations: no souls
 *  - Shakespeare, Hamlet 3.4 (Second Quarto): the enginer hoist with his own petard
 *  - The National Convention's decree of the levée en masse, 23 August 1793
 *  - Marco Polo I.3 (Yule 1903): the oil on the confines of Georgia, good to burn
 *  - Marx and Engels, Manifesto of the Communist Party (1848), end of chapter II
 *  - Pliny the Elder, Natural History 34.145 (Bostock & Riley 1857, ch. 41): the iron of the Seres
 * STORY-123 (each checked in a source 2026-12-23; the newest are short quotations from this
 * century's and the last one's letters, speeches and papers):
 *  - Heraclitus, fragment B30 (Burnet 1920, fr. 20): it was, is and shall be everliving Fire
 *  - Henry Ford, My Life and Work (1922), chapter IV: I will build a motor car for the great multitude
 *  - Wilbur Wright to Octave Chanute, 13 May 1900 (Library of Congress), the first sentence
 *  - Saint-Exupéry, Terre des hommes (1939), chapter III, L'Avion, from the French
 *  - Samuel Morse, the first telegraph message, 24 May 1844 (Library of Congress), Numbers 23:23
 *  - Democritus, fragment B9 in Sextus Empiricus, Against the Mathematicians 7.135 (Taylor)
 *  - Adam Smith, The Wealth of Nations (1776), book I, chapter 1, the first sentence, shortened
 *  - Lincoln, annual message to Congress, 3 December 1861: labor is prior to capital
 *  - Ada Lovelace, Notes on Menabrea's Sketch of the Analytical Engine, Note G (1843)
 *  - Robert Goddard, the graduation oration of 1904 (Clark University; NASA)
 *  - Einstein to Roosevelt, 2 August 1939 (written with Leo Szilard)
 *  - Eisenhower, Atoms for Peace, 8 December 1953 (Eisenhower Library)
 *  - Tsiolkovsky, 1911–1912, from the Russian: a planet is the cradle of reason (often told of the Earth)
 *  - The Bakelite Corporation's slogan: the material of a thousand uses
 *  - Aristotle, Politics 1253b (Jowett 1885), shortened: he says it of servants and slaves
 *  - Kamerlingh Onnes, inaugural lecture, Leiden, 11 November 1882: door meten tot weten
 *  - Ecclesiastes 1:7
 *  - Watson and Crick, Nature 171, 737 (25 April 1953)
 *  - Eddington, The Internal Constitution of the Stars, Cardiff, 24 August 1920 (Nature 106)
 */
import type { Advance } from './science';

export interface Lore {
  /** What the advance is, in the world: own text. */
  what: string;
  /** A saying of its time: the words in Finnish, who said them, and where. */
  quote: { text: string; who: string; where: string };
}

export const ADVANCE_LORE: Record<Advance, Lore> = {
  alphabet: {
    what: 'Oma merkki kullekin äänteelle. Parikymmentä merkkiä riittää minkä tahansa sanan kirjoittamiseen, joten kirjoittamaan voi oppia muukin kuin kirjuri.',
    quote: { text: 'Kadmoksen mukana tulleet foinikialaiset toivat Hellakseen monia taitoja ja niiden joukossa kirjaimet, joita kreikkalaiset eivät ennen tunteneet.', who: 'Herodotos', where: 'Historiateos 5.58' },
  },
  writing: {
    what: 'Puhe säilyy savitaulussa ja kääröissä. Tieto kulkee kaupungista toiseen ja sukupolvelta seuraavalle, ja kirjastot keräävät sen yhteen.',
    quote: { text: 'Tämä keksintö tuo oppijoiden sieluihin unohdusta, sillä he lakkaavat käyttämästä muistiaan.', who: 'Platon', where: 'Faidros 275a' },
  },
  bronze: {
    what: 'Kupari ja tina sulatetaan yhteen pronssiksi, joka on kovempaa kuin kumpikaan. Siitä valetaan työkaluja, kilpiä ja suuria patsaita.',
    quote: { text: 'Heidän aseensa olivat pronssia ja talonsa pronssia, ja pronssilla he tekivät työnsä; mustaa rautaa ei vielä ollut.', who: 'Hesiodos', where: 'Työt ja päivät 150–151' },
  },
  iron: {
    what: 'Rautamalmi pelkistetään ahjossa ja taotaan. Rautaa löytyy lähes kaikkialta, joten sitä riittää kansan työkaluihin ja kokonaisten joukkojen aseisiin.',
    quote: { text: 'Rauta on ihmisen kädessä samalla kertaa hyödyllisin ja tuhoisin työkalu.', who: 'Plinius vanhempi', where: 'Luonnonhistoria 34.138' },
  },
  ceremonial: {
    what: 'Vainajat haudataan menoin ja muistetaan yhdessä. Yhteiset riitit sitovat kansan toisiinsa, ja niiden paikoille nousevat temppelit.',
    quote: { text: 'Kuuluisien miesten hautana on koko maa.', who: 'Thukydides', where: 'Peloponnesolaissota 2.43, Perikleen hautajaispuhe' },
  },
  pottery: {
    what: 'Savi muovataan ja poltetaan ruukuiksi, joissa vilja, öljy ja viini säilyvät pitkän talven yli. Varasto tasaa katovuodet.',
    quote: { text: 'Savenvalaja kantaa kaunaa savenvalajalle ja kirvesmies kirvesmiehelle.', who: 'Hesiodos', where: 'Työt ja päivät 25' },
  },
  masonry: {
    what: 'Kivet ja poltetut tiilet ladotaan vuoroittain laastiin. Muuri kestää vihollisen ja vuosisadat, ja kaupunki saa pysyvät rajansa.',
    quote: { text: 'Sain kaupungin tiilisenä, ja jätän sen marmorisena.', who: 'Augustus', where: 'Suetonius, Augustuksen elämä 28.3' },
  },
  currency: {
    what: 'Leimattu metalli kelpaa jokaisessa kaupassa. Sillä mitataan tavaroiden arvo, eikä vaihtoon tarvita toista, joka haluaa juuri sinun tavarasi.',
    quote: { text: 'Raha mittana tekee tavarat yhteismitallisiksi ja saattaa ne tasapainoon.', who: 'Aristoteles', where: 'Nikomakhoksen etiikka 1133b' },
  },
  law: {
    what: 'Lait kirjoitetaan kaikkien nähtäville, ja tuomio seuraa samaa sääntöä jokaiselle. Riidat ratkeavat ilman kostoa.',
    quote: { text: 'Jotta oikeus vallitsisi maassa ja pahantekijät tuhoutuisivat, eikä väkevä sortaisi heikkoa.', who: 'Hammurabin lakikokoelma', where: 'johdanto' },
  },
  monarchy: {
    what: 'Yksi hallitsija, hovi ja perimysjärjestys. Valta pysyy koossa, ja käskyt kulkevat koko valtakuntaan.',
    quote: { text: 'Monien valta ei ole hyvä. Olkoon yksi hallitsija, yksi kuningas.', who: 'Homeros', where: 'Ilias 2.204' },
  },
  construction: {
    what: 'Kaari, laasti ja tarkka mittaus tekevät suurista rakennuksista mahdollisia. Vesijohdot tuovat veden kaupunkiin, ja areenat kokoavat kansan.',
    quote: { text: 'Kaikki on rakennettava niin, että siinä on lujuutta, käyttökelpoisuutta ja kauneutta.', who: 'Vitruvius', where: 'Arkkitehtuurista 1.3.2' },
  },
  mapmaking: {
    what: 'Rannat, joet ja kaupungit piirretään mittakaavaan ja ilmansuuntiin. Matkan voi suunnitella ennen kuin lähtee, ja meri muuttuu tieksi.',
    quote: { text: 'Maantiede on piirroksin tehty kuva koko tunnetusta maailmasta ja kaikesta, mitä siihen kuuluu.', who: 'Klaudios Ptolemaios', where: 'Maantiede 1.1' },
  },
  horseback: {
    what: 'Hevonen kesytetään kantamaan ratsastajaa. Viestit, kauppa ja sotajoukot kulkevat moninkertaisella vauhdilla.',
    quote: { text: 'Mitä hevonen tekee pakotettuna, sen se tekee ymmärtämättä, eikä siinä ole kauneutta, yhtä vähän kuin tanssijassa, jota ruoskitaan ja piikitään.', who: 'Ksenofon', where: 'Ratsastustaidosta 11.6' },
  },
  wheel: {
    what: 'Pyörä ja akseli kantavat kuorman, jota yksikään selkä ei jaksa. Kärryt, vaunut ja savenvalajan pyörä syntyvät samasta ajatuksesta.',
    quote: { text: 'Minä pyöritän pyörääni ja iloitsen, kun alin nousee ylimmäksi ja ylin vajoaa alimmaksi.', who: 'Boethius', where: 'Filosofian lohdutus 2.2, Onnettaren sanat' },
  },
  mathematics: {
    what: 'Luku, mitta ja todistus. Pellot mitataan, rakennusten lujuus lasketaan ja tähtien kulku ennustetaan ennen kuin mitään nähdään.',
    quote: { text: 'Geometriaan ei ole kuninkaantietä.', who: 'Eukleides', where: 'kuningas Ptolemaiokselle Prokloksen mukaan' },
  },
  mysticism: {
    what: 'Tähtien liike, unet ja enteet luetaan jumalten viesteiksi. Papit ja ennustajat kokoavat kansan temppeleihin, ja pyhät paikat rauhoittavat levottomia mieliä.',
    quote: { text: 'Luonto rakastaa kätkeytyä.', who: 'Herakleitos', where: 'Fragmentti B123 (Diels–Kranz)' },
  },
  literacy: {
    what: 'Lukemaan oppii muukin kuin kirjuri. Lait, kauppakirjat ja tarinat luetaan ääneen toreilla, ja suuri kirjasto kokoaa yhteen kaiken, mitä muut kansat tietävät.',
    quote: { text: 'Lukeminen tekee ihmisestä täyden, keskustelu valmiin ja kirjoittaminen täsmällisen.', who: 'Francis Bacon', where: 'Esseet (1625), Opiskelusta' },
  },
  trade: {
    what: 'Karavaanit kuljettavat tavaraa kaupungista toiseen. Kukin kaupunki tekee sitä, minkä osaa parhaiten, ja saa muut tavarat vaihdossa, ja yhteisvoimin nousevat suuret ihmeet.',
    quote: { text: 'Emme odota päivällistämme teurastajan, panimomestarin tai leipurin hyväntahtoisuudesta, vaan siitä, että he katsovat omaa etuaan.', who: 'Adam Smith', where: 'Kansojen varallisuus (1776), kirja I, luku 2' },
  },
  philosophy: {
    what: 'Ajattelijat kysyvät, mitä ovat hyvä, totuus ja oikeus, ja kiistelevät vastauksista julkisesti. Ensimmäinen filosofien koulu saa kokonaisen sukupolven ajattelemaan.',
    quote: { text: 'Tutkimaton elämä ei ole ihmiselle elämisen arvoista.', who: 'Sokrates', where: 'Platon, Sokrateen puolustuspuhe 38a' },
  },
  astronomy: {
    what: 'Tähtien ja planeettojen radat mitataan ja kirjataan vuodesta toiseen. Kalenteri pitää kylvöt oikeassa ajassa, ja tähtitorni tekee kaupungistaan oppineiden keskuksen.',
    quote: { text: 'Filosofia on kirjoitettu tähän suureen kirjaan, joka on alati auki silmiemme edessä (tarkoitan maailmankaikkeutta) … Se on kirjoitettu matematiikan kielellä.', who: 'Galileo Galilei', where: 'Il Saggiatore (1623), 6' },
  },
  bridges: {
    what: 'Kivestä ja puusta rakennetaan siltoja jokien ja rotkojen yli. Tie ei enää kierrä estettä, ja rakentajat oppivat tekemään tiet puolessa ajassa.',
    quote: { text: 'Laivoilla ylittämistä Caesar ei pitänyt kyllin turvallisena eikä omalle eikä Rooman kansan arvolle sopivana.', who: 'Julius Caesar', where: 'Gallian sota 4.17, ennen siltaa Reinin yli' },
  },
  republic: {
    what: 'Kansa valitsee keskuudestaan johtajat, joiden on pysyttävä suosiossa. Vapaat kansalaiset käyvät kauppaa kaikkialla, mutta sota kaukana kotoa ei ole heidän mieleensä.',
    quote: { text: 'Valtio on siis kansan asia. Kansa ei kuitenkaan ole mikä tahansa ihmisjoukko, joka on koottu miten tahansa, vaan suuri joukko, jonka yhdistää yhteinen käsitys oikeudesta ja yhteinen etu.', who: 'Cicero', where: 'Valtiosta (De re publica) 1.39' },
  },
  engineering: {
    what: 'Vipu, väkipyörä ja ratas moninkertaistavat voiman. Nostokurjet ja vesirattaat tekevät työn, johon ennen tarvittiin satoja ihmisiä.',
    quote: { text: 'Anna minulle paikka, jossa seistä, niin minä liikutan maata.', who: 'Arkhimedes', where: 'Pappos, Kokoelma VIII' },
  },
  feudalism: {
    what: 'Herra antaa maata, ja vasalli vannoo uskollisuutta ja lähtee sotaan. Valta jakautuu linnoille, ja valat pitävät sen koossa.',
    quote: { text: 'Joka vannoo herralleen uskollisuutta, muistakoon aina nämä kuusi asiaa: vahingoton, turvallinen, kunniallinen, hyödyllinen, helppo ja mahdollinen.', who: 'Fulbert Chartreslainen', where: 'kirje Akvitanian herttualle 1020' },
  },
  religion: {
    what: 'Yhteinen usko, pyhät kirjoitukset ja papisto yhdistävät ihmisiä yli kaupunkien ja kielten. Katedraaleja rakennetaan sukupolvien ajan.',
    quote: { text: 'Sydämemme on levoton, kunnes se löytää levon sinussa.', who: 'Augustinus', where: 'Tunnustukset 1.1' },
  },
  academia: {
    what: 'Opettajat ja opiskelijat järjestäytyvät omaksi yhteisökseen, jolla on luennot, väittelyt ja oppiarvot. Tieto tarkistetaan yhdessä.',
    quote: { text: 'Mielellään hän oppi, ja mielellään hän opetti.', who: 'Geoffrey Chaucer', where: 'Canterburyn tarinat, yleinen johdanto 308' },
  },
  banking: {
    what: 'Talletukset, lainat ja vekselit. Raha liikkuu paperilla kaupungista toiseen, ja yhden säästö rahoittaa toisen hankkeen.',
    quote: { text: 'Raha voi siittää rahaa, ja sen jälkeläiset voivat siittää lisää.', who: 'Benjamin Franklin', where: 'Neuvoja nuorelle kauppiaalle, 1748' },
  },
  medicine: {
    what: 'Taudin kulku kirjataan ja hoitoa verrataan aiempiin tapauksiin. Parantaja oppii koulussa ja sairaan vuoteen vierellä.',
    quote: { text: 'Elämä on lyhyt ja taito pitkä, hetki on ohikiitävä, kokemus vaarallinen ja ratkaisu vaikea.', who: 'Hippokrates', where: 'Aforismit 1.1' },
  },
  chivalry: {
    what: 'Raskaasti panssaroitu ratsumies taistelee kunniasäännön mukaan. Ritariksi kasvetaan hovipojasta asti ja vannotaan vala.',
    quote: { text: 'Älköön tehkö väkivaltaa eikä murhaa, karttakoon aina petosta ja antakoon armon sille, joka armoa pyytää.', who: 'Thomas Malory', where: 'Arthurin kuolema III.15, ritarien vala' },
  },
  invention: {
    what: 'Keksimisestä tulee oma työnsä: luonnoksia, pienoismalleja ja kokeita. Yksi oivallus avaa tien seuraavalle.',
    quote: { text: 'Nämä kolme ovat muuttaneet koko maailman ulkonäön ja tilan.', who: 'Francis Bacon', where: 'Novum Organum I.129, kirjapainosta, ruudista ja kompassista' },
  },
  gunpowder: {
    what: 'Salpietari, rikki ja hiili palavat yhdessä niin nopeasti, että luoti lentää. Muurit ja panssarit menettävät varmuutensa, ja sodankäynti muuttuu.',
    quote: { text: 'Onnelliset olivat ne siunatut ajat, jotka eivät tunteneet noiden pirullisten tykistön koneiden kauheaa raivoa.', who: 'Miguel de Cervantes', where: 'Don Quijote I.38' },
  },
  democracy: {
    what: 'Kansalaiset päättävät yhteisistä asioista itse äänestämällä. Jokaisen ääni painaa saman verran, ja päätökset on perusteltava muille.',
    quote: { text: 'Hallintomme suosii monia harvojen sijaan, ja siksi sitä sanotaan demokratiaksi.', who: 'Thukydides', where: 'Peloponnesolaissota 2.37, Perikleen puhe' },
  },
  navigation: {
    what: 'Tähtien, kompassin ja karttojen avulla laiva löytää perille avomeren yli. Ranta saa jäädä näkyvistä, ja takaisinkin osataan.',
    quote: { text: 'Kaukaisina vuosina koittaa aika, jolloin Valtameri päästää maailman kahleet irti ja maa avautuu suunnattomana, eikä Thule enää ole maista äärimmäinen.', who: 'Seneca', where: 'Medeia 375–379' },
  },
  physics: {
    what: 'Kappaleiden liike noudattaa sääntöjä, jotka voi mitata ja kirjoittaa kaavaksi. Samat säännöt pätevät kiveen, laivaan ja kuuhun.',
    quote: { text: 'Jokaista vaikutusta vastaan asettuu aina yhtä suuri vastavaikutus.', who: 'Isaac Newton', where: 'Principia, kolmas liikelaki' },
  },
  magnetism: {
    what: 'Maa itse on suuri magneetti, ja siksi neula kääntyy pohjoiseen. Magneetteja tutkitaan kokeilla eikä arvailemalla.',
    quote: { text: 'Luotettavat kokeet ja osoitetut perustelut antavat selvemmän todistuksen kuin filosofian opettajien todennäköiset arvaukset ja mielipiteet.', who: 'William Gilbert', where: 'De Magnete, esipuhe' },
  },
  gravity: {
    what: 'Sama voima vetää omenan maahan ja pitää kuun radallaan. Taivaan ja maan liikkeet lasketaan yhdellä lailla.',
    quote: { text: 'En ole vielä pystynyt päättelemään ilmiöistä syytä näihin painovoiman ominaisuuksiin, enkä keksi oletuksia.', who: 'Isaac Newton', where: 'Principia, Scholium generale' },
  },
  chemistry: {
    what: 'Aineita punnitaan ennen koetta ja sen jälkeen. Alkuaineet yhtyvät ja eroavat, mutta mitään ei katoa.',
    quote: { text: 'Missään taidon ja luonnon toimissa ei synny mitään uutta: ainetta on yhtä paljon ennen koetta ja sen jälkeen.', who: 'Antoine Lavoisier', where: 'Traité élémentaire de chimie, 1789' },
  },
  metallurgy: {
    what: 'Malmin louhinta, sulatus ja valaminen kootaan opiksi. Suuret valut onnistuvat, ja tykinputki kestää laukauksen.',
    quote: { text: 'Jos metallit viedään ihmisen käytöstä, viedään samalla kaikki keinot suojella ja ylläpitää terveyttä.', who: 'Georgius Agricola', where: 'De re metallica, kirja I' },
  },
  steam: {
    what: 'Kiehuva vesi työntää mäntää, ja kone tekee työn, johon ennen tarvittiin virta, tuuli tai hevonen.',
    quote: { text: 'Jos Englannilta vietäisiin nyt sen höyrykoneet, siltä vietäisiin samalla sen hiili ja rauta.', who: 'Sadi Carnot', where: 'Mietteitä tulen liikevoimasta, 1824' },
  },
  railroad: {
    what: 'Höyryveturi vetää vaunuja rautakiskoilla. Raskas kuorma kulkee päivässä matkan, johon hevosilta meni viikkoja.',
    quote: { text: 'Me emme aja rautatiellä; se ajaa meidän ylitsemme.', who: 'Henry David Thoreau', where: 'Walden, luku 2' },
  },
  industry: {
    what: 'Koneet kootaan saman katon alle, ja työ jaetaan vaiheisiin. Tavaraa syntyy enemmän kuin käsin koskaan.',
    quote: { text: 'Tämä on koneiden aika, sanan jokaisessa ulkoisessa ja sisäisessä merkityksessä.', who: 'Thomas Carlyle', where: 'Signs of the Times, 1829' },
  },
  electricity: {
    what: 'Virta kulkee johdossa ja tekee työtä kaukana lähteestään. Magneetti ja sähkö ovat saman voiman kaksi puolta.',
    quote: { text: 'Mikään ei ole liian ihmeellistä ollakseen totta, jos se on luonnonlakien mukaista.', who: 'Michael Faraday', where: 'Laboratoriopäiväkirja 19.3.1849' },
  },
  corporation: {
    what: 'Moni sijoittaja omistaa yrityksen yhdessä, ja kukin vastaa vain osuudestaan. Suuriin hankkeisiin löytyy rahaa.',
    quote: { text: 'Ne eivät voi tehdä maanpetosta, eikä niitä voi julistaa lainsuojattomiksi tai kirkonkiroukseen, sillä niillä ei ole sielua.', who: 'Edward Coke', where: 'Suttonin sairaalan tapaus, 1612' },
  },
  explosives: {
    what: 'Uudet aineet räjähtävät ruutia voimakkaammin. Niillä avataan kaivoksia ja tunneleita, ja niistä tehdään myös aseita.',
    quote: { text: 'Onhan huvia nähdä, kun pommintekijä lentää ilmaan omasta pommistaan.', who: 'William Shakespeare', where: 'Hamlet, III näytös, 4. kohtaus' },
  },
  conscription: {
    what: 'Armeijaan kutsutaan koko kansan nuoret, ei vain palkkasotilaita. Rivit täyttyvät, ja jokainen perhe tuntee sodan.',
    quote: { text: 'Nuoret miehet lähtevät taisteluun; naineet miehet takovat aseita ja kuljettavat muonaa.', who: 'Ranskan kansalliskonventti', where: 'Asetus joukkonostosta 23.8.1793' },
  },
  refining: {
    what: 'Raakaöljy tislataan osiin: lamppuun, koneeseen ja voiteluun kullekin omansa. Maasta tihkuva musta neste saa käyttöä.',
    quote: { text: 'Tämä öljy ei kelpaa ruokaan, mutta se palaa hyvin.', who: 'Marco Polo', where: 'Matkat, kirja I, luku 3' },
  },
  communism: {
    what: 'Aate, jonka mukaan tuotantovälineet kuuluvat yhteisölle eivätkä yksityisille. Sen nimissä perustetut valtiot keskittivät vallan yhdelle puolueelle.',
    quote: { text: 'Kunkin vapaa kehitys on kaikkien vapaan kehityksen ehto.', who: 'Karl Marx ja Friedrich Engels', where: 'Kommunistisen puolueen manifesti, luku II, 1848' },
  },
  steel: {
    what: 'Raudan hiili säädetään tarkasti, ja tuloksena on terästä: kovaa, sitkeää ja halpaa. Siitä tehdään kiskot, sillat ja laivat.',
    quote: { text: 'Kaikista raudan lajeista palmun saa seerien rauta, jota he lähettävät meille kankaidensa ja nahkojensa mukana.', who: 'Plinius vanhempi', where: 'Naturalis historia 34.145' },
  },
  combustion: {
    what: 'Polttoaine palaa suoraan moottorin sylinterissä ja työntää mäntää. Kone on kevyt ja lähtee heti käyntiin, joten se mahtuu laivaan, vaunuun ja pellolle.',
    quote: { text: 'Tämä maailma oli, on ja tulee olemaan ikuisesti elävä tuli, joka syttyy määrin ja sammuu määrin.', who: 'Herakleitos', where: 'Fragmentti B30 (Diels–Kranz)' },
  },
  automobile: {
    what: 'Moottori, vaihteet ja kumipyörät yhdistetään vaunuksi, jota kuka tahansa voi ajaa. Etäisyydet kutistuvat, ja tiet täyttyvät.',
    quote: { text: 'Rakennan auton suurta yleisöä varten.', who: 'Henry Ford', where: 'Elämäni ja työni (1922), luku IV' },
  },
  flight: {
    what: 'Siipi kantaa, kun ilma virtaa sen yli riittävän nopeasti. Kevyt moottori antaa vauhdin, ja lentäjä oppii pitämään koneen tasapainossa.',
    quote: { text: 'Jo muutaman vuoden minua on vaivannut usko, että lentäminen on ihmiselle mahdollista.', who: 'Wilbur Wright', where: 'kirje Octave Chanutelle 13.5.1900' },
  },
  advflight: {
    what: 'Runko tehdään metallista ja muotoillaan sileäksi. Koneet lentävät korkealla, kauas ja raskaassa lastissa, myös yöllä.',
    quote: { text: 'Täydellisyys näyttää syntyvän ei silloin, kun mitään ei ole enää lisättävää, vaan silloin, kun mitään ei ole enää poistettavaa.', who: 'Antoine de Saint-Exupéry', where: 'Terre des hommes (1939), luku III, lentokoneesta' },
  },
  electronics: {
    what: 'Heikko virta ohjaa vahvempaa, ja viesti kulkee johtoa pitkin tai ilman sitä. Radio, puhelin ja voimaverkko yhdistävät kaukaiset kaupungit.',
    quote: { text: 'Mitä Jumala onkaan tehnyt!', who: 'Samuel Morse', where: 'ensimmäinen lennätinviesti 24.5.1844 (4. Moos. 23:23)' },
  },
  atomic: {
    what: 'Aine koostuu atomeista, ja atomissa on raskas ydin ja kevyitä elektroneja. Kemia, valo ja säteily saavat yhteisen selityksen.',
    quote: { text: 'Sovinnaisesti on makeaa, sovinnaisesti karvasta, sovinnaisesti kuumaa, kylmää ja väriä; todellisuudessa on atomeja ja tyhjää.', who: 'Demokritos', where: 'Fragmentti B9 (Diels–Kranz)' },
  },
  massproduction: {
    what: 'Työ jaetaan pieniin vaiheisiin ja tuote kulkee liukuhihnaa pitkin tekijältä toiselle. Samanlaisia osia syntyy tuhansittain, ja hinta laskee.',
    quote: { text: 'Suurin parannus työn tuottavuudessa näyttää syntyneen työnjaon vaikutuksesta.', who: 'Adam Smith', where: 'Kansojen varallisuus (1776), kirja I, luku 1' },
  },
  laborunion: {
    what: 'Työntekijät neuvottelevat yhdessä palkasta, työajasta ja turvallisuudesta. Kun yhden sana ei riitä, monen sana kuullaan.',
    quote: { text: 'Työ on pääomaa edeltävä ja siitä riippumaton.', who: 'Abraham Lincoln', where: 'puhe kongressille 3.12.1861' },
  },
  computers: {
    what: 'Kone seuraa käskyjä yksi kerrallaan, miljoonia sekunnissa. Laskut, joihin ennen meni vuosia, valmistuvat yhdessä yössä.',
    quote: { text: 'Analyyttinen kone ei väitä luovansa mitään uutta. Se voi tehdä kaiken, minkä osaamme käskeä sen tehdä.', who: 'Ada Lovelace', where: 'huomautus G analyyttisesta koneesta, 1843' },
  },
  rocketry: {
    what: 'Raketti kantaa mukanaan sekä polttoaineen että hapen, joten se toimii myös ilman ilmaa. Suuttimesta purkautuva kaasu työntää sitä eteenpäin.',
    quote: { text: 'On vaikea sanoa, mikä on mahdotonta, sillä eilisen unelma on tämän päivän toivo ja huomisen todellisuus.', who: 'Robert Goddard', where: 'koulun päättöpuhe 1904' },
  },
  fission: {
    what: 'Raskas ydin halkeaa, kun neutroni osuu siihen, ja vapauttaa uusia neutroneja. Ketjureaktiosta syntyy valtavasti energiaa, hyvään tai pahaan.',
    quote: { text: 'Alkuaine uraani voidaan lähitulevaisuudessa muuttaa uudeksi ja tärkeäksi energian lähteeksi.', who: 'Albert Einstein', where: 'kirje presidentti Rooseveltille 2.8.1939' },
  },
  nuclearpower: {
    what: 'Ketjureaktio pidetään kurissa säätösauvoilla, ja sen lämpö keittää höyryä turbiinille. Pieni määrä polttoainetta riittää kaupungille vuosiksi.',
    quote: { text: 'Ihmisen ihmeellistä kekseliäisyyttä ei tule omistaa hänen kuolemalleen vaan pyhittää hänen elämälleen.', who: 'Dwight D. Eisenhower', where: 'puhe YK:n yleiskokoukselle 8.12.1953' },
  },
  spaceflight: {
    what: 'Monivaiheinen raketti saavuttaa nopeuden, jolla se putoaa maapallon ohi eikä enää sen pintaan. Ihminen näkee kotinsa ulkopuolelta.',
    quote: { text: 'Planeetta on järjen kehto, mutta kehdossa ei voi elää ikuisesti.', who: 'Konstantin Tsiolkovski', where: 'Maailmanavaruuden tutkimus reaktiolaitteilla, 1911–1912' },
  },
  plastics: {
    what: 'Pienet molekyylit liitetään pitkiksi ketjuiksi. Aine muovataan lämpimänä mihin muotoon tahansa, ja se on kevyttä, kestävää ja halpaa.',
    quote: { text: 'Tuhannen käytön materiaali.', who: 'Bakelite Corporation', where: 'ensimmäisen synteettisen muovin mainoslause' },
  },
  robotics: {
    what: 'Kone aistii, laskee ja liikkuu. Robotti toistaa saman työn tarkasti päivästä toiseen, ja ihminen suunnittelee ja valvoo.',
    quote: { text: 'Jos jokainen työkalu voisi tehdä oman työnsä käskystä tai sen ennalta arvaten, mestarit eivät tarvitsisi apulaisia.', who: 'Aristoteles', where: 'Politiikka 1253b, lyhentäen' },
  },
  superconductors: {
    what: 'Hyvin kylmässä jotkin aineet johtavat sähköä ilman mitään vastusta. Virta kiertää häviöttä ja synnyttää mahtavat magneetit.',
    quote: { text: 'Mittaamalla tietoon.', who: 'Heike Kamerlingh Onnes', where: 'virkaanastujaisluento Leidenissä 11.11.1882' },
  },
  recycling: {
    what: 'Käytetty metalli, lasi ja paperi sulatetaan ja jauhetaan uudeksi raaka-aineeksi. Se, mikä oli jätettä, palaa tehtaaseen.',
    quote: { text: 'Kaikki joet laskevat mereen, eikä meri siitä täyty; sinne, mistä joet tulevat, ne jälleen palaavat.', who: 'Saarnaaja', where: 'luku 1, jae 7' },
  },
  genetics: {
    what: 'Perimän kirjaimet osataan lukea ja kirjoittaa. Sairauden syy löytyy joskus yhdestä kirjaimesta, ja lääke suunnitellaan sen mukaan.',
    quote: { text: 'Meiltä ei ole jäänyt huomaamatta, että olettamamme pariutuminen viittaa heti mahdolliseen perintöaineksen kopiointitapaan.', who: 'James Watson ja Francis Crick', where: 'Nature 25.4.1953' },
  },
  fusion: {
    what: 'Kevyet ytimet sulautuvat yhteen kuten Auringossa. Polttoaine tulee merivedestä, ja energiaa riittää.',
    quote: { text: 'Unelmamme hallita tätä piilevää voimaa ihmiskunnan hyväksi, tai sen itsemurhaksi, näyttää tulevan hieman lähemmäs täyttymystään.', who: 'Arthur Eddington', where: 'puhe Cardiffissa 24.8.1920, tähtien energiasta' },
  },
};
