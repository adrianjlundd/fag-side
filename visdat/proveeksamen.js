(() => {
  "use strict";
  const t = (nb, en) => window.visdatLanguage === "nb" ? nb : en;
  // Each diagram also has a text description containing the data needed to solve it.
  function diagram(description, drawing) {
    return '<figure class="mock-diagram"><svg viewBox="0 0 320 172" role="img"><title>' +
      description + '</title>' + drawing + '</svg><figcaption>' + description + '</figcaption></figure>';
  }
  const line = (x,y,u,v) => '<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'"/>';
  const label = (x,y,s) => '<text x="'+x+'" y="'+y+'">'+s+'</text>';
  const dot = (x,y) => '<circle cx="'+x+'" cy="'+y+'" r="4"/>';
  function cells(rows, highlights=[]) {
    const size = Math.min(43, 268/rows[0].length);
    return rows.map((row,r) => row.map((n,c) => {
      const x = (320-row.length*size)/2+c*size, y=(172-rows.length*size)/2+r*size;
      return '<rect class="'+(highlights.includes(r+":"+c)?"mark":"cell")+'" x="'+x+'" y="'+y+'" width="'+size+'" height="'+size+'"/>'+label(x+size/2,y+size/2+5,n);
    }).join("")).join("");
  }
  function makePaperOne() {
    const tasks = [
      {
        title:t("To opptak av et punkt","Two observations of a point"),
        fig:diagram("P = (1, 0), Q = (3, 2)",line(46,130,274,130)+line(69,146,69,24)+label(282,135,"x")+label(69,16,"y")+label(55,147,"0")+dot(115,130)+label(115,152,"P")+dot(207,38)+label(226,39,"Q")+line(207,47,207,130)),
        prompt:t("P ble flyttet til Q. To programmer bruker samme rotasjon 90° mot klokken og samme translasjon (3,1). A roterer først, B flytter først. Bruk x mot høyre og y opp.","P moved to Q. Two programs use the same 90° counterclockwise rotation and translation (3,1). A rotates first, B translates first. Use x right and y up."),
        parts:[t("Finn programmet som stemmer med opptaket. Vis begge kjedene.","Identify the matching program. Show both chains."),t("Forutsi hvor origo havner i dette programmet. Skriv matriseproduktet med kolonnevektorer.","Predict where this program sends the origin. Give the matrix product for column vectors.")],
        answer:[t("R(x,y) = (−y,x). A gir (1,0) → (0,1) → (3,2). B gir (1,0) → (4,1) → (−1,4). Bare A treffer Q.","R(x,y) = (−y,x). A gives (1,0) → (0,1) → (3,2). B gives (1,0) → (4,1) → (−1,4). Only A reaches Q."),t("Rotasjonen lar origo ligge. Flyttingen sender det til (3,1). Produktet er TR, siden høyre faktor virker først.","Rotation fixes the origin. Translation sends it to (3,1). The product is TR because the right factor acts first.")], ref:"transformasjoner#rekkefolge"
      },
      {
        title:t("To målinger ved kanten","Two readings at the boundary"),
        fig:diagram(t("Pikselrad fra venstre: 6, 9, 3, 0. Første celle er markert.","Pixel row from the left: 6, 9, 3, 0. The first cell is marked."),cells([[6,9,3,0]],["0:0"])),
        prompt:t("To programmer tar gjennomsnittet av tre naboverdier med sentrum i aktuell piksel. I første celle får A verdien 5 og B verdien 7. Ett program setter verdier utenfor bildet til null. Det andre gjentar nærmeste kantpiksel.","Two programs average three neighbouring values centred on the current pixel. At the first cell A reports 5 and B reports 7. One uses zeros outside the image. The other repeats the nearest edge pixel."),
        parts:[t("Hvilken randregel bruker hvert program? Vis de to summene.","Which boundary rule does each program use? Show both sums."),t("Vil målingen ved siste piksel skille programmene? Begrunn med tall.","Can a reading at the last pixel distinguish the programs? Justify numerically.")],
        answer:[t("A bruker null: (0+6+9)/3 = 5. B gjentar 6: (6+6+9)/3 = 7.","A uses zero: (0+6+9)/3 = 5. B repeats 6: (6+6+9)/3 = 7."),t("Begge gir (3+0+0)/3 = 1. Når kantpikselen er null, er gjentakelse og nullutfylling identiske der.","Both give (3+0+0)/3 = 1. When the edge pixel is zero, replication and zero padding agree there.")],ref:"filtrering#kjerne"
      },
      {
        title:t("Et feste på en dreieskive","A mount on a turntable"),
        fig:diagram(t("Rot med to barn: sensor S og lampe L.","Root with two children: sensor S and lamp L."),line(160,57,83,111)+line(160,57,237,111)+dot(160,54)+label(160,36,"R")+dot(83,111)+dot(237,111)+label(83,140,"S (2, 0)")+label(237,140,"L (0, 1)")),
        prompt:t("Rotens origo er (4,1) i verden. Dens lokale akser er rotert 90° mot klokken relativt til verden (y opp). Figuren viser barnas posisjoner i rotens koordinater.","The root origin is (4,1) in world space. Its local axes are rotated 90° counterclockwise relative to world axes (y up). The diagram gives the children's positions in root coordinates."),
        parts:[t("Finn verdensposisjonene til S og L.","Find the world positions of S and L."),t("S flyttes én enhet langs rotens positive x-akse. Gi begge nye verdensposisjoner.","Move S one unit along the root's positive x-axis. Give both new world positions.")],
        answer:[t("Roter lokal forskyvning før rotens posisjon legges til. S: (0,2)+(4,1)=(4,3). L: (−1,0)+(4,1)=(3,1).","Rotate each local offset before adding the root position. S: (0,2)+(4,1)=(4,3). L: (−1,0)+(4,1)=(3,1)."),t("Lokal +x peker opp i verden. S går til (4,4). L er søsken og beholder (3,1).","Local +x points up in world space. S moves to (4,4). L is a sibling and stays at (3,1).")],ref:"scenegrafer#hierarki"
      },
      {
        title:t("Hvilke felt hører sammen?","Which cells belong together?"),
        fig:diagram(t("Frøet er øverst til venstre. Rader: 5 5 9 / 9 6 9 / 5 9 5.","Seed at top left. Rows: 5 5 9 / 9 6 9 / 5 9 5."),cells([[5,5,9],[9,6,9],[5,9,5]],["0:0"])),
        prompt:t("Start ved frøet og godta bare verdier med avstand høyst 1 fra frøverdien. Du kan bare bevege deg gjennom godkjente felt.","Start at the seed and accept values within 1 of the seed value. Move only through accepted cells."),
        parts:[t("Marker den nåbare regionen med fire naboer. Oppgi rader og kolonner fra 1.","List reachable cells with four neighbours. Index rows and columns from 1."),t("Hvor mange nye felt kommer med hvis diagonale steg tillates? Vis en vei til hvert.","How many extra cells become reachable with diagonal steps? Show a path to each.")],
        answer:[t("Intervallet er [4,6]. Fra (1,1) kommer vi til (1,2), så til (2,2). Verdien 9 sperrer alle øvrige fire-nabosteg.","The interval is [4,6]. From (1,1) reach (1,2), then (2,2). Values of 9 block all other four-neighbour steps."),t("Fra (2,2) når ett diagonalt steg både (3,1) og (3,3), hver for seg. To nye felt gir fem totalt.","From (2,2) a single diagonal step reaches either (3,1) or (3,3). Two extra cells give five in total.")],ref:"segmentering#regionvekst"
      },
      {
        title:t("Den synlige streken","The visible stroke"),
        fig:diagram(t("A=(−2,0), B=(6,4). Vindu: [0,4] × [0,3].","A=(−2,0), B=(6,4). Window: [0,4] × [0,3]."),'<rect class="cell" x="106" y="66" width="96" height="72"/>'+line(58,138,250,42)+dot(58,138)+dot(250,42)+label(42,145,"A")+label(264,41,"B")),
        prompt:t("Pennen går rett fra A til B med konstant fart. Bare punkter i vinduet tegnes. Punkter på kanten er innenfor.","A pen moves straight from A to B at constant speed. Only points inside the window are drawn. Boundary points count as inside."),
        parts:[t("Finn første og siste tegnede punkt. Vis hvor langs segmentet de ligger.","Find the first and last drawn points. Show where they lie along the segment."),t("Hvilken andel av bevegelsestiden er pennen synlig? Forklar hva som skjer ved øvre høyre hjørne.","What fraction of the travel time is visible? Explain what happens at the upper right corner.")],
        answer:[t("P(t)=(−2+8t,4t), 0 ≤ t ≤ 1. x-grensene krever ¼ ≤ t ≤ ¾. y-grensene krever 0 ≤ t ≤ ¾. Snittet gir endepunktene (0,1) og (4,3).","P(t)=(−2+8t,4t), 0 ≤ t ≤ 1. The x bounds require ¼ ≤ t ≤ ¾; the y bounds require 0 ≤ t ≤ ¾. Their intersection gives (0,1) and (4,3)."),t("¾−¼=½ av tiden. Høyre og øvre kant treffes samtidig ved t=¾, så hjørnet gir ett utgangspunkt.","¾−¼=½ of the time. The right and upper edges are hit simultaneously at t=¾, giving one exit point.")],ref:"klipping#liang-barsky"
      },
      {
        title:t("Et mønster i måleserien","A pattern in the measurements"),
        fig:diagram(t("Fire jevnt fordelte prøver: 8, 4, 8, 4.","Four equally spaced samples: 8, 4, 8, 4."),[8,4,8,4].map((n,i)=>'<rect class="bar" x="'+(47+i*61)+'" y="'+(134-n*12)+'" width="40" height="'+n*12+'"/>'+label(67+i*61,153,"n="+i)+label(67+i*61,126-n*12,n)).join("")),
        prompt:t("Bruk en firepunkts DFT med negativ eksponent og uten normalisering i foroverretningen. Ett frekvensledd skal fjernes slik at bare konstantnivået står igjen.","Use a four-point DFT with negative exponent and no forward normalisation. Remove one frequency bin so only the constant level remains."),
        parts:[t("Finn DC-leddet og indeksen og verdien til det andre leddet som er ulik null.","Find the DC coefficient and the index and value of the other nonzero coefficient."),t("Gi de fire prøvene etter filtrering og invers transform. Forklar hvorfor gjennomsnittet bevares.","Give all four samples after filtering and inversion. Explain why the mean is preserved.")],
        answer:[t("Summen er 24. Rundt middelverdien 6 veksler signalet +2,−2. Det er k=2, med vekter +1,−1,+1,−1. X[2]=8−4+8−4=8. Like par kansellerer ved k=1 og 3.","The sum is 24. Around mean 6 the signal alternates +2,−2, corresponding to k=2 with weights +1,−1,+1,−1. X[2]=8−4+8−4=8. Equal pairs cancel at k=1 and 3."),t("Sett X[2]=0. Inversen gir 24/4=6 i alle fire posisjoner. Gjennomsnittet avhenger bare av DC, som ble beholdt.","Set X[2]=0. The inverse gives 24/4=6 at all four positions. The mean depends only on DC, which was retained.")],ref:"frekvens#spektrum"
      },
      {
        title:t("To merker i søkerbildet","Two marks in the viewfinder"),
        fig:diagram(t("Snitt i xz-planet. Øyet er O, skjermen er ved z=2. A=(x=2,z=4), B=(x=4,z=8).","Section in the xz-plane. Eye O, screen z=2. A=(x=2,z=4), B=(x=4,z=8)."),line(44,141,287,141)+label(299,145,"z")+line(44,141,44,25)+label(42,15,"x")+line(98,34,98,145)+label(96,161,"2")+dot(44,141)+label(29,151,"O")+dot(152,87)+label(152,74,"A")+dot(260,33)+label(278,32,"B")),
        prompt:t("Et hullkamera ser langs positiv z. Begge merkene har y=0. Bildet tegnes på et plan foran øyet. Merkene er ugjennomsiktige og dekker samme bildepunkt når de ligger på samme synsstråle.","A pinhole camera looks along positive z. Both marks have y=0. The image plane is in front of the eye. The marks are opaque and cover the same image point when they lie on the same ray."),
        parts:[t("Finn bildekoordinaten x for begge merkene, og avgjør hvilket merke du ser.","Find image coordinate x for each mark and decide which one is visible."),t("Øyet og skjermen flyttes sammen +1 langs verdens x-akse. Finn nye bildekoordinater relativt til skjermens sentrum.","Eye and screen move together by +1 along world x. Find the new coordinates relative to the screen centre.")],
        answer:[t("Likeformede trekanter gir x′=2x/z. A gir 2·2/4=1, B gir 2·4/8=1. A ligger nærmest og skjuler B.","Similar triangles give x′=2x/z. A gives 2·2/4=1, B gives 2·4/8=1. A is nearer and hides B."),t("I det nye kamerarommet blir x henholdsvis 1 og 3. A gir 2·1/4=0,5 og B gir 2·3/8=0,75. Det nærmeste merket forskyves mest.","In the new camera frame the x values are 1 and 3. A gives 2·1/4=0.5 and B gives 2·3/8=0.75. The nearer mark shifts farther.")],ref:"kamera#planprojeksjon"
      },
      {
        title:t("En manglende lagbeskrivelse","A missing layer specification"),
        fig:diagram(t("Inn: 7 × 7 × 3. Ut: 3 × 3 × 4. Format: høyde × bredde × kanaler.","Input: 7 × 7 × 3. Output: 3 × 3 × 4. Order: height × width × channels."),'<rect class="cell" x="22" y="40" width="92" height="92"/>'+label(68,90,"7×7×3")+line(119,86,207,86)+label(165,73,"?")+label(201,91,"›")+'<rect class="mark" x="214" y="55" width="75" height="62"/>'+label(251,91,"3×3×4")),
        prompt:t("Ett vanlig konvolusjonslag bruker 3 × 3-filtre over alle inngangskanaler, én bias per utgangskanal, ingen padding og dilatasjon 1. Steglengden er samme positive heltall langs begge akser.","A standard convolutional layer uses 3 × 3 filters spanning all input channels, one bias per output channel, no padding and dilation 1. Stride is the same positive integer on both axes."),
        parts:[t("Utled steglengden fra formene i figuren. Vis hvilke startindekser som brukes langs én akse.","Infer stride from the shapes. Show the start indices used on one axis."),t("Tell lærbare parametere. Hvis inngangen endres til 9 × 9 × 3, hva endres i utgangsform og parameterantall?","Count trainable parameters. For a 9 × 9 × 3 input, what changes in output shape and parameter count?")],
        answer:[t("Et vindu kan starte ved indeks 0 til 4. For tre plasseringer må ⌊4/s⌋+1=3. Bare s=2 passer, med start 0,2,4.","A window may start between indices 0 and 4. Three positions require ⌊4/s⌋+1=3. Only s=2 works, with starts 0,2,4."),t("Hvert filter har 3·3·3 vekter og én bias. Fire filtre gir 4·28=112. Ny siste start er 6: 0,2,4,6 gir 4 × 4 × 4. De samme 112 parameterne deles over alle plasseringene.","Each filter has 3·3·3 weights and one bias. Four filters give 4·28=112. The new final start is 6: starts 0,2,4,6 give 4 × 4 × 4. The same 112 parameters are shared across locations.")],ref:"cnn#parametere"
      }
    ];
    tasks.push(
      {
        title:t("En skrå kant gjennom en piksel","A slanted edge through a pixel"),
        fig:diagram(t("Enhetspiksel. Prøver ved x,y ∈ {¼,¾}. Kanten går fra (0,0) til (1,1).","Unit pixel. Samples at x,y ∈ {¼,¾}. The edge runs from (0,0) to (1,1)."),
          '<rect class="cell" x="96" y="20" width="128" height="128"/>'+line(96,148,224,20)+dot(128,116)+dot(192,116)+dot(128,52)+dot(192,52)+label(72,153,"(0,0)")+label(250,25,"(1,1)")),
        prompt:t("En flate dekker y ≤ x. Y peker opp, og prøver på kanten tilhører flaten. Flaten har lineær intensitet 0,8 og bakgrunnen 0,2. Hver prøve vektes likt.","A surface covers y ≤ x. Positive y points up and edge samples belong to the surface. Linear intensities are 0.8 for the surface and 0.2 for the background. Give all samples equal weight."),
        parts:[t("Tegn de fire prøvene. Merk hver som innenfor eller utenfor og beregn pikselverdien.","Sketch the four samples. Classify each one and compute the pixel value."),t("Utled verdien ved eksakt arealdekning. Hvorfor avviker svaret med fire prøver?","Derive the exact area-weighted value. Why does the four-sample result differ?"),t("Flytt kanten til y = x − 0,1. Beregn ny prøvebasert verdi og eksakt verdi. Forklar hva en animasjon av denne bevegelsen kan vise.","Move the edge to y = x − 0.1. Compute the new sampled and exact values. Explain what an animation of this motion might show.")],
        answer:[t("Begge diagonalprøvene og (¾,¼) er innenfor. (¼,¾) er utenfor. Gjennomsnittet er (3·0,8+0,2)/4=0,65.","Both diagonal samples and (¾,¼) are inside; (¼,¾) is outside. The mean is (3·0.8+0.2)/4=0.65."),t("Diagonalen deler kvadratet i to like trekanter. Eksakt verdi er ½·0,8+½·0,2=0,5. To prøvepunkter ligger akkurat på linjen, mens linjen selv har null areal.","The diagonal bisects the square. The exact value is ½·0.8+½·0.2=0.5. Two samples fall exactly on the line, although the line has zero area."),t("Bare (¾,¼) er innenfor. Prøvene gir (0,8+3·0,2)/4=0,35. Trekanten har kateter 0,9 og areal 0,405. Eksakt verdi er 0,2+0,405·0,6=0,443. Prøvesvaret hopper når kanten passerer prøver, selv om arealet endres kontinuerlig.","Only (¾,¼) is inside. Sampling gives (0.8+3·0.2)/4=0.35. The triangle has legs 0.9 and area 0.405. Exact intensity is 0.2+0.405·0.6=0.443. The sampled value jumps as the edge crosses samples even though the area changes continuously.")],ref:"rasterisering#antialiasing"
      },
      {
        title:t("Fire gråtoner på en sensor","Four grey levels on a sensor"),
        fig:diagram(t("Rader: 0 0 0 0 / 0 1 1 3. Mulige gråtoner: 0–3.","Rows: 0 0 0 0 / 0 1 1 3. Possible levels: 0–3."),cells([[0,0,0,0],[0,1,1,3]])),
        prompt:t("Kameraet koder hvert nivå r som nærmeste heltall til 3·CDF(r), der CDF er den kumulative andelen piksler til og med r. Rund halve opp. Bruk uttrykket direkte.","The camera maps each level r to the nearest integer to 3·CDF(r), where CDF is the cumulative fraction of pixels up to and including r. Round halves up and apply the expression directly."),
        parts:[t("Lag en tabell med antall, CDF og utgangskode for alle fire nivåer, også det tomme.","Tabulate counts, CDF and output codes for all four levels, including the empty level."),t("Tegn utgangsbildet og histogrammet. Kan du rekonstruere dette inngangsbildet entydig fra kodene alene? Begrunn.","Draw the output image and histogram. Can you uniquely reconstruct this input from the codes alone? Justify."),t("En ny sensor må bevare skillet mellom 1 og 3. Prøv samme regel med åtte utgangsnivåer. Regn ut kodene og forklar hva som fortsatt begrenser kontrastutjevningen.","A new sensor must preserve the distinction between 1 and 3. Try the same rule with eight output levels. Compute the codes and explain what still limits equalisation.")],
        answer:[t("Antall er (5,2,0,1). CDF er (5,7,7,8)/8. Gang med 3 og avrund: (2,3,3,3). Det tomme nivået arver forrige CDF.","Counts are (5,2,0,1), so CDF is (5,7,7,8)/8. Multiply by 3 and round to (2,3,3,3). The empty level inherits the previous CDF."),t("Radene blir 2 2 2 2 / 2 3 3 3. Histogrammet er (0,0,5,3). Både opprinnelig 1 og 3 ble kodet som 3. Selv om antall er kjent, kan innbyrdes plassering ikke gjenfinnes.","The rows become 2 2 2 2 / 2 3 3 3. The histogram is (0,0,5,3). Original levels 1 and 3 both map to 3. Even known counts cannot recover their locations."),t("Gang CDF med 7: (35,49,49,56)/8 gir kodene (4,6,6,7). Nivå 1 og 3 kan nå skilles. Alle fem nullpiksler får fortsatt én felles kode, så fordelingen kan ikke bli jevn over åtte nivåer.","Multiply CDF by 7: (35,49,49,56)/8 rounds to (4,6,6,7). Levels 1 and 3 are now distinct. All five zero pixels still share one code, preventing a uniform distribution across eight levels.")],ref:"intensitet#histogram"
      },
      {
        title:t("En høylysstripe på en overflate","A highlight on a surface"),
        fig:diagram(t("Retninger fra treffpunktet i xz-planet: N=(0,1), L=(0,6;0,8), V=(0,1).","Directions from the surface in the xz-plane: N=(0,1), L=(0.6,0.8), V=(0,1)."),line(55,136,267,136)+line(158,136,158,38)+label(158,25,"N, V")+line(158,136,217,57)+label(232,51,"L")),
        prompt:t("Bruk Phongs refleksjonsmodell med enhetsvektorer, ingen avstandsdemping, konstant ambientbidrag 0,10, diffus faktor 0,50, speilfaktor 0,25 og eksponent 2. Lysstyrken er 1.","Use the Phong reflection model with unit vectors, no attenuation, constant ambient contribution 0.10, diffuse factor 0.50, specular factor 0.25 and exponent 2. Light intensity is 1."),
        parts:[t("Utled refleksjonsretningen R fra N og L. Kontroller lengde og fortegn mot figuren.","Derive reflection direction R from N and L. Check its length and signs against the diagram."),t("Beregn hvert intensitetsbidrag og summen. Hvordan endres summen når observatøren flyttes slik at V=R?","Compute each intensity contribution and the sum. How does the sum change if the viewer moves to V=R?"),t("Øk eksponenten til 8. Regn ut forskjellen mellom de samme to observatørene. Forklar hvordan høylysstripen endres.","Raise the exponent to 8. Compute the difference between the same two views. Explain how the highlight changes.")],
        answer:[t("N·L=0,8. R=2(N·L)N−L=(−0,6;0,8). Lengden er √(0,36+0,64)=1. R og L ligger på hver sin side av normalen.","N·L=0.8. R=2(N·L)N−L=(−0.6,0.8). Its length is √(0.36+0.64)=1. R and L are on opposite sides of the normal."),t("Ambient gir 0,10, diffus gir 0,50·0,8=0,40 og speil gir 0,25·0,8²=0,16. Summen er 0,66. Med V=R er R·V=1 og summen 0,75. Bare speilleddet endres.","Ambient is 0.10, diffuse is 0.50·0.8=0.40, specular is 0.25·0.8²=0.16. Total 0.66. At V=R the dot product is 1 and the total is 0.75. Only the specular term changes."),t("Første sum blir 0,5+0,25·0,8⁸ ≈ 0,542. Toppen blir 0,75. Forskjellen er ≈ 0,208 mot 0,09 før. Høylyset blir smalere fordi retninger utenfor toppen dempes mer.","First total: 0.5+0.25·0.8⁸ ≈ 0.542. Peak: 0.75. The gap grows from 0.09 to about 0.208. The highlight narrows because off-peak directions are attenuated more.")],ref:"lys#phong"
      },
      {
        title:t("To regioner konkurrerer om vekten","Two regions compete for weight"),
        fig:diagram(t("Nøkkel A=(1,0) med verdi 2. Nøkkel B=(0,1) med verdi 8.","Key A=(1,0) with value 2. Key B=(0,1) with value 8."),dot(160,130)+line(160,130,254,130)+label(260,153,"A")+line(160,130,160,39)+label(160,27,"B")),
        prompt:t("Ett oppmerksomhetshode bruker skalerte skalarprodukter med nøkkeldimensjon 2. Query er q=(√2·ln 3, 0). Normaliser over nøklene med softmax. Verdiene i figuren er skalarer.","One attention head uses scaled dot products with key dimension 2. Its query is q=(√2·ln 3, 0). Normalise across keys with softmax. Values in the diagram are scalars."),
        parts:[t("Beregn skårene før og etter skalering, vektene og utgangen. Kontroller størrelsesordenen til svaret.","Compute the raw and scaled scores, weights and output. Check that the magnitude makes sense."),t("En tredje region får nøyaktig samme nøkkel og verdi som B. Beregn alle tre vektene og ny utgang. Forklar endringen selv om q er uendret.","A third region has exactly B’s key and value. Compute all three weights and the new output. Explain the change despite the unchanged q."),t("Behold de tre regionene. Velg q=(u,0) slik at A får halvparten av totalvekten. Utled u og kontroller utgangen.","Keep all three regions. Choose q=(u,0) so that A receives half the total weight. Derive u and verify the output.")],
        answer:[t("Rå skårer er (√2·ln 3,0). Divisjon med √2 gir (ln 3,0), med eksponentialer (3,1). Vektene (¾,¼) gir ¾·2+¼·8=3,5, nærmest 2.","Raw scores (√2·ln 3,0) become (ln 3,0) after division by √2. Exponentials (3,1) give weights (¾,¼), hence ¾·2+¼·8=3.5, closer to 2."),t("Eksponentialene er (3,1,1). Vektene (3/5,1/5,1/5) gir (6+8+8)/5=4,4. Den ekstra nøkkelen endrer nevneren og de to like verdiene får til sammen større vekt.","Exponentials (3,1,1) give weights (3/5,1/5,1/5) and output (6+8+8)/5=4.4. The extra key changes the denominator, increasing the combined weight of the equal values."),t("Sett a=exp(u/√2). Kravet a/(a+2)=½ gir a=2 og u=√2·ln 2. Vektene blir (½,¼,¼). Utgangen er 1+2+2=5.","Let a=exp(u/√2). The condition a/(a+2)=½ gives a=2 and u=√2·ln 2. Weights (½,¼,¼) yield 1+2+2=5.")],ref:"transformer#oppmerksomhet"
      }
    );
    return tasks;
  }
  const params = new URLSearchParams(location.search);
  const paper = params.get("sett") === "2" ? 2 : 1;
  const solutions = params.get("vis") === "losninger";
  const tasks = paper === 2 ? makeMockPaperTwo({t,diagram,cells,line,label,dot}) : makePaperOne();
  const view = document.getElementById("sideinnhold");
  const question = t("Oppgave","Question");
  const language = new URLSearchParams(location.search).get("lang");
  const languageParam = ["en","nb"].includes(language) ? "&amp;lang="+language : "";
  const paperLink = (number, answers=false) => "proveeksamen.html?sett="+number+languageParam+(answers?"&amp;vis=losninger":"");
  const paperName = t("Sett ","Paper ")+paper;
  const solutionTitle = t("Fasit og løsningsforslag","Answer key and worked solutions");
  const navigation = '<nav class="mock-nav" aria-label="'+t("Velg prøveeksamen","Choose a mock exam")+'">'+[1,2].map(number =>
    '<a class="paper-link" href="'+paperLink(number)+'"'+(number===paper && !solutions?' aria-current="page"':'')+'>'+t("Sett ","Paper ")+number+'</a>'
  ).join("")+'<a class="paper-link" href="'+paperLink(paper,true)+'"'+(solutions?' aria-current="page"':'')+'>'+solutionTitle+'</a></nav>';
  if (solutions) {
    view.innerHTML='<header class="mock-intro"><p class="eyebrow">'+paperName+'</p><h1>'+solutionTitle+'</h1><p>'+t("Egne løsningsforslag til prøveeksamenen. Hvert delsvar viser fremgangsmåten og resultatet.","These are our worked solutions to the mock paper. Each part shows both the method and the result.")+'</p></header>'+navigation+
      tasks.map((q,i)=>'<section class="mock-card" id="q'+(i+1)+'"><header><span class="eyebrow">'+question+' '+(i+1)+'</span><h2>'+q.title+'</h2></header><div class="mock-body">'+q.fig+'<div><p>'+q.prompt+'</p><ol type="a">'+q.parts.map((part,j)=>'<li><strong>'+part+'</strong><p>'+q.answer[j]+'</p></li>').join("")+'</ol></div></div><a href="'+paperLink(paper)+'#q'+(i+1)+'">'+t("Til oppgaven","Back to question")+'</a></section>').join("");
    return;
  }
  view.innerHTML = '<header class="mock-intro"><p class="eyebrow">TDT4195 · '+t("Eget øvingssett","Original practice paper")+' · '+paperName+'</p><h1>'+t("Prøveeksamen","Mock exam")+'</h1><p>'+t("Velg metode selv og vis mellomregning. Skriv i feltene eller bruk papir. Etter siste oppgave kan du åpne løsningsforslagene og vurdere hvert delsvar.","Choose your method and show your working. Write in the answer fields or on paper. After the last question you can reveal the worked solutions and assess each part.")+'</p><p class="mock-meta">'+t("12 oppgaver · 80 øvingspoeng · 2 timer","12 questions · 80 practice points · 2 hours")+'</p><p>'+t("Sett av 56 minutter til oppgave 1–8, 56 minutter til fordypningsoppgavene 9–12 og 8 minutter til å kontrollere besvarelsen før du åpner løsningene.","Allow 56 minutes for questions 1–8, 56 minutes for the extended questions 9–12 and 8 minutes to check your work before revealing the solutions.")+'</p></header>'+navigation+
    '<nav class="mock-nav" aria-label="'+t("Hopp til oppgave","Jump to question")+'">'+tasks.map((_,i)=>'<a aria-label="'+question+' '+(i+1)+'" href="#q'+(i+1)+'">'+(i+1)+'</a>').join("")+'</nav>'+
    tasks.map((q,i)=>{
      const n=i+1;
      const extended=q.parts.length===3;
      const points=extended ? [3,3,4] : [3,2];
      const [chapter,anchor]=q.ref.split("#");
      return '<section class="mock-card" id="q'+n+'"><header><span class="eyebrow">'+question+' '+n+' / '+tasks.length+' · '+(extended?14:7)+' min</span><h2>'+q.title+'</h2></header><div class="mock-body">'+q.fig+'<div><p>'+q.prompt+'</p><ol type="a">'+q.parts.map((p,j)=>'<li>'+p+' <small>('+points[j]+' p)</small></li>').join("")+'</ol></div></div>'+
        '<label for="draft'+n+'">'+t("Din besvarelse","Your answer")+'</label><textarea rows="3" id="draft'+n+'"></textarea>'+
        '<details class="mock-solution" hidden><summary>'+t("Se løsningsforslag","Show worked solution")+'</summary><ol type="a">'+q.answer.map(a=>'<li>'+a+'</li>').join("")+'</ol><a href="tema.html?k='+chapter+languageParam+'#'+anchor+'">'+t("Les fagforklaringen","Review the lesson")+'</a></details></section>';
    }).join("")+
    '<section class="mock-review"><h2>'+t("Gjennomgang","Review your paper")+'</h2><p>'+t("Maksimal poengsum står ved hvert delspørsmål. Bruk løsningsforslaget til å kontrollere både metode og resultat.","The maximum score is shown beside each part. Use the worked solution to check both method and result.")+'</p><button type="button" class="button primary" id="review">'+t("Vis løsningsforslagene","Reveal worked solutions")+'</button></section>';
  const key = "visdat.mock.paper"+paper+".drafts";
  const drafts = [...view.querySelectorAll("textarea")];
  try {
    const saved = JSON.parse(sessionStorage.getItem(key));
    drafts.forEach((field,i)=>{ if(typeof saved?.[i]==="string") field.value=saved[i]; });
  } catch {}
  view.addEventListener("input",e=>{
    if(e.target.tagName==="TEXTAREA") {
      try {sessionStorage.setItem(key,JSON.stringify(drafts.map(f=>f.value)));} catch {}
    }
  });
  const review = document.getElementById("review");
  function setReview(active) {
    view.querySelectorAll(".mock-solution").forEach(el=>{el.hidden=!active; if(!active)el.open=false;});
    review.setAttribute("aria-pressed",String(active));
    review.textContent=active?t("Tilbake til besvarelsen","Return to attempt"):t("Vis løsningsforslagene","Reveal worked solutions");
  }
  let reviewing=false;
  try {reviewing=sessionStorage.getItem(key+".review")==="true";} catch {}
  setReview(reviewing);
  review.onclick=()=>{
    reviewing=!reviewing;
    try {sessionStorage.setItem(key+".review",String(reviewing));} catch {}
    setReview(reviewing);
    if(reviewing) {
      const first=view.querySelector(".mock-solution");
      first.open=true;
      first.querySelector("summary").focus();
    }
  };
})();
