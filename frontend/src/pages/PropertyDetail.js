import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, ArrowUpRight, Check, ChevronLeft, ChevronRight, X } from 'lucide-react';
import ZoomablePhoto from '../components/ZoomablePhoto';
import GoogleMapEmbed from '../components/GoogleMapEmbed';
import NotFoundPage from './NotFoundPage';
import propertiesData from '../data/properties.json';
import PropertyCard from '../components/PropertyCard';
import PropertyDescription from '../components/PropertyDescription';
import PropertySpecifications from '../components/PropertySpecifications';
import PropertyMetadata from '../components/PropertyMetadata';
import { formatPrice, isRental, number, statusLabel, isLand, inCategory } from '../lib/property';

const PropertyDetail = () => {
  const { id } = useParams();
  const [property, setProperty] = useState(null);
  const [activeImage, setActiveImage] = useState(0);
  const [isFullscreenGalleryOpen, setIsFullscreenGalleryOpen] = useState(false);

  useEffect(() => {
    const foundProperty = propertiesData.find(p => String(p.id) === String(id));
    setProperty(foundProperty || null);
    if (foundProperty) {
      setProperty(foundProperty);
      setActiveImage(0);
      setIsFullscreenGalleryOpen(false);
    }
  }, [id]);

  useEffect(() => {
    if (!isFullscreenGalleryOpen) {
      return;
    }

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsFullscreenGalleryOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFullscreenGalleryOpen]);

  if (!property) {
    return <NotFoundPage title="Объект не найден" text="Возможно, объект уже продан или ссылка устарела. Посмотрите актуальную коллекцию." />;
  }


  const propertyTypeConfig = {
    apartment: { label: 'Апартаменты', path: '/apartments' },
    villa: { label: 'Вилла', path: '/villas' },
    commerce: { label: 'Коммерция', path: '/commerce' },
  };

  const currentPropertyType = propertyTypeConfig[isLand(property) ? 'commerce' : property.type] || { label: 'Объект', path: '/apartments' };

  const similarProperties = propertiesData
    .filter(p => inCategory(p, isLand(property) ? 'commerce' : property.type) && !p.hiddenFromCatalog && p.status === 'available' && String(p.id) !== String(property.id))
    .slice(0, 3);

  const goToPreviousImage = () => {
    setActiveImage((prev) => (prev === 0 ? property.images.length - 1 : prev - 1));
  };

  const goToNextImage = () => {
    setActiveImage((prev) => (prev === property.images.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="estate-detail w-full pt-20 bg-white">
      <PropertyMetadata property={property}/>
      {/* Gallery Section */}
      <section className="estate-gallery-section bg-muted pb-12 pt-8">
        <div className="container mx-auto px-4 md:px-8">
          <nav className="estate-breadcrumb" aria-label="Навигация"><Link to="/">Главная</Link><span>/</span><Link to={currentPropertyType.path}>{currentPropertyType.label}</Link></nav>
<div className="estate-gallery-grid grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Main Image */}
            <div
              className="estate-main-photo lg:col-span-9 h-[400px] md:h-[600px] relative overflow-hidden group cursor-pointer"
              role="button" tabIndex={0} aria-label="Открыть фотогалерею"
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setIsFullscreenGalleryOpen(true); } }}
              onClick={() => setIsFullscreenGalleryOpen(true)}
            >
              <img
                src={property.images[activeImage]}
                alt={property.title}
                className="w-full h-full object-cover transition-transform duration-700"
              />
              <div className="absolute top-4 left-4 bg-white/90 px-4 py-1 text-xs uppercase tracking-wider font-semibold">
                {statusLabel(property)}
              </div><span className="estate-gallery-caption">Открыть галерею · {property.images.length} фото</span>
            </div>

            {/* Thumbnails */}
            <div className="estate-thumbnails lg:col-span-3 flex lg:flex-col gap-4 overflow-x-auto lg:overflow-y-auto h-auto lg:h-[600px] pb-4 lg:pb-0 scrollbar-hide">
              {property.images.map((img, index) => (
                <div
                  key={index}
                  className={`flex-shrink-0 w-32 lg:w-full h-24 lg:h-[140px] cursor-pointer border-2 transition-all ${
                    activeImage === index ? 'border-accentblue opacity-100' : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                  role="button" tabIndex={0} aria-label={`Фото ${index + 1}`} aria-pressed={activeImage === index}
                  onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setActiveImage(index); } }}
                  onClick={() => setActiveImage(index)}
                >
                  <img src={img} alt={`Фото объекта ${index + 1}`} loading="lazy" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {isFullscreenGalleryOpen && (
        <div className="fixed inset-0 z-[100] bg-black">
          <button
            type="button"
            onClick={() => setIsFullscreenGalleryOpen(false)}
            className="absolute right-4 top-4 z-20 text-white bg-black/40 p-2 rounded-full"
            aria-label="Закрыть фото"
          >
            <X size={22} />
          </button>

          <button
            type="button"
            onClick={goToPreviousImage}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 text-white bg-black/40 p-2 rounded-full"
            aria-label="Предыдущее фото"
          >
            <ChevronLeft size={24} />
          </button>

          <button
            type="button"
            onClick={goToNextImage}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 text-white bg-black/40 p-2 rounded-full"
            aria-label="Следующее фото"
          >
            <ChevronRight size={24} />
          </button>

          <ZoomablePhoto
            key={activeImage}
            src={property.images[activeImage]}
            alt={property.title}
            onPrevious={goToPreviousImage}
            onNext={goToNextImage}
          />

          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white text-sm bg-black/40 px-3 py-1 rounded-full">
            {activeImage + 1} / {property.images.length}
          </div>
        </div>
      )}

          <header className="estate-property-heading">              <div className="mb-6 flex items-center gap-2 text-[#8A6A35] text-sm uppercase tracking-widest font-semibold">
                <span>{property.type_label || currentPropertyType.label}</span>
              </div>

              <h1 className="text-3xl md:text-5xl font-serif text-primary mb-6 leading-tight lining-nums">
                {property.title}
              </h1>

              {property.location && <div className="flex items-center text-muted-foreground mb-10 text-lg">
                <MapPin size={20} className="text-accentblue mr-2" />
                {property.location}
              </div>}

<div className="estate-primary-price"><span>{isRental(property)?'Аренда в месяц':'Стоимость'}</span><p>{formatPrice(property.price,isRental(property))}</p></div></header>
      {/* Main Content Area */}
      <section className="py-16">
        <div className="container mx-auto px-4 md:px-8">
          <div className="estate-detail-grid grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">

            {/* Left Column - Details */}
            <div className="estate-detail-copy lg:col-span-2">
              <PropertySpecifications property={property}/>
              {property.rental_options?.length > 0 && <section className="estate-rental-options"><h2>Доступные площади</h2><ul>{property.rental_options.map(option=><li key={option.label}><strong>{option.label} · {number(option.area)} м²</strong><span>{formatPrice(option.monthly,true)}</span><small>{number(option.rate)} ₸/м² в месяц</small></li>)}</ul></section>}
              <PropertyDescription property={property}/>
              <PropertySpecifications property={property} additional/>

              {/* Features */}
              {property.features && property.features.length > 0 && (
                <details className="estate-features-panel estate-equipment-details mb-12 bg-muted p-8">
                  <summary>Оснащение и дополнительные сведения</summary>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {property.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <Check size={20} className="text-accentblue mt-0.5 flex-shrink-0" />
                        <span className="text-foreground/85">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </details>
              )}

              {(property.location || property.map_url) && <div className="mb-12">
                <h3 className="text-2xl font-serif text-primary mb-6">Расположение на карте</h3>
                <GoogleMapEmbed
                  title={property.title}
                  location={property.location}
                  mapUrl={property.map_url}
                  heightClassName="h-80"
                />
              </div>}

            </div>

            {/* Right Column - Sidebar / Form */}
            <div className="estate-contact-column lg:col-span-1" aria-label="Связь с агентом DARS CAPITAL">
              <div className="estate-viewing-card sticky top-24 md:top-28 bg-white border border-border p-5 sm:p-8 shadow-[0_18px_36px_rgba(15,31,58,0.12)]">
                <div className="text-sm text-muted-foreground uppercase tracking-wider mb-2">DARS CAPITAL</div>
                <h2 className="estate-consultant-title">Индивидуальный просмотр</h2>

                <p className="estate-viewing-note">Свяжитесь с консультантом, чтобы уточнить детали и выбрать удобное время просмотра.</p><div className="space-y-4 mb-8">
                  <a href={`https://wa.me/77077157249?text=${encodeURIComponent(`Здравствуйте! Хочу записаться на просмотр объекта № ${property.id}: ${property.title}`)}`} target="_blank" rel="noopener noreferrer" className="estate-cta-button estate-cta-whatsapp">
                    Записаться на просмотр
                  </a>
                </div>

                <div className="border-t border-border pt-8">
                  <h3 className="text-xl font-serif text-primary mb-6">Связаться с консультантом</h3>
                  <a href="tel:+77077157249" className="estate-cta-button estate-cta-call">
                    Позвонить
                  </a>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Similar Properties */}
      {similarProperties.length > 0 && (
        <section className="estate-similar">
          <div className="estate-section">
            <div className="estate-section-heading" data-reveal>
              <div><p className="estate-eyebrow">КОЛЛЕКЦИЯ</p><h2>Похожие объекты</h2></div>
              <Link to={currentPropertyType.path} className="estate-text-link">Смотреть все <ArrowUpRight size={18} /></Link>
            </div>
            <div className="estate-grid">
              {similarProperties.map((simProp, i) => <PropertyCard key={simProp.id} property={simProp} index={i}/>)}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default PropertyDetail;
