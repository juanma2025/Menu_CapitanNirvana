import type { SiteConfig } from '../types';

export const SITE_CONFIG_SEED: SiteConfig = {
  brandName: 'Capitán Nirvana',
  slogan: 'Aliméntate con Rock and Roll',
  established: 'Junio 2006',
  address: 'C.C. Galerías Super Éxito',
  localInfo: 'Local 215 · 2do Piso, Pasto',
  whatsapp: '300 464 7851',
  whatsappUrl: 'https://wa.me/573004647851',
  phone: '(602) 723 86 12',
  instagram: '@capitannirvanaoficial',
  instagramUrl: 'https://www.instagram.com/capitannirvanaoficial/',
  facebook: '@capitannirvanapasto',
  facebookUrl: 'https://www.facebook.com/capitannirvanapasto/',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=C.C.+Galerias+Super+Exito+Pasto+Narino+Capitan+Nirvana',
  logoUrl: '/images/logo-capitan-nirvana.jpg',
  featuredHighlights: [
    {
      id: 'hl-tostones',
      categoryId: 'tostones',
      eyebrowTag: 'ESPECIALIDAD',
      tagTone: 'red',
      accentColor: '#e62e35',
      priceLabel: 'Desde $ 28.500',
      title: 'TOSTONES & MICHELADA',
      description:
        'Patacón crocante con carne y pollo desmechado, queso fundido, Tostón Amigos x4 y Promo con Michelada ($ 38.500).',
    },
    {
      id: 'hl-sodas',
      categoryId: 'heladeria',
      eyebrowTag: 'NUEVOS',
      tagTone: 'rose',
      accentColor: '#f43f5e',
      priceLabel: '$ 22.000 · $ 24.500',
      title: 'SODA AC⚡DC & MANGONADA',
      description:
        'Chamoy, tajín y perlas explosivas de jalapeño. Además Sodas de Frutos Rojos, Amarillos y Helado Gourmet Popsy.',
    },
    {
      id: 'hl-burgers',
      categoryId: 'hamburguesas',
      eyebrowTag: '200G A 400G',
      tagTone: 'amber',
      accentColor: '#f59e0b',
      priceLabel: 'Desde $ 29.500',
      title: 'KISS ME & STONES BURGER',
      description:
        'Pan artesanal, doble tocineta, salsa Kiss Me semi-dulce, Big Gun y nuestra icónica salsa Stones.',
    },
    {
      id: 'hl-parrilla',
      categoryId: 'parrilla',
      eyebrowTag: 'PARRILLA',
      tagTone: 'red',
      accentColor: '#dc2626',
      priceLabel: 'Desde $ 45.000',
      title: 'PARRILLA & COSTILLAS',
      description:
        'Filet Mignon, Baby Beef, Churrasco, Steak Pimienta y Costilla Ahumada BBQ o Red Hot picante con papa francesa y maduro.',
    },
    {
      id: 'hl-bar',
      categoryId: 'cervezas-licor',
      eyebrowTag: 'BAR ROCK',
      tagTone: 'teal',
      accentColor: '#0e8e9d',
      priceLabel: '$ 27.000',
      title: 'POLA MOLOTOV & PECERAS',
      description:
        'Cervezas con licor, artesanales nariñenses Castiza y Leghada (9%), Pecera Green Day y 11 Shots de alto voltaje.',
    },
    {
      id: 'hl-cajita',
      categoryId: 'infantil',
      eyebrowTag: 'INFANTIL',
      tagTone: 'gold',
      accentColor: '#facc15',
      priceLabel: '$ 33.000',
      title: 'CAJITA ROCKERA',
      description:
        '4 platos a elección + Jugo Hit + vaso de helado + papas + accesorio y Botón Rockero coleccionable.',
    },
  ],
  lunch: {
    scheduleBadge: 'LUNES A SÁBADO · DESDE LAS 12:00 PM',
    title: 'ALMUERZOS & TIQUETERA',
    description:
      'Desde junio de 2006 fusionamos una novedosa carta de platos, almuerzos ejecutivos con servicio de tiquetera y coctelería nocturna en un entorno auténtico de Rock and Roll.',
    dailySpecialNote:
      'Menú ejecutivo fresco todos los mediodías en C.C. Galerías Local 215 · Consulta el menú del día por WhatsApp.',
    tiqueteraInfo: 'Servicio de Tiquetera mensual y domicilios en Pasto.',
  },
};
