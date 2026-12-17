import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import PropertySpecifications from './components/PropertySpecifications';
import { specifications, additionalSpecifications } from './lib/property';
import properties from './data/properties.json';

test('passport renders confirmed facts without price or missing-value placeholders',()=>{
 const {container}=render(<PropertySpecifications property={properties.find(p=>p.id==='72')}/>);
 expect(screen.getByRole('heading',{name:'Основные характеристики'})).toBeTruthy();
 expect(container.textContent).toContain('RAMS Signature, блок A');
 expect(container.textContent).toContain('124,1 м²');
 expect(container.textContent).not.toMatch(/₸|Уточняется|null|undefined/);
});
test('the plot stays with its purpose and the disclosure controls the remaining facts', () => {
  const property = properties.find(p => p.id === '91');
  const { container } = render(<PropertySpecifications property={property} />);
  const highlights = container.querySelector('.estate-highlights');
  expect(highlights.textContent).toContain('6,6 сот. · ЛПХ');

  const toggle = screen.getByRole('button', { name: 'Все характеристики' });
  const panel = document.getElementById(toggle.getAttribute('aria-controls'));
  expect(panel.textContent).not.toContain('ЛПХ');
  expect(panel.textContent).toContain('Септик');
  expect(toggle.getAttribute('aria-expanded')).toBe('false');
  fireEvent.click(toggle);
  expect(toggle.getAttribute('aria-expanded')).toBe('true');
  expect(panel.dataset.expanded).toBe('true');
  fireEvent.click(toggle);
  expect(panel.dataset.expanded).toBe('false');
});

test('every formatted value appears once across the summary and details of each listing', () => {
  const { container, rerender } = render(<PropertySpecifications property={{}} />);
  expect(container.firstChild).toBeNull();
  for (const property of properties) {
    rerender(<PropertySpecifications key={property.id} property={property} />);
    const facts = [...specifications(property), ...additionalSpecifications(property)];
    const summary = container.querySelectorAll('.estate-highlights dd');
    expect(summary.length).toBeLessThanOrEqual(4);
    expect(Array.from(container.querySelectorAll('dd'), el => el.textContent).sort())
      .toEqual(facts.map(([, value]) => value).sort());
    expect(Boolean(container.querySelector('button'))).toBe(facts.length > summary.length);
  }
});
