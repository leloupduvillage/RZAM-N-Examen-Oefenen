import React, { useState, useEffect } from 'react';
import { Zap, CheckCircle, XCircle, RotateCcw, Award, BookOpen, AlertCircle } from 'lucide-react';

const RZAMQuiz = () => {
  const [mode, setMode] = useState('menu');
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(75 * 60);
  const [timerActive, setTimerActive] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Uitgebreide vragenbank gebaseerd op officiële RZAM-N exameneisen (geldig vanaf 1 december 2024)
  const exampleQuestions = [
    // Eindterm 1: Elektriciteitsleer (uitgebreid)
    { id: 1, category: "Stroomgeleiding (1.1)", question: "Wat is de eenheid van elektrische spanning?", options: ["Ampère", "Volt", "Ohm"], correct: 1, explanation: "Volt (V) is de eenheid van elektrische spanning. Ampère (A) is de eenheid van stroomsterkte en Ohm (Ω) is de eenheid van weerstand." },
    { id: 2, category: "Stroomgeleiding (1.1)", question: "Welke wet beschrijft de relatie tussen spanning, stroom en weerstand?", options: ["Wet van Kirchhoff", "Wet van Ohm", "Wet van Faraday"], correct: 1, explanation: "De Wet van Ohm (U = I × R) beschrijft de relatie tussen spanning (U), stroomsterkte (I) en weerstand (R)." },
    { id: 3, category: "Stroomgeleiding (1.1)", question: "Bereken de stroom als een spanning van 12V over een weerstand van 4Ω staat.", options: ["3A", "8A", "48A"], correct: 0, explanation: "Volgens de Wet van Ohm: I = U/R = 12V / 4Ω = 3A" },
    { id: 4, category: "Stroomgeleiding (1.1)", question: "Wat is de formule voor elektrisch vermogen?", options: ["P = U × I", "P = U / I", "P = I / U"], correct: 0, explanation: "Het elektrisch vermogen wordt berekend met P = U × I, waarbij P in Watt wordt uitgedrukt." },
    { id: 4.1, category: "Stroomgeleiding (1.1)", question: "Bereken het vermogen als een stroom van 2A door een weerstand van 50Ω loopt.", options: ["100W", "200W", "25W"], correct: 1, explanation: "P = I² × R = 2² × 50 = 4 × 50 = 200W. Of: eerst U = I × R = 2 × 50 = 100V, dan P = U × I = 100 × 2 = 200W" },
    { id: 4.2, category: "Stroomgeleiding (1.1)", question: "Wat is een geleider?", options: ["Materiaal dat stroom goed doorlaat", "Materiaal dat stroom slecht doorlaat", "Materiaal dat stroom omzet in licht"], correct: 0, explanation: "Een geleider (zoals koper of aluminium) is een materiaal met lage weerstand dat elektrische stroom goed doorlaat." },
    { id: 4.3, category: "Stroomgeleiding (1.1)", question: "Wat is een isolator?", options: ["Materiaal met hoge weerstand", "Materiaal met lage weerstand", "Halfgeleider materiaal"], correct: 0, explanation: "Een isolator (zoals rubber, plastic, glas) heeft een zeer hoge weerstand en laat geen of nauwelijks stroom door." },
    { id: 5, category: "Radiogolven (1.3)", question: "Wat is de voortplantingssnelheid van radiogolven in vacuüm?", options: ["300.000 m/s", "300.000 km/s", "30.000 km/s"], correct: 1, explanation: "Radiogolven (elektromagnetische golven) bewegen met de lichtsnelheid: ongeveer 300.000 km/s (3×10⁸ m/s)." },
    { id: 6, category: "Radiogolven (1.3)", question: "Wat is de golflengte van een signaal van 145 MHz (ongeveer)?", options: ["2 meter", "10 meter", "70 centimeter"], correct: 0, explanation: "λ = v/f = 300.000.000 m/s / 145.000.000 Hz ≈ 2 meter. Daarom heet de 144-146 MHz band ook de '2-meter band'." },
    { id: 6.1, category: "Radiogolven (1.3)", question: "Bereken de frequentie van een golf met golflengte 40 meter.", options: ["7,5 MHz", "3,75 MHz", "15 MHz"], correct: 0, explanation: "f = v/λ = 300.000.000 / 40 = 7.500.000 Hz = 7,5 MHz. Dit is de 40-meter band." },
    { id: 6.2, category: "Radiogolven (1.3)", question: "Wat is polarisatie van een radiogolf?", options: ["De richting van het elektrische veld", "De frequentie van de golf", "De sterkte van het signaal"], correct: 0, explanation: "Polarisatie is de richting van het elektrische veld ten opzichte van het aardoppervlak (horizontaal, verticaal of circulair)." },
    { id: 6.3, category: "Sinusvormige signalen (1.4)", question: "Wat is de eenheid van frequentie?", options: ["Watt", "Volt", "Hertz"], correct: 2, explanation: "Hertz (Hz) is de eenheid van frequentie. 1 Hz = 1 trilling per seconde." },
    { id: 7, category: "Gemoduleerde signalen (1.6)", question: "Wat betekent FM?", options: ["Field Modulation", "Frequentie Modulatie", "Fast Modulation"], correct: 1, explanation: "FM staat voor Frequentie Modulatie, waarbij het informatiesignaal de frequentie van de draaggolf moduleert." },
    { id: 8, category: "Gemoduleerde signalen (1.6)", question: "Wat is een voordeel van FM ten opzichte van AM?", options: ["Smaller bandbreedte", "Minder storingsgevoelig", "Simpeler ontvanger"], correct: 1, explanation: "FM is minder gevoelig voor amplitudestoringen (zoals atmosferische ruis) dan AM, wat resulteert in betere audiokwaliteit." },
    { id: 9, category: "Gemoduleerde signalen (1.6)", question: "Wat betekent EZB?", options: ["Enkelzijbandmodulatie", "Extra Zeer Breed", "Europese Zend Band"], correct: 0, explanation: "EZB staat voor Enkelzijbandmodulatie (SSB in Engels). Bij EZB wordt slechts één zijband uitgezonden, wat bandbreedte bespaart." },
    { id: 9.1, category: "Gemoduleerde signalen (1.6)", question: "Wat is de draaggolf?", options: ["Het audio signaal", "De hoogfrequente golf die gemoduleerd wordt", "De modulerende golf"], correct: 1, explanation: "De draaggolf (carrier) is de hoogfrequente golf waarop het informatiesignaal wordt gemoduleerd." },
    { id: 9.2, category: "Gemoduleerde signalen (1.6)", question: "Wat zijn zijbanden?", options: ["Frequenties naast de draaggolf na modulatie", "Extra antennes", "Stoorsignalen"], correct: 0, explanation: "Bij modulatie ontstaan er naast de draaggolf nieuwe frequenties (zijbanden) die de informatie bevatten." },
    
    // Eindterm 2: Componenten (uitgebreid)
    { id: 10, category: "Weerstand (2.1)", question: "Wat is de eenheid van weerstand?", options: ["Volt", "Ampère", "Ohm"], correct: 2, explanation: "Ohm (Ω) is de eenheid van elektrische weerstand." },
    { id: 10.1, category: "Stroomgeleiding (1.1)", question: "Als de weerstand verdubbelt en de spanning gelijk blijft, wat gebeurt er met de stroom?", options: ["Stroom verdubbelt", "Stroom blijft gelijk", "Stroom halveert"], correct: 2, explanation: "Volgens de Wet van Ohm (I = U/R): als R verdubbelt en U gelijk blijft, dan halveert I." },
    { id: 10.2, category: "Weerstand (2.1)", question: "Wat is vermogensdissipatie in een weerstand?", options: ["Opslag van energie", "Omzetting van elektrische energie in warmte", "Versterking van het signaal"], correct: 1, explanation: "Vermogensdissipatie is het omzetten van elektrische energie in warmte in een weerstand. P = I² × R of P = U² / R" },
    { id: 10.3, category: "Weerstand (2.1)", question: "Een weerstand heeft kleurcode: Bruin-Zwart-Rood. Wat is de waarde?", options: ["102 Ω", "1000 Ω", "120 Ω"], correct: 1, explanation: "Bruin=1, Zwart=0, Rood=×100 → 10 × 100 = 1000Ω = 1kΩ" },
    { id: 11, category: "Condensator (2.2)", question: "Wat is de eenheid van capaciteit?", options: ["Farad", "Henry", "Ohm"], correct: 0, explanation: "Farad (F) is de eenheid van capaciteit. In de praktijk gebruikt men vaak μF (microfarad) of pF (picofarad)." },
    { id: 12, category: "Condensator (2.2)", question: "Welk type condensator moet je opletten met de polariteit?", options: ["Keramische condensator", "Elektrolytische condensator", "Mica condensator"], correct: 1, explanation: "Elektrolytische condensatoren hebben polariteit en moeten correct worden aangesloten, anders kunnen ze beschadigen of ontploffen." },
    { id: 12.1, category: "Condensator (2.2)", question: "Wat doet een condensator in een gelijkstroomkring?", options: ["Laat stroom altijd door", "Blokkeert stroom na opladen", "Versterkt de stroom"], correct: 1, explanation: "Een condensator blokkeert gelijkstroom nadat hij volledig is opgeladen. Bij wisselstroom laat hij wel stroom door." },
    { id: 12.2, category: "Condensator (2.2)", question: "Waarvoor wordt een variabele condensator gebruikt?", options: ["Voor afstemming van frequenties", "Voor gelijkrichting", "Voor versterking"], correct: 0, explanation: "Een variabele condensator (zoals in een oude radio) wordt gebruikt om af te stemmen op verschillende frequenties." },
    { id: 13, category: "Spoel (2.3)", question: "Wat is de eenheid van zelfinductie?", options: ["Farad", "Henry", "Tesla"], correct: 1, explanation: "Henry (H) is de eenheid van zelfinductie (inductantie)." },
    { id: 13.1, category: "Spoel (2.3)", question: "Wat doet een spoel in een wisselstroomkring?", options: ["Biedt weerstand tegen verandering van stroom", "Laat alleen gelijkstroom door", "Versterkt het signaal"], correct: 0, explanation: "Een spoel heeft zelfinductie en biedt weerstand tegen veranderingen in de stroom. Deze weerstand heet reactantie." },
    { id: 14, category: "Overige componenten (2.4)", question: "Wat is de functie van een gelijkrichtdiode?", options: ["Wisselspanning omzetten naar gelijkspanning", "Spanning versterken", "Frequentie veranderen"], correct: 0, explanation: "Een gelijkrichtdiode laat stroom in één richting door en wordt gebruikt om wisselspanning om te zetten naar gelijkspanning." },
    { id: 14.1, category: "Overige componenten (2.4)", question: "Wat is een zenerdiode?", options: ["Diode voor gelijkrichting", "Diode voor spanningsstabilisatie", "Diode voor versterking"], correct: 1, explanation: "Een zenerdiode wordt gebruikt voor spanningsstabilisatie. Bij een bepaalde spanning (zenerspanning) gaat deze geleiden." },
    { id: 14.2, category: "Overige componenten (2.4)", question: "Wat is de functie van een transistor als versterker?", options: ["Kleine stroom bestuurt grote stroom", "Zet AC om in DC", "Verandert frequentie"], correct: 0, explanation: "Een transistor als versterker gebruikt een kleine basisstroom om een veel grotere collectorstroom te besturen." },
    { id: 15, category: "Overige componenten (2.4)", question: "Wat doet een transformator?", options: ["Verandert spanning", "Verandert frequentie", "Versterkt vermogen"], correct: 0, explanation: "Een transformator wordt gebruikt om wisselspanning te verhogen of te verlagen. De frequentie blijft gelijk." },
    { id: 15.1, category: "Overige componenten (2.4)", question: "Wat is de windingsverhouding van een transformator met 230V primair en 12V secundair?", options: ["19:1", "1:19", "12:230"], correct: 0, explanation: "Windingsverhouding = U1/U2 = 230/12 ≈ 19:1. De primaire spoel heeft ongeveer 19× meer windingen dan de secundaire." },
    
    // Eindterm 3: Schakelingen (uitgebreid)
    { id: 16, category: "Combinatie componenten (3.1)", question: "Twee weerstanden van 100Ω in serie geven een totale weerstand van?", options: ["50Ω", "100Ω", "200Ω"], correct: 2, explanation: "Bij serieschakeling tel je weerstanden op: Rtotaal = R1 + R2 = 100Ω + 100Ω = 200Ω" },
    { id: 17, category: "Combinatie componenten (3.1)", question: "Twee gelijke condensatoren in serie geven een capaciteit die?", options: ["Kleiner is", "Gelijk blijft", "Groter wordt"], correct: 0, explanation: "Bij condensatoren in serie wordt de totale capaciteit kleiner: 1/Ctot = 1/C1 + 1/C2" },
    { id: 17.1, category: "Combinatie componenten (3.1)", question: "Twee weerstanden van 6Ω en 3Ω in parallel geven een totale weerstand van?", options: ["9Ω", "3Ω", "2Ω"], correct: 2, explanation: "Bij parallelschakeling: 1/Rtot = 1/R1 + 1/R2 = 1/6 + 1/3 = 1/6 + 2/6 = 3/6, dus Rtot = 2Ω" },
    { id: 17.2, category: "Combinatie componenten (3.1)", question: "Twee gelijke condensatoren in parallel geven een capaciteit die?", options: ["Groter wordt", "Kleiner wordt", "Gelijk blijft"], correct: 0, explanation: "Bij condensatoren in parallel tel je de capaciteiten op: Ctot = C1 + C2. Bij twee gelijke: Ctot = 2C" },
    { id: 18, category: "Filter (3.2)", question: "Wat is de resonantiefrequentie van een kring?", options: ["Frequentie waar de impedantie maximaal is", "Frequentie waar XL = XC", "Frequentie waar de weerstand nul is"], correct: 1, explanation: "Bij resonantie zijn de reactanties van spoel en condensator gelijk: XL = XC. De kring reageert dan het sterkst op die frequentie." },
    { id: 18.1, category: "Filter (3.2)", question: "Wat is een hoogdoorlaatfilter?", options: ["Laat lage frequenties door", "Laat hoge frequenties door", "Laat alle frequenties door"], correct: 1, explanation: "Een hoogdoorlaatfilter (high-pass) laat hoge frequenties door en blokkeert lage frequenties." },
    { id: 18.2, category: "Filter (3.2)", question: "Wat is een banddoorlaatfilter?", options: ["Laat een bepaald frequentiegebied door", "Laat alle frequenties door", "Blokkeert alle frequenties"], correct: 0, explanation: "Een banddoorlaatfilter (band-pass) laat alleen frequenties binnen een bepaald bereik door en blokkeert de rest." },
    
    // Eindterm 4: Ontvangers (uitgebreid)
    { id: 19, category: "Ontvangers (4.1)", question: "Wat is een superheterodyne ontvanger?", options: ["Ontvanger die het signaal eerst omzet naar een tussenfrequentie", "Ontvanger zonder mengtrap", "Digitale ontvanger"], correct: 0, explanation: "Een superheterodyne ontvanger mengt het ontvangen signaal met een lokale oscillator naar een vaste tussenfrequentie (IF) voor verdere verwerking." },
    { id: 19.1, category: "Ontvangers (4.1)", question: "Wat is een rechtuitontvanger?", options: ["Ontvanger met superheterodyne principe", "Ontvanger zonder frequentieomzetting", "Ontvanger voor alleen FM"], correct: 1, explanation: "Een rechtuitontvanger (straight receiver/TRF) versterkt en detecteert het signaal direct zonder frequentieomzetting. Simpeler maar minder gevoelig." },
    { id: 19.2, category: "Ontvangers (4.3)", question: "Wat doet een mengtrap in een ontvanger?", options: ["Mengt twee signalen om een nieuwe frequentie te maken", "Versterkt het signaal", "Detecteert het signaal"], correct: 0, explanation: "Een mengtrap (mixer) mengt het ontvangen signaal met de lokale oscillator om de tussenfrequentie (IF) te maken." },
    { id: 20, category: "Ontvangers (4.3)", question: "Wat is de functie van een BFO (Beat Frequency Oscillator)?", options: ["Automatische versterkingsregeling", "Signaal hoorbaar maken bij CW/EZB ontvangst", "Ruisonderdrukking"], correct: 1, explanation: "Een BFO (zwevingsoscillator) wordt gebruikt bij CW en EZB ontvangst om het signaal hoorbaar te maken door een zweving te creëren." },
    { id: 20.1, category: "Ontvangers (4.3)", question: "Wat doet AGC (Automatic Gain Control)?", options: ["Regelt automatisch de versterking", "Regelt de frequentie", "Detecteert het signaal"], correct: 0, explanation: "AGC (Automatische Versterkingsregeling) houdt het uitgangssignaal constant ondanks variaties in de sterkte van het ontvangen signaal." },
    { id: 21, category: "Ontvangers (4.3)", question: "Wat doet een squelch?", options: ["Versterkt zwakke signalen", "Onderdrukt ruis bij afwezigheid van signaal", "Regelt de frequentie"], correct: 1, explanation: "Een squelch (ruisonderdrukker) dempt de ontvanger wanneer er geen signaal aanwezig is, zodat je geen ruis hoort." },
    { id: 21.1, category: "Ontvangers (4.3)", question: "Wat is de middenfrequent (IF) bij veel ontvangers?", options: ["455 kHz of 10,7 MHz", "145 MHz", "1 GHz"], correct: 0, explanation: "Veel ontvangers gebruiken een IF van 455 kHz (AM) of 10,7 MHz (FM). Dit is een vaste frequentie voor verdere verwerking." },
    { id: 21.2, category: "Ontvangers (4.3)", question: "Wat doet een detector in een ontvanger?", options: ["Haalt het audiosignaal uit het gemoduleerde signaal", "Versterkt het signaal", "Mengt twee signalen"], correct: 0, explanation: "Een detector (demodulator) haalt het oorspronkelijke audiosignaal uit het gemoduleerde hoogfrequent signaal." },
    
    // Eindterm 5: Zenders (uitgebreid)
    { id: 22, category: "Zenders (5.1)", question: "Wat is een VFO?", options: ["Variable Frequency Oscillator", "Very Fast Oscillator", "Voltage Frequency Output"], correct: 0, explanation: "VFO staat voor Variable Frequency Oscillator - een oscillator waarvan de frequentie instelbaar is." },
    { id: 22.1, category: "Zenders (5.2)", question: "Wat is een kristaloscillator?", options: ["Oscillator met vaste, stabiele frequentie", "Oscillator met variabele frequentie", "Oscillator voor alleen FM"], correct: 0, explanation: "Een kristaloscillator gebruikt een kwartskristal voor een zeer stabiele, vaste frequentie. Gebruikt voor frequentiestabiliteit." },
    { id: 22.2, category: "Zenders (5.2)", question: "Wat doet een frequentievermenigvuldiger?", options: ["Verlaagt de frequentie", "Verhoogt de frequentie met een factor", "Moduleert de frequentie"], correct: 1, explanation: "Een frequentievermenigvuldiger verhoogt de frequentie met een factor (×2, ×3, etc.). Gebruikt om hogere frequenties te bereiken." },
    { id: 23, category: "Zenders (5.2)", question: "Wat is de functie van een uitgangsfilter (pi-filter) in een zender?", options: ["Versterkt het signaal", "Onderdrukt ongewenste harmonischen", "Moduleert het signaal"], correct: 1, explanation: "Een pi-filter aan de uitgang van een zender onderdrukt harmonischen en andere ongewenste uitstralingen." },
    { id: 23.1, category: "Zenders (5.2)", question: "Wat doet een vermogensversterker (PA) in een zender?", options: ["Versterkt het signaal tot het gewenste zendvermogen", "Moduleert het signaal", "Filtert het signaal"], correct: 0, explanation: "Een Power Amplifier (eindversterker) versterkt het signaal tot het gewenste uitgangsvermogen voor uitzending." },
    { id: 24, category: "Zendereigenschappen (5.3)", question: "Wat zijn harmonischen?", options: ["Gewenste zijbanden", "Modulatieproducten", "Veelvouden van de grondfrequentie"], correct: 2, explanation: "Harmonischen zijn ongewenste uitstralingen op veelvouden van de zendfrequentie (2×, 3×, 4× etc.). Deze moeten worden onderdrukt." },
    { id: 24.1, category: "Zenders (5.2)", question: "Wat is de functie van een balansmodulator?", options: ["Versterkt het signaal", "Moduleert FM signalen", "Onderdrukt de draaggolf bij EZB"], correct: 2, explanation: "Een balansmodulator wordt gebruikt bij EZB-zenders om de draaggolf te onderdrukken, zodat alleen de zijbanden overblijven." },
    { id: 24.2, category: "Zendereigenschappen (5.3)", question: "Wat is frequentiestabiliteit?", options: ["Het vermogen van een zender om op een vaste frequentie te blijven", "De bandbreedte van het signaal", "Het uitgangsvermogen"], correct: 0, explanation: "Frequentiestabiliteit is het vermogen van een zender om precies op de ingestelde frequentie te blijven zonder af te wijken." },
    
    // Eindterm 6: Antennes en transmissielijnen (uitgebreid - belangrijk onderwerp!)
    { id: 25, category: "Antennetypen (6.1)", question: "Wat is een dipoolantenne?", options: ["Antenne met één element", "Antenne met twee elementen", "Antenne met drie elementen"], correct: 1, explanation: "Een dipool bestaat uit twee elementen (geleiders) met de voeding in het midden. Het is een halvegolfantenne." },
    { id: 25.1, category: "Antennetypen (6.1)", question: "Wat is de lengte van een halve-golf dipool voor 7 MHz (ongeveer)?", options: ["21 meter", "42 meter", "10 meter"], correct: 0, explanation: "λ = 300/f(MHz) = 300/7 ≈ 43m voor hele golf, dus λ/2 ≈ 21m voor halve golf." },
    { id: 25.2, category: "Antennetypen (6.1)", question: "Waar is de voedingspunt bij een halve-golf dipool?", options: ["Aan het einde", "In het midden", "Op 1/4 van de lengte"], correct: 1, explanation: "Bij een halve-golf dipool zit de voeding in het midden, waar de impedantie ongeveer 70Ω is." },
    { id: 25.3, category: "Antennetypen (6.1)", question: "Wat is de polarisatie van een horizontale dipool?", options: ["Horizontaal", "Verticaal", "Circulair"], correct: 0, explanation: "Een horizontaal opgehangen dipool heeft horizontale polarisatie (het elektrische veld is horizontaal)." },
    { id: 26, category: "Antennetypen (6.1)", question: "Wat is een groundplane antenne?", options: ["Horizontale antenne", "Kwartgolf verticale antenne met radials", "Langdraadantenne"], correct: 1, explanation: "Een groundplane is een verticale kwartgolfantenne met radials (stralen) die het aardvlak simuleren." },
    { id: 26.1, category: "Antennetypen (6.1)", question: "Hoeveel radials heeft een typische groundplane antenne minimaal?", options: ["1", "2", "4"], correct: 2, explanation: "Een groundplane heeft meestal minimaal 4 radials voor een goed werkend 'kunstmatig aardvlak'." },
    { id: 26.2, category: "Antennetypen (6.1)", question: "Wat is de straalhoek van een verticale antenne?", options: ["Laag (dichtbij horizon)", "Hoog (naar boven)", "Alleen omhoog"], correct: 0, explanation: "Een verticale antenne straalt vooral horizontaal, met een lage straalhoek. Goed voor DX (verre verbindingen)." },
    { id: 27, category: "Antennetypen (6.1)", question: "Wat is het voordeel van een Yagi antenne?", options: ["Richting gevoeligheid en versterking", "Eenvoudig te bouwen", "Werkt op alle banden"], correct: 0, explanation: "Een Yagi heeft door zijn parasitaire elementen (director en reflector) richtgevoeligheid en signaalversterking in één richting." },
    { id: 27.1, category: "Antennetypen (6.1)", question: "Welk element van een Yagi is langer dan de dipool?", options: ["Director", "Reflector", "Beide"], correct: 1, explanation: "De reflector is langer dan het actieve element (dipool). De director is korter. Dit zorgt voor de richtingswerking." },
    { id: 27.2, category: "Antennetypen (6.1)", question: "Wat zijn parasitaire elementen?", options: ["Elementen die niet direct gevoed worden", "Defecte elementen", "Extra voedingspunten"], correct: 0, explanation: "Parasitaire elementen (zoals reflector en director in een Yagi) worden niet gevoed maar beïnvloeden het stralingspatroon." },
    { id: 27.3, category: "Antennetypen (6.1)", question: "Wat is een eindgevoede antenne?", options: ["Antenne met voeding in het midden", "Antenne met voeding aan het einde", "Verticale antenne"], correct: 1, explanation: "Bij een eindgevoede antenne zit de voeding aan het einde in plaats van in het midden. Vaak gebruikt voor langdraadantennes." },
    { id: 28, category: "Transmissielijnen (6.2)", question: "Wat is de impedantie van standaard coaxkabel?", options: ["50 Ohm", "75 Ohm", "100 Ohm"], correct: 0, explanation: "Standaard coaxkabel voor amateurradio heeft een impedantie van 50Ω (bijv. RG58, RG213)." },
    { id: 28.1, category: "Transmissielijnen (6.2)", question: "Wat is het verschil tussen RG58 en RG213 coaxkabel?", options: ["RG213 is dikker en heeft minder verlies", "RG58 is beter", "Geen verschil"], correct: 0, explanation: "RG213 is een dikkere kabel met lagere verliezen en hogere vermogensbelasting dan RG58. RG58 is lichter en goedkoper." },
    { id: 29, category: "Transmissielijnen (6.2)", question: "Wat is een voordeel van coaxkabel ten opzichte van open lijn?", options: ["Lagere verliezen", "Beter afgeschermd tegen storing", "Hogere vermogensbelasting"], correct: 1, explanation: "Coaxkabel is afgeschermd, waardoor het minder gevoelig is voor oppikken van storing en ook zelf minder uitstraalt." },
    { id: 29.1, category: "Transmissielijnen (6.2)", question: "Wat is een voordeel van open lijn (ladderlijn)?", options: ["Lagere verliezen bij hoge SWR", "Beter afgeschermd", "Goedkoper"], correct: 0, explanation: "Open lijn heeft veel lagere verliezen dan coax, vooral bij hoge SWR. Nadeel: niet afgeschermd en moet vrij hangen." },
    { id: 29.2, category: "Transmissielijnen (6.2)", question: "Wat doet een antenne tuner (ATU)?", options: ["Versterkt het signaal", "Past impedantie aan tussen zender en antenne", "Filtert harmonischen"], correct: 1, explanation: "Een antenne tuner (aanpassingseenheid) past de impedantie aan zodat de zender een goede belasting ziet, ook bij niet-perfecte antennes." },
    { id: 29.3, category: "Transmissielijnen (6.2)", question: "Wat gebeurt er als de SWR erg hoog is?", options: ["Meer vermogen wordt uitgestraald", "Meer vermogen wordt teruggekaatst", "Niets bijzonders"], correct: 1, explanation: "Bij hoge SWR wordt veel vermogen teruggekaatst naar de zender in plaats van uitgestraald. Dit kan de zender beschadigen." },
    
    // Eindterm 7: Propagatie (uitgebreid)
    { id: 30, category: "Propagatie (7.1)", question: "Wat is de ionosfeer?", options: ["Laag in de atmosfeer die HF-golven reflecteert", "Magnetisch veld rond de aarde", "Laag die UHF signalen absorbeert"], correct: 0, explanation: "De ionosfeer is een geïoniseerde laag in de atmosfeer die HF-radiogolven kan reflecteren, waardoor wereldwijde communicatie mogelijk is." },
    { id: 30.1, category: "Propagatie (7.1)", question: "Welke ionosfeerlaag is het belangrijkst voor lange-afstand HF-communicatie?", options: ["D-laag", "E-laag", "F-laag"], correct: 2, explanation: "De F-laag is de hoogste en belangrijkste laag voor lange-afstand HF propagatie, vooral overdag en 's nachts." },
    { id: 30.2, category: "Propagatie (7.1)", question: "Wat gebeurt er met de D-laag 's nachts?", options: ["Wordt dikker", "Verdwijnt grotendeels", "Blijft gelijk"], correct: 1, explanation: "De D-laag verdwijnt 's nachts omdat er geen zonlicht meer is. Hierdoor kunnen signalen op lagere HF-banden verder reiken." },
    { id: 30.3, category: "Propagatie (7.1)", question: "Wat is de invloed van zonnevlekken op HF-propagatie?", options: ["Meer zonnevlekken = betere HF-propagatie", "Geen invloed", "Meer zonnevlekken = slechtere propagatie"], correct: 0, explanation: "Meer zonnevlekken betekent hogere ionisatie en betere HF-propagatie, vooral op hogere HF-banden (10m, 15m, 20m)." },
    { id: 31, category: "Propagatie (7.1)", question: "Wat is 'fading'?", options: ["Versterking van signalen", "Variatie in signaalsterkte", "Storing door bliksem"], correct: 1, explanation: "Fading is de fluctuatie in signaalsterkte, vaak veroorzaakt door interferentie tussen verschillende propagatiepaden." },
    { id: 31.1, category: "Propagatie (7.1)", question: "Wat is troposfeerverspreiding?", options: ["Reflectie aan ionosfeer", "Breking in de troposfeer (VHF/UHF)", "Reflectie aan de grond"], correct: 1, explanation: "Troposfeerverspreiding vindt plaats in de onderste atmosfeerlaag en kan VHF/UHF signalen verder laten reiken dan normaal." },
    { id: 32, category: "Frequentiespectrum (7.2)", question: "Welke frequentieband wordt 'VHF' genoemd?", options: ["3-30 MHz", "30-300 MHz", "300-3000 MHz"], correct: 1, explanation: "VHF (Very High Frequency) is de band van 30-300 MHz. De 2-meter band (144-146 MHz) valt hier bijvoorbeeld in." },
    { id: 32.1, category: "Frequentiespectrum (7.2)", question: "Welke frequentieband wordt 'UHF' genoemd?", options: ["30-300 MHz", "100-1000 MHz", "300-3000 MHz"], correct: 2, explanation: "UHF (Ultra High Frequency) is de band van 300-3000 MHz. De 70cm band (430-440 MHz) valt hier bijvoorbeeld in." },
    { id: 32.2, category: "Frequentiespectrum (7.2)", question: "Welke frequentieband wordt 'HF' genoemd?", options: ["3-30 MHz", "30-300 MHz", "0,3-3 MHz"], correct: 0, explanation: "HF (High Frequency) is de band van 3-30 MHz. Dit omvat de 80m, 40m, 20m, 15m en 10m banden." },
    
    // Eindterm 8: Metingen (uitgebreid)
    { id: 33, category: "Meetinstrumenten (8.2)", question: "Waarmee meet je staande golf verhouding (SWR)?", options: ["Voltmeter", "SWR-meter", "Frequentieteller"], correct: 1, explanation: "Een SWR-meter (staandegolfmeter) meet de verhouding tussen voorwaarts en terugkaatsend vermogen in een voedingslijn." },
    { id: 33.1, category: "Meetinstrumenten (8.2)", question: "Wat is een goede SWR-waarde?", options: ["1:1", "3:1", "10:1"], correct: 0, explanation: "SWR 1:1 is ideaal (geen terugkaatsing). SWR tot 1,5:1 is goed, tot 2:1 acceptabel. Boven 3:1 is problematisch." },
    { id: 34, category: "Meetinstrumenten (8.2)", question: "Wat is een dummy load (kunstantenne)?", options: ["Extra antenne voor ontvangst", "Weerstand voor testen zonder uit te stralen", "Antenne versterker"], correct: 1, explanation: "Een dummy load is een weerstand die het vermogen omzet in warmte, zodat je kunt testen zonder uit te stralen." },
    { id: 34.1, category: "Meetinstrumenten (8.2)", question: "Waarvoor gebruik je een frequentieteller?", options: ["Om spanning te meten", "Om de frequentie van een signaal te meten", "Om vermogen te meten"], correct: 1, explanation: "Een frequentieteller meet de exacte frequentie van een signaal. Gebruikt om te controleren of je op de juiste frequentie zendt." },
    { id: 34.2, category: "Metingen (8.1)", question: "Hoe meet je gelijkstroom?", options: ["Ampèremeter in serie", "Voltmeter parallel", "Ohmmeter"], correct: 0, explanation: "Een ampèremeter wordt in serie geschakeld om de stroom te meten die door een circuit loopt." },
    { id: 34.3, category: "Metingen (8.1)", question: "Hoe meet je spanning?", options: ["Ampèremeter in serie", "Voltmeter parallel", "Wattmeter"], correct: 1, explanation: "Een voltmeter wordt parallel geschakeld over het punt waar je de spanning wilt meten." },
    
    // Eindterm 9: Storing (uitgebreid)
    { id: 35, category: "Storing (9.1-9.3)", question: "Wat is EMC?", options: ["Elektrische Motor Control", "Elektromagnetische Compatibiliteit", "Extra Modulatie Capaciteit"], correct: 1, explanation: "EMC staat voor Elektromagnetische Compatibiliteit - het vermogen van apparatuur om storing niet te veroorzaken én niet gestoord te worden." },
    { id: 35.1, category: "Storing (9.2)", question: "Wat zijn de drie hoofdoorzaken van TVI (TV-storing)?", options: ["Te hoog zendvermogen, harmonischen, slechte afscherming TV", "Alleen harmonischen", "Alleen te hoog vermogen"], correct: 0, explanation: "TVI kan veroorzaakt worden door: te hoog vermogen, harmonischen van de zender, of slechte afscherming/filtering aan de TV-kant." },
    { id: 36, category: "Storing (9.3)", question: "Wat is een goede maatregel tegen TVI (TV-storing)?", options: ["Hogere zendvermogen gebruiken", "Hoogdoorlaatfilter bij de TV", "Eindgevoede antenne gebruiken"], correct: 1, explanation: "Een hoogdoorlaatfilter bij de TV laat TV-frequenties door maar blokkeert lagere amateurfrequenties die storing kunnen veroorzaken." },
    { id: 36.1, category: "Storing (9.3)", question: "Wat is een goede maatregel aan de zenderzijde tegen TVI?", options: ["Hogere vermogen gebruiken", "Laagdoorlaatfilter na de zender", "Slechtere aarding"], correct: 1, explanation: "Een laagdoorlaatfilter na de zender laat de zendfrequentie door maar blokkeert hogere frequenties (harmonischen)." },
    { id: 36.2, category: "Storing (9.3)", question: "Waarom moet je goede relaties met buren onderhouden als amateur?", options: ["Voor gezelligheid", "Om storingsproblemen samen op te lossen", "Alleen wettelijk verplicht"], correct: 1, explanation: "Goede burenrelaties zijn belangrijk om eventuele storingsproblemen in goed overleg op te lossen. Sociale aspecten zijn onderdeel van de exameneisen." },
    
    // Eindterm 10: Veiligheid (uitgebreid)
    { id: 37, category: "Veiligheid (10.1-10.4)", question: "Waarom is goede aarding belangrijk?", options: ["Voor betere ontvangst", "Voor veiligheid en storing preventie", "Voor lagere kosten"], correct: 1, explanation: "Goede aarding is essentieel voor veiligheid (bescherming tegen elektrische schokken), bliksembeveiliging en het voorkomen van storingen." },
    { id: 38, category: "Veiligheid (10.2)", question: "Wat zijn de kleuren van fase, nul en aarde in de Nederlandse netvoeding?", options: ["Bruin/Blauw/Groen-geel", "Rood/Zwart/Groen", "Zwart/Wit/Groen"], correct: 0, explanation: "In Nederland: Bruin=Fase (L), Blauw=Nul (N), Groen-geel=Aarde (PE). Dit is de standaard sinds 1975." },
    { id: 38.1, category: "Veiligheid (10.2)", question: "Wat is het verschil tussen een snelle en trage zekering?", options: ["Snelle reageert op korte pieken, trage op langdurige overbelasting", "Geen verschil", "Alleen de prijs"], correct: 0, explanation: "Een snelle zekering (F) reageert snel op korte stroompieken. Een trage zekering (T) tolereert korte pieken maar brandt door bij langdurige overbelasting." },
    { id: 39, category: "Veiligheid (10.3)", question: "Waarom zijn geladen condensatoren gevaarlijk?", options: ["Ze kunnen exploderen", "Ze veroorzaken storing", "Ze kunnen een elektrische schok geven"], correct: 2, explanation: "Condensatoren kunnen lading vasthouden, ook nadat de spanning is uitgeschakeld. Dit kan gevaarlijke elektrische schokken veroorzaken." },
    { id: 39.1, category: "Veiligheid (10.4)", question: "Wat is de beste bescherming tegen blikseminslag?", options: ["Hoge antenne", "Plastic buizen gebruiken", "Goede aarding en bliksemafleider"], correct: 2, explanation: "Een goede aarding gecombineerd met een bliksemafleider biedt de beste bescherming tegen blikseminslag." },
    { id: 39.2, category: "Veiligheid (10.1)", question: "Vanaf welke spanning wordt elektriciteit gevaarlijk voor mensen?", options: ["12V", "50V", "230V"], correct: 1, explanation: "Vanaf ongeveer 50V wisselspanning kan elektriciteit gevaarlijk zijn. Bij 230V huishoudspanning is het levensgevaarlijk." },
    
    // Eindterm 11: Gedragsregels (uitgebreid - NIEUW sinds dec 2024!)
    { id: 40, category: "Gedragsregels (11.1)", question: "Wat betekent 'QTH'?", options: ["Locatie/plaats", "Bedankt", "Tot ziens"], correct: 0, explanation: "QTH is de Q-code voor 'Wat is uw locatie?' of 'Mijn locatie is...'." },
    { id: 40.1, category: "Gedragsregels (11.1)", question: "Wat betekent 'QSL'?", options: ["Tot ziens", "Ik bevestig ontvangst", "Wat is uw naam?"], correct: 1, explanation: "QSL betekent 'Ik bevestig ontvangst'. QSL-kaarten zijn kaarten die worden uitgewisseld als bevestiging van een verbinding." },
    { id: 40.2, category: "Gedragsregels (11.1)", question: "Wat betekent 'QRM'?", options: ["Storing door andere stations", "Slechte ontvangst", "Tot ziens"], correct: 0, explanation: "QRM is de Q-code voor storing veroorzaakt door andere stations (man-made interference)." },
    { id: 40.3, category: "Gedragsregels (11.1)", question: "Wat betekent 'QRN'?", options: ["Storing door andere stations", "Atmosferische storing", "Goede ontvangst"], correct: 1, explanation: "QRN is de Q-code voor atmosferische storing (natuurlijke ruis zoals onweer)." },
    { id: 40.4, category: "Gedragsregels (11.1)", question: "Wat betekent 'QRZ'?", options: ["Tot ziens", "Wie roept mij?", "Ik ga zenden"], correct: 1, explanation: "QRZ betekent 'Wie roept mij?' en wordt gebruikt om te vragen wie je aan het roepen is." },
    { id: 41, category: "Gedragsregels (11.1)", question: "Wat betekent 'CQ'?", options: ["Oproep aan alle stations", "Bevestiging ontvangst", "Einde gesprek"], correct: 0, explanation: "CQ is een algemene oproep aan alle stations: 'Ik roep iedereen op deze frequentie'." },
    { id: 41.1, category: "Gedragsregels (11.1)", question: "Hoe maak je een CQ-oproep?", options: ["CQ CQ CQ, dit is [roepletters]", "Hallo allemaal", "Test test"], correct: 0, explanation: "Een correcte CQ-oproep: 'CQ CQ CQ, dit is [je roepletters]', herhaal 2-3 keer, dan luisteren." },
    { id: 42, category: "Gedragsregels (11.1)", question: "Wat betekent '73'?", options: ["Groeten/beste wensen", "Ik begrijp je", "Wacht even"], correct: 0, explanation: "'73' betekent 'beste groeten' of 'beste wensen' en wordt gebruikt aan het einde van een verbinding." },
    { id: 42.1, category: "Gedragsregels (11.1)", question: "Wat betekent '88'?", options: ["Groeten", "Liefs en kussen (aan vrouwen)", "Bedankt"], correct: 1, explanation: "'88' betekent 'love and kisses' en wordt traditioneel alleen aan vrouwelijke operators gestuurd." },
    { id: 43, category: "Gedragsregels (11.1)", question: "Wat is het internationale noodsignaal voor spraak?", options: ["SOS", "MAYDAY", "HELP"], correct: 1, explanation: "MAYDAY is het internationale noodsignaal voor spraakcommunicatie. SOS wordt gebruikt voor telegraaf (Morse)." },
    { id: 43.1, category: "Gedragsregels (11.1)", question: "Welke frequentie is internationaal gereserveerd voor noodverkeer op HF?", options: ["14.300 MHz", "3.760 MHz", "7.110 MHz"], correct: 1, explanation: "3.760 kHz (3,760 MHz) is een internationale noodfrequentie op de 80-meter band." },
    { id: 44, category: "Gedragsregels (11.1)", question: "Hoe is een Nederlands roepsignaal opgebouwd?", options: ["Prefix-cijfer-letters", "Letters-cijfer-prefix", "Cijfer-prefix-letters"], correct: 0, explanation: "Nederlandse roepletters bestaan uit: PA/PB/PC/PD/PE (prefix), cijfer (0-9), letters (2-3 letters). Voorbeeld: PA3ABC" },
    { id: 44.1, category: "Gedragsregels (11.1)", question: "Wat is de Nederlandse prefix voor radioamateurs?", options: ["PA, PB, PC, PD, PE", "ON", "DL"], correct: 0, explanation: "Nederland gebruikt de prefixen PA, PB, PC, PD en PE voor radioamateurs. Elk prefix heeft een specifieke betekenis." },
    { id: 44.2, category: "Gedragsregels (11.1)", question: "Hoe vaak moet je minimaal je roepletters doorgeven tijdens het zenden?", options: ["Elk uur", "Elke 10 minuten", "Aan begin en eind van verbinding"], correct: 2, explanation: "Je moet minimaal aan het begin en eind van elke verbinding je roepletters doorgeven. Bij lange QSO's tussentijds herhalen." },
    
    // Eindterm 12: Regelgeving (uitgebreid)
    { id: 45, category: "Regelgeving (12.1)", question: "Wat is de definitie van een radiozendamateur volgens ITU?", options: ["Iemand met een zendvergunning", "Iemand die zonder financieel oogmerk experimenteert met radiotechniek", "Professioneel radiobediener"], correct: 1, explanation: "Een radiozendamateur is iemand die vanuit persoonlijke belangstelling en zonder financieel oogmerk gebruik maakt van frequentieruimte voor technisch onderzoek en communicatie." },
    { id: 45.1, category: "Regelgeving (12.1)", question: "Mag je als radioamateur commerciële berichten doorgeven?", options: ["Ja altijd", "Nee, nooit", "Alleen in noodgevallen"], correct: 1, explanation: "Radioamateurs mogen geen berichten voor derden doorgeven en geen commerciële activiteiten verrichten. Het is een hobby zonder financieel oogmerk." },
    { id: 46, category: "Regelgeving (12.2)", question: "Waar kun je je registreren na het behalen van het RZAM-N examen?", options: ["Bij het CBR", "Bij de RDI", "Bij de VRZA"], correct: 1, explanation: "Na het behalen van het examen registreer je je bij de Rijksinspectie Digitale Infrastructuur (RDI) om je roepletters te krijgen." },
    { id: 46.1, category: "Regelgeving (12.2)", question: "Wat is CEPT?", options: ["Een examen", "Europese postadministraties die wederzijdse erkenning regelen", "Een type modulatie"], correct: 1, explanation: "CEPT (Conférence Européenne des Postes et Télécommunications) regelt onder meer wederzijdse erkenning van amateurlicenties in Europa." },
    { id: 46.2, category: "Regelgeving (12.2)", question: "Mag je met een Nederlandse Novice licentie zenden in andere CEPT-landen?", options: ["Ja, met CEPT T/R 61-02 aanbeveling", "Nee, nooit", "Alleen met speciale vergunning"], correct: 0, explanation: "Met een Novice licentie mag je in CEPT-landen zenden volgens de CEPT-aanbeveling, met beperkte bevoegdheden." },
    { id: 47, category: "Regelgeving (12.5)", question: "Wat is het maximale ERP voor Novice op de 2-meter band in Nederland?", options: ["10 Watt", "100 Watt", "400 Watt"], correct: 1, explanation: "Voor Novice licentie is het maximale ERP op de 2-meter band (144-146 MHz) 100 Watt." },
    { id: 47.1, category: "Regelgeving (12.5)", question: "Op welke HF-band mag een Novice-amateur zenden?", options: ["80 meter (3,5-3,8 MHz)", "40 meter (7,0-7,2 MHz)", "80 meter (3,6-3,8 MHz)"], correct: 2, explanation: "Novice-amateurs mogen op de 80-meter band zenden van 3,600-3,800 MHz (een deel van de volledige 80m band)." },
    { id: 47.2, category: "Regelgeving (12.5)", question: "Mag een Novice amateur op de 20-meter band zenden?", options: ["Ja", "Nee", "Alleen met toestemming"], correct: 1, explanation: "Novice-amateurs hebben GEEN toegang tot de 20-meter band (14 MHz). Alleen Full-licentie heeft toegang tot alle banden." },
    { id: 47.3, category: "Regelgeving (12.1)", question: "In welke ITU-regio ligt Nederland?", options: ["Regio 1", "Regio 2", "Regio 3"], correct: 0, explanation: "Nederland ligt in ITU Regio 1 (Europa, Afrika, Midden-Oosten, voormalige Sovjet-Unie)." },
    { id: 48, category: "Examen info", question: "Hoeveel vragen bevat het officiële RZAM-N examen?", options: ["30 vragen", "40 vragen", "50 vragen"], correct: 1, explanation: "Het RZAM-N examen bestaat uit 40 meerkeuzevragen met elk 3 antwoordmogelijkheden." },
    { id: 49, category: "Examen info", question: "Hoeveel minuten duurt het RZAM-N examen?", options: ["60 minuten", "75 minuten", "90 minuten"], correct: 1, explanation: "Je hebt 75 minuten de tijd om het examen te maken." },
    { id: 50, category: "Examen info", question: "Wat is de cesuur voor het RZAM-N examen?", options: ["70%", "72,5%", "75%"], correct: 1, explanation: "De cesuur is 72,5%, wat betekent dat je minimaal 29 van de 40 vragen goed moet hebben om te slagen." }
  ];

  useEffect(() => {
    if (timerActive && timeLeft > 0 && mode === 'exam') {
      const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
      return () => clearInterval(timer);
    } else if (timeLeft === 0 && mode === 'exam') {
      finishExam();
    }
  }, [timerActive, timeLeft, mode]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const startPracticeMode = () => {
    setQuestions(exampleQuestions);
    setMode('practice');
    setCurrentQuestion(0);
    setScore(0);
    setAnswers([]);
    setSelectedAnswer(null);
    setShowFeedback(false);
  };

  const startExamMode = () => {
    // Fisher-Yates shuffle voor echte randomisatie
    const shuffled = [...exampleQuestions];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    setQuestions(shuffled.slice(0, 40));
    setMode('exam');
    setTimerActive(true);
    setTimeLeft(75 * 60);
    setCurrentQuestion(0);
    setScore(0);
    setAnswers([]);
    setSelectedAnswer(null);
    setShowFeedback(false);
  };

  const handleAnswer = (optionIndex) => {
    if (mode === 'practice' && !showFeedback) {
      setSelectedAnswer(optionIndex);
      setShowFeedback(true);
      const isCorrect = optionIndex === questions[currentQuestion].correct;
      if (isCorrect) setScore(score + 1);
      setAnswers([...answers, {
        question: questions[currentQuestion],
        selectedAnswer: optionIndex,
        correct: isCorrect
      }]);
    } else if (mode === 'exam') {
      setSelectedAnswer(optionIndex);
    }
  };

  const handleNext = () => {
    if (mode === 'practice') {
      setShowFeedback(false);
      setSelectedAnswer(null);
      if (currentQuestion + 1 < questions.length) {
        setCurrentQuestion(currentQuestion + 1);
      } else {
        setMode('result');
      }
    } else if (mode === 'exam') {
      const isCorrect = selectedAnswer === questions[currentQuestion].correct;
      setAnswers([...answers, {
        question: questions[currentQuestion],
        selectedAnswer,
        correct: isCorrect
      }]);
      if (isCorrect) setScore(score + 1);
      setSelectedAnswer(null);
      if (currentQuestion + 1 < questions.length) {
        setCurrentQuestion(currentQuestion + 1);
      } else {
        finishExam();
      }
    }
  };

  const finishExam = () => {
    setMode('result');
    setTimerActive(false);
  };

  const backToMenu = () => {
    setMode('menu');
    setQuestions([]);
    setCurrentQuestion(0);
    setScore(0);
    setAnswers([]);
    setSelectedAnswer(null);
    setShowFeedback(false);
    setUrlInput('');
    setError('');
  };

  const loadExamFromURL = () => {
    if (!urlInput.trim()) {
      setError('Voer een geldige URL in');
      return;
    }
    
    setLoading(true);
    setError('');
    
    // Helaas kunnen we externe HTML niet ophalen in deze omgeving
    setTimeout(() => {
      setLoading(false);
      setError('⚠️ Externe examens laden werkt niet in deze omgeving vanwege browser beveiligingen (CORS). De voorbeeldvragen worden gebruikt. Voor online examens: gebruik direct pe1hvh.nl of andere oefensites.');
      
      // Gebruik voorbeeldvragen als fallback
      setQuestions(exampleQuestions);
      setMode('practice');
    }, 1500);
  };

  if (mode === 'menu') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-100 rounded-full mb-4">
                <Zap className="w-10 h-10 text-blue-600" />
              </div>
              <h1 className="text-4xl font-bold text-gray-800 mb-2">RZAM-N Examen Oefenen</h1>
              <p className="text-gray-600">Radiozendamateur Novice</p>
              <p className="text-sm text-gray-500 mt-2">Gebaseerd op exameneisen geldig vanaf 1 december 2024</p>
            </div>
            <div className="space-y-4">
              <button onClick={startPracticeMode} className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-4 px-6 rounded-lg transition-colors duration-200 shadow-lg flex items-center justify-center gap-3">
                <BookOpen className="w-6 h-6" />
                <div className="text-left">
                  <div className="font-bold">Oefenmodus</div>
                  <div className="text-sm text-green-100">87 vragen - Direct feedback per vraag met uitleg</div>
                </div>
              </button>
              <button onClick={startExamMode} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 px-6 rounded-lg transition-colors duration-200 shadow-lg flex items-center justify-center gap-3">
                <Award className="w-6 h-6" />
                <div className="text-left">
                  <div className="font-bold">Examenmodus</div>
                  <div className="text-sm text-blue-100">40 random vragen, 75 minuten, geen feedback</div>
                </div>
              </button>
            </div>
            <div className="mt-8 bg-amber-50 border-l-4 border-amber-500 p-4 rounded">
              <h3 className="font-semibold text-amber-900 mb-2">💡 Extra oefenen?</h3>
              <p className="text-sm text-amber-800 mb-2">
                Voor complete oude examens met alle originele vragen, bezoek:
              </p>
              <ul className="text-sm text-amber-800 space-y-1">
                <li>• <a href="https://www.pe1hvh.nl/?cursus=N-Examens" target="_blank" rel="noopener noreferrer" className="underline hover:text-amber-900">pe1hvh.nl - Novice examens (1975-2020)</a></li>
                <li>• <a href="https://ham-radio.nl/examens/n-examen/" target="_blank" rel="noopener noreferrer" className="underline hover:text-amber-900">ham-radio.nl - N-examen oefenen</a></li>
                <li>• <a href="https://www.pi4fld.nl/wp/examen/" target="_blank" rel="noopener noreferrer" className="underline hover:text-amber-900">pi4fld.nl - Examendatabase</a></li>
              </ul>
            </div>
            <div className="mt-8 bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
              <h3 className="font-semibold text-blue-900 mb-2">📚 Vragenbank dekking</h3>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Alle 12 eindtermen (incl. nieuwe Gedragsregels vanaf dec 2024)</li>
                <li>• Elektriciteitsleer, componenten, schakelingen</li>
                <li>• Ontvangers, zenders, antennes</li>
                <li>• Propagatie, metingen, veiligheid</li>
                <li>• Storing, gedragsregels en regelgeving</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'result') {
    const totalQuestions = questions.length;
    const passed = totalQuestions === 40 ? score >= 29 : (score / totalQuestions) >= 0.725;
    const percentage = ((score / totalQuestions) * 100).toFixed(1);

    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="text-center mb-8">
              <div className={`inline-flex items-center justify-center w-24 h-24 rounded-full mb-4 ${passed ? 'bg-green-100' : 'bg-red-100'}`}>
                {passed ? <Award className="w-12 h-12 text-green-600" /> : <XCircle className="w-12 h-12 text-red-600" />}
              </div>
              <h2 className="text-3xl font-bold text-gray-800 mb-2">
                {passed ? 'Gefeliciteerd! ✅' : 'Blijf oefenen! 💪'}
              </h2>
              <p className={`text-xl ${passed ? 'text-green-600' : 'text-red-600'}`}>
                {passed ? 'Je zou geslaagd zijn!' : 'Je zou nog niet geslaagd zijn'}
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <div className="bg-blue-50 rounded-lg p-4 text-center">
                <p className="text-sm text-gray-600 mb-1">Score</p>
                <p className="text-3xl font-bold text-blue-600">{score}/{totalQuestions}</p>
              </div>
              <div className="bg-purple-50 rounded-lg p-4 text-center">
                <p className="text-sm text-gray-600 mb-1">Percentage</p>
                <p className="text-3xl font-bold text-purple-600">{percentage}%</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4 text-center">
                <p className="text-sm text-gray-600 mb-1">Cesuur</p>
                <p className="text-3xl font-bold text-gray-600">72,5%</p>
              </div>
            </div>
            <div className="mb-6">
              <h3 className="text-xl font-semibold mb-4">Overzicht Antwoorden</h3>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {answers.map((ans, idx) => (
                  <div key={idx} className={`p-4 rounded-lg border-l-4 ${ans.correct ? 'bg-green-50 border-green-500' : 'bg-red-50 border-red-500'}`}>
                    <div className="flex items-start gap-3">
                      {ans.correct ? <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-1" /> : <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-1" />}
                      <div className="flex-1">
                        <p className="text-xs text-gray-500 mb-1">{ans.question.category}</p>
                        <p className="font-medium text-gray-800 mb-2">{idx + 1}. {ans.question.question}</p>
                        <div className="text-sm space-y-1">
                          <p className={ans.correct ? 'text-green-700' : 'text-red-700'}>
                            Jouw antwoord: {ans.question.options[ans.selectedAnswer]}
                          </p>
                          {!ans.correct && <p className="text-green-700">Correct antwoord: {ans.question.options[ans.question.correct]}</p>}
                          {ans.question.explanation && <p className="text-gray-700 mt-2 italic">💡 {ans.question.explanation}</p>}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <button onClick={backToMenu} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2">
              <RotateCcw className="w-5 h-5" />
              Terug naar Menu
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentQ = questions[currentQuestion];
  const isPracticeMode = mode === 'practice';

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 md:p-8">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8">
          <div className="mb-6">
            <div className="flex justify-between items-center mb-4">
              <div className="text-sm font-medium text-gray-600">
                Vraag {currentQuestion + 1} van {questions.length}
              </div>
              <div className="flex gap-2 items-center">
                {isPracticeMode && <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">Oefenmodus</span>}
                {mode === 'exam' && (
                  <div className={`text-sm font-medium px-3 py-1 rounded-full ${timeLeft < 300 ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
                    ⏱️ {formatTime(timeLeft)}
                  </div>
                )}
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }} />
            </div>
          </div>
          <div className="mb-4">
            <span className="inline-block px-3 py-1 bg-indigo-100 text-indigo-700 text-xs font-medium rounded-full">
              {currentQ.category}
            </span>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-6">{currentQ.question}</h2>
          <div className="space-y-3 mb-6">
            {currentQ.options.map((option, idx) => {
              const isSelected = selectedAnswer === idx;
              const isCorrect = idx === currentQ.correct;
              const showCorrectAnswer = showFeedback && isPracticeMode;
              let buttonClass = 'w-full text-left p-4 rounded-lg border-2 transition-all duration-200 ';
              if (showCorrectAnswer) {
                if (isCorrect) buttonClass += 'border-green-500 bg-green-50';
                else if (isSelected && !isCorrect) buttonClass += 'border-red-500 bg-red-50';
                else buttonClass += 'border-gray-200 bg-gray-50 opacity-60';
              } else {
                buttonClass += isSelected ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300 bg-white';
              }
              return (
                <button key={idx} onClick={() => handleAnswer(idx)} disabled={showFeedback && isPracticeMode} className={buttonClass}>
                  <div className="flex items-center gap-3">
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      showCorrectAnswer && isCorrect ? 'border-green-500 bg-green-500' :
                      showCorrectAnswer && isSelected && !isCorrect ? 'border-red-500 bg-red-500' :
                      isSelected ? 'border-blue-500 bg-blue-500' : 'border-gray-300'
                    }`}>
                      {isSelected && <div className="w-2 h-2 bg-white rounded-full" />}
                    </div>
                    <span className="text-gray-800 font-medium flex-1">{option}</span>
                    {showCorrectAnswer && isCorrect && <CheckCircle className="w-5 h-5 text-green-600" />}
                    {showCorrectAnswer && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-red-600" />}
                  </div>
                </button>
              );
            })}
          </div>
          {showFeedback && isPracticeMode && currentQ.explanation && (
            <div className={`mb-6 p-4 rounded-lg border-l-4 ${selectedAnswer === currentQ.correct ? 'bg-green-50 border-green-500' : 'bg-blue-50 border-blue-500'}`}>
              <div className="flex items-start gap-2">
                <AlertCircle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${selectedAnswer === currentQ.correct ? 'text-green-600' : 'text-blue-600'}`} />
                <div>
                  <p className="font-semibold text-gray-800 mb-1">
                    {selectedAnswer === currentQ.correct ? '✅ Goed gedaan!' : '💡 Uitleg'}
                  </p>
                  <p className="text-gray-700">{currentQ.explanation}</p>
                </div>
              </div>
            </div>
          )}
          <div className="flex gap-4">
            {isPracticeMode ? (
              <button onClick={handleNext} disabled={!showFeedback}
                className={`flex-1 font-semibold py-3 px-6 rounded-lg transition-colors duration-200 ${
                  !showFeedback ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700 text-white'
                }`}>
                {currentQuestion + 1 === questions.length ? 'Bekijk Resultaten' : 'Volgende Vraag'}
              </button>
            ) : (
              <button onClick={handleNext} disabled={selectedAnswer === null}
                className={`flex-1 font-semibold py-3 px-6 rounded-lg transition-colors duration-200 ${
                  selectedAnswer === null ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}>
                {currentQuestion + 1 === questions.length ? 'Examen Afronden' : 'Volgende Vraag'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RZAMQuiz;