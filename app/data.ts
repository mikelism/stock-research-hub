export const ranks = {
  cyber: { gemini: ["PANW", "RBRK", "CRWD"], astra: ["FTNT", "PANW", "RBRK"] },
  broad: { gemini: ["TSM", "GEV", "MELI"], astra: ["NVDA", "ETN", "SOFI"] },
};
export const threads = {
  cyber: {
    gemini: "60cf6e9a-08e3-4b9b-9335-000180718d2d",
    astra: "f6a68917-b989-4b63-9828-d313d010ff9a",
  },
  broad: {
    gemini: "fbe45b28-7da8-453a-83d3-c622a4be570c",
    astra: "f636e1b9-806c-4a9b-ae13-5429ec8d5ab4",
  },
};
export const models = ["gemini", "astra"] as const;
export type Model = (typeof models)[number];
export const sectors = [
  "Cybersikkerhet|Cybersecurity",
  "Halvledere|Semiconductors",
  "Kraftinfrastruktur|Power infrastructure",
  "Helse|Healthcare",
  "Netthandel|E-commerce",
  "Romfart|Aerospace",
  "Digitalbank|Digital banking",
  "Samfunnssikkerhet|Public safety",
  "Betaling|Payments",
];
// Close or estimate, Gemini approximation for disputed closes, quarterly growth, model-specific caps and multiples, Astra TTM revenue and EPS growth.
const metrics = `PANW|Palo Alto Networks|0|C|465.99|455–460|39|≈376B||≈105× F / ≈25–26× S27|≈109× A27||www.paloaltonetworks.com/company/press/2026/palo-alto-networks-reports-fiscal-first-quarter-2027-financial-results
RBRK|Rubrik|0|H|119.68|104|32|≈21–22B||≈13–14× EV/F|≈16× S27||ir.rubrik.com/news-events/press-releases/news-details/2026/Rubrik-Reports-Third-Quarter-Fiscal-Year-2027-Financial-Results/default.aspx
FTNT|Fortinet|0|C|179.48|178–179|20|≈130B||≈46–52× F / ≈13.5–15.7× EV/S|≈50× A26||www.sec.gov/Archives/edgar/data/1262039/000126203926000024/ftntq3-2026ex991.htm
CRWD|CrowdStrike|0|C|241.10|225–235|28|≈242B||≈150+× F / ≈41–42.5× EV/S|≈188× A27||ir.crowdstrike.com/news-releases/news-release-details/crowdstrike-reports-third-quarter-fiscal-year-2027-financial
LLY|Eli Lilly|3|C|1325.00||39|≈1.25T|1.18T|30.6× F / 14.7× P/S|43.0× P/E|45.5 / 50.7|investor.lilly.com/news-releases/news-release-details/lilly-reports-third-quarter-2026-financial-results-raises-full
SOFI|SoFi Technologies|6|H|12.61||44|≈16.3B|16.4B|20.4× F / 3.3× P/S|23.2× P/E|42.4 / 0.5|investors.sofi.com/financials/quarterly-results/
RKLB|Rocket Lab|5|H|56.75||73|≈34–36B|35.9B|40.9× P/S|≈40.7× P/S|59.0 / —|investors.rocketlabcorp.com/news-releases/news-release-details/rocket-lab-announces-third-quarter-2026-financial-results-posts
NET|Cloudflare|0|C|345–348||39.2|≈124B||≈41× S26|||finnhub.io/
NTSK|Netskope|0|H|35–36||27|≈15B||≈16.5× S27|||finnhub.io/
SAIL|SailPoint|0|H|23–24||17|≈14B||≈10–11× EV/S27|||finnhub.io/
OKTA|Okta|0|C|212.77||12||||≈53× A27||ir.okta.com/news-and-events/news-releases/news-details/2026/Okta-Announces-Third-Quarter-Fiscal-Year-2027-Financial-Results/default.aspx
S|SentinelOne|0|H|32.06||22|≈11B|||≈10× S27||investors.sentinelone.com/financial-info/quarterly-results/default.aspx
TSM|Taiwan Semiconductor|1|C|357.07||41|≈1.75–1.85T||18.9× F / 10.5× P/S|||www.sec.gov/edgar/browse/?CIK=0001046179
GEV|GE Vernova|2|C|805.20||27|≈213B||33.0× F / 4.2× P/S|||www.gevernova.com/investors
MELI|MercadoLibre|4|C|1445.32||45|≈73.3B||30.5× F / 1.8× P/S|||investor.mercadolibre.com/
AXON|Axon Enterprise|7|H|414.61||28|≈33.7B||42.6× F / 9.3× P/S|||investor.axon.com/
ALNY|Alnylam Pharmaceuticals|3|H|171.22||52|≈22.9B||25.6× F / 4.4× P/S|||investors.alnylam.com/
NVDA|NVIDIA|1|C|137.77||103||3.32T||14.8× P/E|93.3 / 130.4|nvidianews.nvidia.com/news/nvidia-announces-financial-results-for-third-quarter-fiscal-2027
ETN|Eaton|2|C|331.68||28||128.9B||33.1× P/E|20.1 / 0.2|www.eaton.com/us/en-us/company/news-insights/news-releases/2026/eaton-reports-record-third-quarter-2026-results.html
V|Visa|8|C|423.64||13||798.5B||34.7× P/E|14.8 / 21.1|www.sec.gov/Archives/edgar/data/1403161/000140316126000126/q42026earningsrelease.htm`;
// Gemini thesis, Astra thesis, moat, catalysts, valuation, risks. Each field pairs Bokmål and English.
const notes = `PANW;CyberArk gir Palo Alto et forsprang når bedrifter samler sikkerhetskjøpene.|CyberArk gives Palo Alto a head start as buyers consolidate security spending.;Flere produkter per kunde kan drive veksten, men oppkjøp forklarer også deler av løftet.|Selling more products per customer can sustain growth, though acquisitions explain part of the jump.;Nettverk, sky og identitet i samme system gjør leverandørbytte kostbart.|Combining network, cloud and identity protection raises switching costs.;Clutch kan sikre maskinidentiteter, mens XSIAM automatiserer hendelseshåndtering.|Clutch can secure machine identities while XSIAM automates incident response.;Lavere salgsmultippel enn CrowdStrike, men høy pris på justert resultat.|Sales trade at a discount to CrowdStrike, yet adjusted earnings carry a premium.;Integrasjon og utvanning kan svekke resultatet per aksje.|Integration costs and dilution could erode per-share earnings.
RBRK;Beskyttelse av data som KI bruker, utvider markedet for sikkerhetskopiering.|Protecting data used by AI expands the backup market.;Behovet for gjenoppretting består uansett hvem som vinner kampen om endepunktene.|Recovery remains essential whoever wins endpoint security.;Sikkerhetskopier som ikke kan endres, er tett integrert i kundenes drift.|Immutable backups are embedded in customer operations.;Gjenoppretting av identiteter og reversering av feil fra KI-agenter kan øke abonnementssalget.|Identity recovery and undoing AI agent errors could lift subscriptions.;Gemini bruker selskapsverdi, Astra anslått egenkapitalverdi. Multiplene har ulikt grunnlag.|Gemini uses enterprise value and Astra estimated equity value. Their multiples differ in scope.;Aksjebasert lønn gir utvanning, og Cohesity presser prisene.|Equity pay dilutes holders and Cohesity puts pressure on pricing.
FTNT;Egne brikker gjør Fortinet konkurransedyktig når kundene bytter brannmur.|Custom chips give Fortinet an edge in firewall replacements.;Høy driftsmargin gir en buffer hvis markedet priser teknologiaksjer lavere.|Strong operating margins offer a cushion if technology valuations fall.;FortiGate kombinerer spesialprosessorer med løpende abonnementer.|FortiGate pairs dedicated processors with recurring subscriptions.;Nye brannmurer kan gi senere tjenestesalg. Industri og datasentre trenger sikrere nettverk.|New firewalls can lead to service sales as factories and data centers secure networks.;Lavere resultatmultippel enn flere store konkurrenter, men fortsatt høye forventninger.|The earnings multiple trails several large peers but expectations remain high.;Ujevne maskinvarekjøp og økte investeringer kan tynge kontantstrømmen.|Uneven hardware orders and rising investment may weigh on cash flow.
CRWD;Vekst i nye abonnementer styrker Falcon også uten Zscaler.|New subscription momentum strengthens Falcon even without Zscaler.;Mer bruk av Falcon-moduler gir vekst, men prisen krever svært god gjennomføring.|Wider Falcon adoption drives growth, but the price demands exceptional execution.;Data fra mange endepunkter forbedrer trusselvarslingen for alle kunder.|Endpoint telemetry improves threat detection across customers.;Charlotte AI kan automatisere analyse. Det foreslåtte Zscaler-kjøpet kan koble nettverk og endepunkter.|Charlotte AI could automate analysis. The proposed Zscaler deal could link networks and endpoints.;Begge resultatanslagene gir høy prising etter aksjesplitten.|Both earnings estimates imply a steep premium after the split.;Myndigheter kan stanse oppkjøpet. Driftsavbrudd kan svekke tilliten.|Regulators could block the deal. Outages could damage trust.
LLY;Tabletter kan nå flere pasienter og forenkle distribusjonen internasjonalt.|Oral treatments could reach more patients and simplify global distribution.;Bredere forsikringsdekning kan forlenge veksten i behandling av fedme.|Broader insurance coverage could extend growth in obesity care.;Patenter, klinisk erfaring og stor produksjonskapasitet beskytter posisjonen.|Patents, clinical experience and production scale defend its position.;Lansering av Foundayo og planlagt søknad for retatrutid kan utvide tilbudet.|Foundayo launches and a planned retatrutide submission could broaden the portfolio.;Lavere forventet P/E enn historisk P/E forutsetter videre resultatvekst.|A lower forward than trailing P/E assumes continued earnings growth.;Prispress fra betalere og bivirkninger kan begrense salget.|Payer pressure and side effects could limit sales.
SOFI;Lån formidlet for andre kan gi gebyrvekst med lavere kapitalbehov.|Partner lending can grow fees with less capital.;Medlemsveksten må gi bedre inntjening per aksje. Hittil har resultatet per aksje knapt vokst på tolvmånedersbasis.|Member gains must translate into per-share profits. Trailing EPS has barely grown.;Banklisensen gir tilgang til innskudd og flere produkter per kunde.|A banking charter enables deposit funding and cross-selling.;Galileo kan ta seg opp, og flere tjenester kan spre faste kostnader over større inntekter.|Galileo could recover and more services could spread fixed costs over higher sales.;Begge anslår rundt 14× ledelsens resultatmål for 2027.|Both estimate about 14× management’s 2027 earnings target.;Mislighold av forbrukslån og dyrere finansiering kan velte prognosen.|Consumer defaults and higher funding costs could derail guidance.
RKLB;Iridium tilfører løpende inntekter fra satellittdrift og kan bedre lønnsomheten.|Iridium adds recurring satellite revenue and could improve profitability.;Ordreboken gir vekstmuligheter, men finansiering og gjennomføring er avgjørende.|The backlog supports growth, but financing and execution are critical.;Erfaring med oppskyting, produksjon og offentlige kontrakter gir høye etableringshindre.|Launch experience, manufacturing and government contracts create barriers to entry.;Første Neutron-ferd og hyppigere Electron-oppskytinger kan åpne nye markeder.|Neutron’s debut and more frequent Electron launches could open new markets.;Begge salgsmultiplene utelater Iridiums inntekter. Aksjetallet kan være utdatert. Selskapet går med underskudd.|Both sales multiples exclude Iridium revenue. Share counts may lag the deal. Earnings are negative.;Mislykkede oppskytinger, gjeld og konkurranse fra SpaceX kan kreve ny kapital.|Launch failures, debt and SpaceX competition could force new fundraising.
NET;En stor KI-kontrakt kan gjøre datakraft til en viktig inntektskilde.|A major AI contract could make computing capacity a significant revenue stream.;;Det globale nettverket behandler og sikrer trafikk nær brukerne.|Its global network processes and secures traffic close to users.;Økt prosessorkapasitet for KI-agenter og overgang til kvantesikker kryptering kan løfte etterspørselen.|More CPU capacity for AI agents and migration to quantum-safe encryption could lift demand.;Den høye salgsmultippelen krever rask vekst også etter kontraktsstart.|The high sales multiple requires rapid growth beyond the initial rollout.;Store maskinvarekjøp og avhengighet av én kunde kan svekke marginene.|Hardware spending and reliance on one customer could erode margins.
NTSK;Kunder som vil unngå leverandørbinding etter Zscaler-avtalen, kan velge Netskope.|Buyers wary of lock-in after the Zscaler announcement may choose Netskope.;;NewEdge kontrollerer sensitive data på vei til skytjenester.|NewEdge inspects sensitive data moving to cloud services.;Kontroll med uautorisert KI-bruk kan øke salget av Skylight AI.|Demand to monitor unauthorized AI use could boost Skylight AI sales.;Svak fri kontantstrøm gir liten støtte til dagens salgsmultippel.|Thin free cash flow offers little support for the sales multiple.;Palo Alto og Cloudflare kan pakke tilsvarende funksjoner inn i større avtaler.|Palo Alto and Cloudflare can bundle similar features into larger contracts.
SAIL;SailPoint er blant få uavhengige aktører innen identitetsstyring etter salget av CyberArk.|SailPoint is one of few independent identity governance providers after the CyberArk sale.;;Regler for datatilgang omfatter både ansatte og programvareagenter.|Access policies cover employees and software agents alike.;Overgang til skyabonnementer og flere KI-identiteter kan øke gjentakende inntekter.|Cloud subscriptions and more AI identities could increase recurring sales.;Salgsmultippelen ligger over historisk median til tross for underskudd.|The sales multiple exceeds its historical median despite losses.;Microsoft Entra og Okta konkurrerer om de samme budsjettene.|Microsoft Entra and Okta compete for the same budgets.
OKTA;;Nye identitetsprodukter må få fart på veksten før en høyere prising kan forsvares.|New identity products must accelerate growth to justify a higher valuation.;Auth0 og et bredt nett av integrasjoner gjør Okta sentral i innloggingen.|Auth0 and extensive integrations embed Okta in sign-in workflows.;Passordfri innlogging og tilgangskontroll for KI-agenter kan øke salget.|Passwordless login and AI agent permissions could expand sales.;Prisen på justert resultat gir lite rom for svakere vekst.|The adjusted earnings multiple leaves little room for slower growth.;Microsoft kan distribuere Entra gjennom eksisterende avtaler.|Microsoft can distribute Entra through existing contracts.
S;;Automatisk håndtering av angrep kan tiltrekke kunder som ønsker et alternativ til CrowdStrike.|Automated response could attract customers seeking an alternative to CrowdStrike.;Singularity kobler endepunktdata med automatisk opprydding.|Singularity links endpoint data to automated remediation.;Purple AI og sikkerhetsanalyse i skyen kan øke omsetningen per kunde.|Purple AI and cloud analytics could increase revenue per customer.;Astra bruker forventet omsetning fordi driften fortsatt går med underskudd.|Astra uses guided sales because operating losses persist.;Mindre distribusjonskraft kan gjøre kundeveksten kostbar.|A smaller distribution network could make customer acquisition expensive.
TSM;TSMC kan vinne uansett hvilken brikkedesigner som leder KI-markedet.|TSMC can benefit regardless of which designer leads in AI.;;Avansert produksjon og CoWoS-pakking er vanskelig å kopiere.|Advanced fabrication and CoWoS packaging are difficult to replicate.;Mer N2-kapasitet og oppstart av A16 kan møte behovet for nye akseleratorer.|More N2 capacity and the A16 ramp could meet demand for new accelerators.;Gemini ser en rabatt mot andre KI-selskaper målt på forventet resultat.|Gemini sees a forward earnings discount to AI peers.;Spenning i Taiwanstredet og dyrere fabrikker utenlands kan presse marginene.|Taiwan Strait tensions and costlier overseas plants could pressure margins.
GEV;Kraftmangel ved datasentre gir langsiktig etterspørsel etter turbiner og nettutstyr.|Data center power shortages support lasting demand for turbines and grid equipment.;;En stor installert turbinpark gir langsiktige serviceavtaler.|A large installed turbine base supports long service contracts.;Leveranser fra ordreboken og det planlagte Trench-kjøpet kan øke nettsalget.|Backlog deliveries and the proposed Trench deal could expand grid sales.;Skatteeffekter får historisk P/E til å se uvanlig lav ut.|Tax effects make trailing P/E look unusually low.;Mangel på deler og fagfolk kan forsinke leveranser.|Parts and labor shortages could delay deliveries.
MELI;Investeringer i lager og frakt skjuler potensialet for bedre marginer.|Warehouse and shipping investments obscure potential margin recovery.;;Handel, logistikk og Mercado Pago forsterker hverandre i Latin-Amerika.|Commerce, logistics and Mercado Pago reinforce each other in Latin America.;Mer reklamesalg og lavere lagerinvesteringer kan løfte lønnsomheten.|More advertising and lower warehouse spending could lift profitability.;Lav pris i forhold til salg er mest interessant hvis marginene tar seg opp.|The low price-to-sales ratio is most compelling if margins rebound.;Fraktsubsidier, valutasvingninger og utlånstap kan forsinke bedringen.|Shipping subsidies, currency swings and credit losses could delay recovery.
AXON;Politiets bruk av kroppskameraer gir Axon en salgskanal for KI og droner.|Police body cameras give Axon a channel for AI and drone sales.;;Evidence.com knytter utstyret tett til politiets bevisbehandling.|Evidence.com connects devices directly to police evidence workflows.;Nye kameraer og utsatte Dedrone-kontrakter kan løfte inntektene.|Camera upgrades and deferred Dedrone contracts could lift sales.;Høy forventet P/E krever fortsatt sterk vekst i programvare.|A high forward P/E needs sustained software growth.;Personvernkrav og ujevne offentlige innkjøp gir usikkerhet.|Privacy rules and irregular public orders create uncertainty.
ALNY;Videre bruk av Amvuttra ved hjertesykdom kan gi vekst etter den første etterspørselsbølgen.|Wider cardiac use of Amvuttra could sustain growth after initial demand eases.;;Erfaring med å bringe RNAi-legemidler til markedet gir et forsprang.|Experience commercializing RNAi drugs provides a lead.;Studier av nucresiran og brezosiran kan utvide behandlingstilbudet.|Trials of nucresiran and brezosiran could expand treatment options.;En engangseffekt på skatt gjør historisk P/E misvisende lav.|A one-time tax benefit makes trailing P/E misleadingly low.;Avhengighet av Amvuttra gjør selskapet sårbart for konkurrerende tabletter.|Reliance on Amvuttra leaves it vulnerable to oral competitors.
NVDA;;Sterk resultatvekst og lav historisk P/E gjør varigheten av KI-investeringene til nøkkelspørsmålet.|Rapid earnings growth and low trailing P/E put the durability of AI spending in focus.;CUDA, grafikkprosessorer og nettverk gjør plattformbytte dyrt.|CUDA, GPUs and networking make switching platforms costly.;Vera Rubin og økt bruk av KI-agenter kan øke etterspørselen etter regnekraft.|Vera Rubin and AI agent adoption could raise computing demand.;Dagens inntjening kan ligge nær en syklisk topp.|Current profits could be near a cyclical peak.;Egne brikker hos skyleverandørene og eksportkontroll kan begrense salget.|Cloud providers’ custom chips and export controls could limit sales.
ETN;;Eaton leverer strømfordeling til datasentre uansett hvem som vinner brikkemarkedet.|Eaton supplies data center power distribution regardless of who leads in chips.;Sertifiseringer og etablerte salgskanaler beskytter markedsposisjonen.|Certifications and established distribution protect market share.;Nettmodernisering og økt kapasitet kan gjøre ordreboken om til salg.|Grid upgrades and extra capacity could convert orders into sales.;Justert resultatprognose for 2026 tilsvarer rundt 24,1×, under historisk P/E.|Adjusted 2026 guidance implies about 24.1×, below trailing P/E.;Forsinkede nettilkoblinger og produksjonskostnader kan bremse resultatveksten.|Grid connection delays and manufacturing costs could slow earnings growth.
V;;Visa tjener på betalingsvolum mens bankene tar mesteparten av kredittrisikoen.|Visa earns transaction fees while banks bear most credit risk.;Flere brukersteder gjør kortene mer attraktive for både kunder og banker.|Wider merchant acceptance attracts cardholders and banks.;Flere utenlandsbetalinger og salg av svindelvern kan øke gebyrinntektene.|Cross-border payments and fraud prevention could increase fees.;Resultatmultippelen er høy sett opp mot veksttakten.|The earnings multiple is high relative to growth.;Gebyrregulering og direkte bankbetalinger kan svekke prisingsmakten.|Fee regulation and direct bank transfers could weaken pricing power.`;
export function pair(raw: string) {
  const [nb, en] = raw.split("|");
  return { nb, en };
}
export const stocks = metrics.split("\n").map((line) => {
  const [
    id,
    name,
    sector,
    bucket,
    price,
    estimate,
    growth,
    gCap,
    aCap,
    gVal,
    aVal,
    ttm,
    url,
  ] = line.split("|");
  const [, g, a, moat, catalysts, valuation, risks] = notes
    .split("\n")
    .find((x) => x.startsWith(id + ";"))!
    .split(";");
  const round: keyof typeof ranks = sector === "0" ? "cyber" : "broad";
  const analysis = { gemini: g ? pair(g) : null, astra: a ? pair(a) : null };
  return {
    id,
    name,
    sector,
    bucket,
    price,
    estimate,
    growth,
    cap: { gemini: gCap, astra: aCap },
    multiple: { gemini: gVal, astra: aVal },
    ttm,
    url,
    round,
    analysis,
    both: !!(g && a),
    top: models.some((m) => ranks[round][m].includes(id)),
    moat: pair(moat),
    catalysts: pair(catalysts),
    valuation: pair(valuation),
    risks: pair(risks),
  };
});
export type Stock = (typeof stocks)[number];
