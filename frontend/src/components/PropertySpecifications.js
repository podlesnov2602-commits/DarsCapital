import React, { useId } from 'react';
import { useEntryState } from '../hooks/usePagePosition';
import {
  ArrowUpFromLine, Bath, BedDouble, Building2, CalendarDays, ChevronDown, DoorOpen,
  Fence, Layers, Map as MapIcon, Maximize, Mountain, MoveVertical, Paintbrush, Ruler,
} from 'lucide-react';
import { specifications, additionalSpecifications } from '../lib/property';

// Selection order only. Values, units and missing fields still come from the catalogue formatters.
const highlights = [
  ['Общая площадь', 'Общая площадь', Maximize],
  ['Участок', 'Участок', Fence],
  ['Количество комнат', 'Комнаты', DoorOpen],
  ['Этаж', 'Этаж', ArrowUpFromLine],
  ['Количество этажей', 'Этажность', Layers],
  ['Высота потолков', 'Потолки', MoveVertical],
  ['Этажность здания', 'Этажность здания', Building2],
  ['Количество спален', 'Спальни', BedDouble],
  ['Количество санузлов', 'Санузлы', Bath],
  ['Год постройки', 'Год постройки', CalendarDays],
  ['Рельеф', 'Рельеф', Mountain],
  ['ПДП', 'ПДП', MapIcon],
  ['Состояние', 'Состояние', Paintbrush],
  ['Жилая площадь', 'Жилая площадь', Ruler],
];

export default function PropertySpecifications({ property }) {
  const [expanded, setExpanded] = useEntryState('specificationsOpen', false);
  const panelId = useId();
  const rows = [...specifications(property), ...additionalSpecifications(property)];
  const facts = new Map(rows);
  const primary = highlights.filter(([key]) => {
    const value = facts.get(key);
    // Longer qualifications belong in the full-width rows, without clipping.
    return value && value.length <= (key === 'Участок' ? 24 : 18);
  }).slice(0, 4);
  const more = rows.filter(([key]) => !primary.some(([label]) => label === key));

  return (
    <>
      {primary.length > 0 && (
        <section className="estate-highlights">
          <h2 className="sr-only">Основные характеристики</h2>
          <dl data-count={primary.length}>
            {primary.map(([key, label, Icon]) => (
              <div key={key}>
                <dt><Icon size={18} strokeWidth={1.6} aria-hidden="true" />{label}</dt>
                <dd>{facts.get(key)}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {more.length > 0 && (
        <section className="estate-specification-group">
          <h2>
            <span>Характеристики</span>
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls={panelId}
              onClick={() => setExpanded(open => !open)}
            >
              {expanded ? 'Свернуть характеристики' : 'Все характеристики'}
              <ChevronDown size={19} aria-hidden="true" />
            </button>
          </h2>
          <dl id={panelId} className="estate-specifications" data-expanded={expanded}>
            {more.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </>
  );
}
