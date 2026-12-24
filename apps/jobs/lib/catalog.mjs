// Stable product task IDs, not occupational licensing determinations.
// Occupational-family reference: BLS OOH Construction & Extraction.
// Task labels/aliases are authored for CRDP's residential workflow.
const groups = [
['carpentry','Carpentry & millwork','Carpintería y ebanistería',[
['framing','Framing','Estructuras de madera','framer,rough carpentry,wood studs,entramado'],
['finish-trim','Finish & trim carpentry','Acabados de carpintería','baseboards,crown molding,trim,zoclos,molduras'],
['cabinet-install','Cabinet installation','Instalación de gabinetes','cabinetry,cabinet installer,kitchen cabinets,armarios,cocina'],
['cabinet-repair','Cabinet repair','Reparación de gabinetes','adjust hinges,drawer repair,bisagras,cajones'],
['door-install','Door installation','Instalación de puertas','door installer,interior doors,puerta'],
['door-repair','Door repair & adjustment','Reparación y ajuste de puertas','hinges,latch,door jamb,puertas,bisagras'],
['window-install','Window installation','Instalación de ventanas','window fitter,ventanas'],
['stairs-rail','Stairs & wood railings','Escaleras y barandales de madera','staircase,banister,escaleras,pasamanos'],
['deck-wood','Wood decking','Terrazas de madera','deck installation,porche,deck'],
['shelving','Shelving & closets','Estantes y clósets','closet organizer,repisas,armario']
]],
['drywall','Drywall & plaster','Paneles de yeso y enlucido',[
['drywall-hang','Drywall installation','Instalación de paneles de yeso','sheetrock,wallboard,drywall,tablaroca,panel yeso'],
['drywall-tape','Taping & mudding','Encintado y empastado','tape bed,mud,taper,pasta,cinta'],
['drywall-repair','Drywall patch & repair','Resane de paneles de yeso','patch holes,wall patch,resanar'],
['texture','Wall & ceiling texture','Textura de muros y techos','orange peel,knockdown,texturizado'],
['plaster','Interior plaster','Enlucido interior','plastering,yesero,enyesado'],
['ceilings','Ceiling grid & tiles','Retícula y paneles de techo','drop ceiling,acoustic tile,plafón']
]],
['paint','Painting & coatings','Pintura y recubrimientos',[
['interior-paint','Interior painting','Pintura interior','painter,interior paint,pintor'],
['exterior-paint','Exterior painting','Pintura exterior','exterior paint,house painter,pintor exterior'],
['paint-prep','Surface preparation','Preparación de superficies','sanding,masking,primer,lijar,preparar'],
['cabinet-paint','Cabinet refinishing','Acabado y pintura de gabinetes','cabinet painting,refinish,laqueado'],
['stain','Wood stain & finish','Teñido y acabado de madera','wood stain,varnish,barniz'],
['wallpaper','Wallpaper installation','Colocación de papel tapiz','wallcovering,empapelado'],
['epoxy','Epoxy floor coating','Recubrimiento epóxico','garage floor,epoxy,epoxico']
]],
['floor-tile','Tile, flooring & stone','Azulejos, pisos y piedra',[
['tile-install','Tile installation','Instalación de azulejos','tiler,tile setter,ceramic,porcelain,azulejero,loseta,azulejo'],
['tile-repair','Tile repair & grout','Reparación de azulejos y boquilla','regrout,grout repair,juntas,boquilla'],
['shower-tile','Shower tile','Azulejo de ducha','bathroom tile,shower walls,baño,regadera'],
['stone-counter','Stone countertop installation','Instalación de cubiertas de piedra','countertop,quartz,granite,encimeras,cubierta'],
['hardwood','Hardwood flooring','Pisos de madera','wood floor,hardwood,piso madera'],
['floor-refinish','Floor sanding & refinishing','Lijado y acabado de pisos','refinish hardwood,floor sanding,pulido'],
['vinyl-laminate','Vinyl & laminate flooring','Piso vinílico y laminado','LVP,vinyl,laminate,vinilo,laminado'],
['carpet','Carpet installation','Instalación de alfombra','carpeting,alfombrado'],
['floor-prep','Subfloor preparation','Preparación de subsuelo','self level,subfloor,nivelación']
]],
['plumbing','Plumbing & fixtures','Plomería y accesorios',[
['plumbing-rough','Rough plumbing','Plomería de obra gruesa','plumber,pipe rough-in,tubería'],
['water-supply','Water supply piping','Tubería de agua','PEX,copper,cañerías'],
['drain','Drain & waste piping','Desagüe y drenaje','DWV,sewer,desagüe'],
['sink-faucet','Sink & faucet installation','Instalación de lavabos y grifos','faucet,sink,llave,lavamanos,fregadero'],
['toilet','Toilet installation','Instalación de inodoros','toilet replacement,WC,sanitario'],
['shower-fixture','Shower & tub fixtures','Accesorios de ducha y tina','shower valve,bathtub,regadera,tina'],
['water-heater','Water heater installation','Instalación de calentador de agua','tankless,boiler,calentador'],
['plumbing-repair','Plumbing troubleshooting','Diagnóstico de plomería','leak,clog,repair,fuga,atasco']
]],
['electrical','Electrical & low voltage','Electricidad y baja tensión',[
['electrical-rough','Rough electrical','Electricidad de obra gruesa','electrician,wiring,rough-in,cableado,electricista'],
['panel-service','Electrical panel & service','Tablero y acometida eléctrica','breaker,service panel,tablero'],
['outlet-switch','Outlets & switches','Contactos e interruptores','receptacle,switch,enchufe,apagador'],
['lighting','Lighting installation','Instalación de iluminación','light fixture,recessed lights,luces,lámparas'],
['electrical-troubleshoot','Electrical troubleshooting','Diagnóstico eléctrico','fault repair,troubleshoot,fallas eléctricas'],
['low-voltage','Low-voltage wiring','Cableado de baja tensión','ethernet,network cable,red,dato'],
['security-system','Security & alarm systems','Sistemas de seguridad y alarma','cameras,alarm,cámaras'],
['ev-charging','EV charging equipment','Equipo de carga de vehículo eléctrico','EV charger,cargador']
]],
['hvac','HVAC & mechanical','Climatización y mecánica',[
['hvac-install','HVAC system installation','Instalación de climatización','heating cooling,aire acondicionado,calefacción'],
['ductwork','Ductwork','Conductos de aire','duct installer,ductos'],
['mini-split','Mini-split installation','Instalación de minisplit','heat pump,minisplit,bomba de calor'],
['hvac-service','HVAC diagnostics & service','Diagnóstico y servicio de climatización','AC repair,HVAC repair,reparación aire'],
['ventilation','Ventilation & exhaust','Ventilación y extracción','bath exhaust,ventilador,extractor']
]],
['concrete','Concrete, masonry & stucco','Concreto, mampostería y estuco',[
['concrete-forms','Concrete formwork','Encofrado de concreto','forms,cimbra,encofrado'],
['rebar','Rebar installation','Colocación de varilla','reinforcing steel,varilla,armado'],
['concrete-pour','Concrete placement','Colado de concreto','pour,cement,concreto'],
['concrete-finish','Concrete finishing','Acabado de concreto','flatwork,slab finish,acabado cemento'],
['masonry','Brick & block masonry','Albañilería de ladrillo y bloque','bricklayer,block wall,albañil,mampostería'],
['stone-masonry','Stone masonry','Mampostería de piedra','stone wall,cantero'],
['stucco','Stucco installation & repair','Instalación y reparación de estuco','lath,stucco,repello,estuco'],
['pavers','Paver installation','Instalación de adoquines','paving,adoquin']
]],
['roof','Roofing, envelope & insulation','Techos, envolvente y aislamiento',[
['roof-shingles','Shingle roofing','Tejado de tejas asfálticas','roof repair,shingle,tejado'],
['flat-roof','Flat roofing','Cubiertas planas','membrane,flat roof,azotea'],
['roof-flashing','Roof flashing','Tapajuntas de techo','flashing,flashing roof,remates'],
['waterproofing','Waterproofing','Impermeabilización','moisture barrier,impermeabilizar'],
['siding','Siding & exterior cladding','Revestimiento exterior','siding,cladding,revestimiento'],
['insulation','Insulation','Aislamiento','batt insulation,spray foam,aislante'],
['weatherstrip','Weatherstripping','Burletes y sellos','door seal,air sealing,sellos'],
['gutter','Gutters & downspouts','Canaletas y bajantes','gutter,downspout,canalón']
]],
['labor','General labor & site support','Ayudantes y apoyo de obra',[
['general-helper','Construction helper','Ayudante de construcción','general labor,helper,obrero,peón,ayudante'],
['site-clean','Construction cleanup','Limpieza de obra','clean up,site cleaning,limpieza obra'],
['material-handling','Material handling','Movimiento de materiales','material runner,carga,materiales'],
['selective-demo','Selective demolition','Demolición selectiva','demo,tear out,demolición'],
['debris-removal','Debris removal','Retiro de escombros','hauling,junk removal,escombros'],
['site-protection','Site protection & masking','Protección de obra','dust protection,protect floor,protección'],
['punch-list','Punch-list assistance','Apoyo de lista de remates','punch list,finish list,remates'],
['tool-support','Tools & equipment support','Apoyo de herramientas y equipo','tool runner,herramientas']
]],
['landscape','Landscape, fences & exterior','Jardinería, cercas y exteriores',[
['landscape-prep','Landscape preparation','Preparación de jardín','grading garden,jardinería'],
['planting','Planting & sod','Plantación y césped','plant,sod,plantas,césped'],
['irrigation','Irrigation installation','Instalación de riego','sprinkler,drip,riego'],
['wood-fence','Wood fences & gates','Cercas y portones de madera','fence installer,cercas,vallas'],
['metal-fence','Metal fences & gates','Cercas y portones metálicos','metal fencing,gate,portón'],
['vinyl-fence','Vinyl fence installation','Instalación de cercas vinílicas','PVC fence,valla vinilo'],
['retaining-wall','Retaining wall','Muro de contención','retaining,contención'],
['outdoor-clean','Yard cleanup','Limpieza de jardín','yard work,patio limpieza']
]],
['specialty','Specialty installation & finishes','Instalaciones y acabados especiales',[
['glass-install','Glass & mirror installation','Instalación de vidrio y espejos','glazier,mirror,vidriero'],
['shower-glass','Shower glass enclosure','Mampara de ducha','shower doors,glass enclosure,cancel baño'],
['metal-fab','Metal fabrication & installation','Fabricación e instalación metálica','welder,welding,soldadura,herrería'],
['appliance-install','Appliance installation','Instalación de electrodomésticos','appliances,electrodomésticos'],
['hardware','Architectural hardware','Herrajes arquitectónicos','door hardware,handles,cerrajería,herrajes'],
['garage-door','Garage door installation','Instalación de puertas de garaje','garage door,portón garaje'],
['sealant','Caulking & sealants','Sellado y calafateo','caulk,silicone,silicona,sellar'],
['accessories','Bath & closet accessories','Accesorios de baño y clóset','towel bar,closet hardware,accesorios']
]],
['site-civil','Site & excavation','Terreno y excavación',[
['grading','Site grading','Nivelación del terreno','earthwork,grading,movimiento tierra'],
['excavation','Excavation & trenching','Excavación y zanjas','excavator,trench,excavación,zanjas'],
['drainage','Site drainage','Drenaje del terreno','storm drain,french drain,drenaje'],
['equipment-op','Equipment operator','Operador de maquinaria','equipment operating,maquinaria'],
['erosion-control','Erosion control','Control de erosión','silt fence,erosión'],
['compaction','Soil compaction','Compactación de suelo','compactor,compactación']
]],
['supervision','Field coordination','Coordinación de obra',[
['foreman','Crew foreman','Jefe de cuadrilla','foreman,crew lead,capataz'],
['site-super','Site superintendent','Superintendente de obra','superintendent,site manager,supervisor'],
['schedule-coord','Trade coordination','Coordinación de oficios','scheduler,trade coordinator,coordinador'],
['quality-check','Quality & punch-list coordination','Coordinación de calidad y remates','quality control,punch list,control calidad'],
['material-coord','Material logistics coordination','Coordinación de materiales','logistics,material coordinator,logística']
]]
];
export const CATALOG=groups.map(([id,en,es,skills])=>({id,en,es,skills:skills.map(([id,en,es,aliases])=>({id,en,es,aliases:aliases.split(',')}))}));
export const SKILLS=new Map(CATALOG.flatMap(g=>g.skills.map(s=>[s.id,{...s,group:g.id}])));
export const normalize=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
export function suggestSkills(q,limit=8){
 const input=normalize(q);if(!input)return [];
 const stop=new Set(['install','installation','repair','reparacion','instalacion','de','and','the','para','work','job','trabajo','necesito','need','want','with','con','por','una','uno','las','los','del','interior','exterior','replace','fix','new','hacer','put','replace','colocar','instalar','reparar']);
 const tokens=input.split(' ').filter(w=>w.length>2&&!stop.has(w)),sentence=' '+input+' ';
 const rank=[...SKILLS.values()].map(s=>{
  const names=[s.en,s.es,...s.aliases].map(normalize);
  let score=0;
  for(const n of names){
   if(!n||n.split(' ').every(w=>stop.has(w)))continue;
   if(n===input)score=Math.max(score,100);
   else if(sentence.includes(' '+n+' '))score=Math.max(score,72+n.length/10);
   else if((' '+n+' ').includes(sentence))score=Math.max(score,66);
   const nt=n.split(' ').filter(w=>w.length>2&&!stop.has(w));
   const hits=nt.filter(w=>tokens.some(t=>t===w||t.length>=4&&w.length>=4&&(t===w+'s'||w===t+'s'))).length;
   if(hits)score=Math.max(score,25+hits*18+(nt.length===hits?10:0));
  }
  return {id:s.id,score};
 }).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));
 if(!rank.length||rank[0].score<40)return [];
 return rank.filter(x=>x.score>=Math.max(40,rank[0].score*.58)).slice(0,limit).map(x=>x.id);
}
export const STATES=['AL','AK','AZ','AR','CA','CO','CT','DE','DC','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY'];
export const REFERENCE={
 occupation:"https://www.bls.gov/ooh/construction-and-extraction/",
 carpentry:"https://www.bls.gov/ooh/construction-and-extraction/carpenters.htm",
 floors:"https://www.bls.gov/ooh/construction-and-extraction/tile-and-marble-setters.htm",
 caLicense:"https://www.cslb.ca.gov/contractors/applicants/contractors_license/exam_application/before_applying_for_license.aspx",
 caClassification:"https://www.dir.ca.gov/dlse/faq_independentcontractor.htm"
};
