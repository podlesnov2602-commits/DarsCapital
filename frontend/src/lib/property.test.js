import { briefFacts, specifications, additionalSpecifications, formatPrice, isRental, inCategory, areaInSquareMetres, knownNumber, isLand, similarProperties, formatPlot } from './property';
import properties from '../data/properties.json';
test('every record has unique reviewed content and clean display values',()=>{
 expect(properties.length).toBeGreaterThan(0);
 for(const key of ['id','title','description','seo_description'])expect(new Set(properties.map(p=>p[key])).size).toBe(properties.length);
 for(const p of properties){
  expect(p.description).toBe(p.description_sections.flatMap(s=>s.paragraphs).join('\n\n'));
  expect(p.description).not.toMatch(/—|₸|тенге|доллар|по предоставлен|согласно имеющимся|предположительно|данные не предоставлены/i);
  const rows=[...specifications(p),...additionalSpecifications(p)];
  expect(new Set(rows.map(([k])=>k)).size).toBe(rows.length);
  expect(rows.every(([label,value])=>label && value && !/undefined|null|NaN|Уточняется/.test(value))).toBe(true);
  expect(briefFacts(p).join(' ')).not.toMatch(/null|undefined|NaN|(?:^|\s)0 комн/);
 }
});
test('unknown fields are omitted instead of represented by zero or placeholders',()=>{
 const rows=specifications({type:'apartment',rooms:0,area:null,ceiling_height:0});
 for(const label of ['Количество комнат','Общая площадь','Этаж','Высота потолков'])expect(rows.some(([k])=>k===label)).toBe(false);
 expect(formatPrice(0)).toBe('Цена по запросу');
});
test('land uses a single area and does not confuse land purpose with size',()=>{
 const p=properties.find(p=>p.id==='68');
 expect(briefFacts(p)).toEqual(['23 сот.']);
 expect([...specifications(p),...additionalSpecifications(p)].filter(([k])=>k==='Участок')).toHaveLength(1);
 expect(specifications(p)).toContainEqual(['Участок','23 сот. · ИЖС']);
 expect(inCategory(p,'commerce')).toBe(true);expect(inCategory(p,'villa')).toBe(false);
 expect(areaInSquareMetres(p)).toBe(2300);
 expect(areaInSquareMetres(properties.find(p=>p.id==='97'))).toBe(200000);
});
test('plot size and land purpose always sit in the main passport',()=>{
 for(const p of properties){
  const main=specifications(p).map(([k])=>k), extra=additionalSpecifications(p).map(([k])=>k);
  for(const label of ['Участок','Площадь участка','Назначение участка'])expect(extra).not.toContain(label);
  if(knownNumber(p.plot_size)||isLand(p))expect(main).toContain('Участок');
  if((p.catalog_attributes||{}).land_use)expect(main).toContain('Участок');
 }
});
test('rent is explicit after removing prices from legacy feature text',()=>{
 for(const id of ['63','96'])expect(isRental(properties.find(p=>p.id===id))).toBe(true);
 expect(formatPrice(1455000,true)).toMatch(/₸ \/ мес\./);
 const p=properties.find(p=>p.id==='96');
 for(const option of p.rental_options)expect(option.monthly).toBe(option.area*option.rate);
 expect(p.price).toBe(p.rental_options[0].monthly);
});
test('construction and material caveats remain in the passport',()=>{
 expect(specifications(properties.find(p=>p.id==='91'))).toContainEqual(['Участок','6,6 сот. · ЛПХ']);
 expect(specifications(properties.find(p=>p.id==='105'))).toContainEqual(['Материал здания','Металлокаркас и газоблок']);
 expect(additionalSpecifications(properties.find(p=>p.id==='113'))).toContainEqual(['Канализация','Септик']);
 expect(specifications(properties.find(p=>p.id==='72'))).toContainEqual(['Этаж','7']);
});

test('locations stop at street level and never show a house number',()=>{
 for(const p of properties){
  for(const part of (p.location||'').split(','))expect(part).not.toMatch(/^\s*\d+(?:\/\d+)?[а-яёa-z]?\s*$/i);
  expect(p.location||'').not.toMatch(/(?:ул\.|улиц|проспект|пр\.|Пушкина)[^,]*\s\d/);
 }
 expect(properties.find(p=>p.id==='117').title).toBe('Особняк с тремя террасами');
});

test('listing addresses omit the city name',()=>{
 for(const p of properties)expect(p.location||'').not.toMatch(/(?:^|,)\s*Алматы\s*(?:,|$)/);
});

test('combined plot handles missing size or purpose without placeholders', () => {
 expect(formatPlot({plot_size: 7.5, catalog_attributes: {land_use: 'ИЖС'}})).toBe('7,5 сот. · ИЖС');
 expect(formatPlot({plot_size: 10})).toBe('10 сот.');
 expect(formatPlot({catalog_attributes: {land_use: 'ЛПХ'}})).toBe('ЛПХ');
 expect(formatPlot({plot_size: 0})).toBe('');
});
test('standard utility rows are omitted while material exceptions stay visible', () => {
 const p = {catalog_attributes: {heating: 'Центральное', water: 'Центральное, водоподготовка', sewer: 'Центральная, в 800 м от участка', utilities: 'Центральные, вентиляция'}};
 const before = JSON.stringify(p);
 const rows = additionalSpecifications(p);
 expect(rows).not.toContainEqual(['Отопление', 'Центральное']);
 expect(rows).toContainEqual(['Водоснабжение', 'Водоподготовка']);
 expect(rows).toContainEqual(['Канализация', 'В 800 м от участка']);
 expect(rows).toContainEqual(['Коммуникации', 'Вентиляция']);
 expect(JSON.stringify(p)).toBe(before);
 for (const property of properties) {
  expect(additionalSpecifications(property).some(([, value]) => /^Центральн/i.test(value))).toBe(false);
 }
});
test('similar listings rank by price distance, not source order, without mutating the catalog', () => {
 const current = {id: '1', type: 'villa', price: 100};
 const listing = (id, price, extra = {}) => ({id, type: 'villa', status: 'available', price, ...extra});
 const candidates = [listing('8', 120), listing('4', 90), listing('3', 110), listing('2', 99),
  listing('1', 100), listing('5', 100, {hiddenFromCatalog: true}), listing('6', 100, {status: 'sold'}),
  listing('7', 100, {type: 'apartment'}), listing('9', 100, {transaction_type: 'rent'}), listing('10', 0)];
 const before = JSON.stringify(candidates);
 expect(similarProperties(candidates, current).map(p => p.id)).toEqual(['2', '4', '3']);
 expect(JSON.stringify(candidates)).toBe(before);
 expect(similarProperties(candidates, {...current, price: null})).toEqual([]);
 expect(similarProperties(candidates, {...current, transaction_type: 'rent'}).map(p => p.id)).toEqual(['9']);
 expect(similarProperties(candidates, current, 0)).toEqual([]);
});
test('land is not mixed with commercial buildings and price ties are stable', () => {
 const current = {id: '1', type: 'commerce', area_unit: 'сот.', price: 100};
 const candidates = ['3', '2'].map(id => ({...current, id, status: 'available'}));
 candidates.push({...current, id: '4', area_unit: 'м²', status: 'available'});
 expect(similarProperties(candidates, current).map(p => p.id)).toEqual(['2', '3']);
 expect(similarProperties(candidates, {...current, id: '2'}).map(p => p.id)).toEqual(['3']);
});
