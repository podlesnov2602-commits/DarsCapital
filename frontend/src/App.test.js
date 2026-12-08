import React from 'react';
import { render, screen } from '@testing-library/react';
import PropertySpecifications from './components/PropertySpecifications';
import properties from './data/properties.json';

test('passport renders confirmed facts without price or missing-value placeholders',()=>{
 const {container}=render(<PropertySpecifications property={properties.find(p=>p.id==='72')}/>);
 expect(screen.getByRole('heading',{name:'Основные характеристики'})).toBeTruthy();
 expect(container.textContent).toContain('RAMS Signature, блок A');
 expect(container.textContent).toContain('124,1 м²');
 expect(container.textContent).not.toMatch(/₸|Уточняется|null|undefined/);
});
test('main passport shows plot size and land purpose, additional keeps utilities',()=>{
 const p=properties.find(p=>p.id==='91');
 const main=render(<PropertySpecifications property={p}/>).container.textContent;
 expect(main).toContain('ЛПХ');
 expect(main).toContain('6,6 сот.');
 const extra=render(<PropertySpecifications property={p} additional/>).container.textContent;
 expect(extra).not.toContain('ЛПХ');
 expect(extra).toContain('Септик');
});
