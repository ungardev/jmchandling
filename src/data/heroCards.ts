/**
 * Capacidades que se anuncian en la banda bajo el hero.
 *
 * Las claves del copy son posicionales (`cards.item1` … `cards.item5`) porque
 * el cliente puede reemplazar el contenido de la banda: lo que no cambia es
 * el orden, no el tema de cada tarjeta. El icono si es parte del dato, asi
 * que cambiar de concepto es una linea.
 *
 * Los textos salen del folleto del cliente y de la habilitacion RAV 111. Son
 * una linea por capacidad: la banda resume, el acordeon de servicios
 * desarrolla.
 */
export type HeroCardIcon = 'forklift' | 'droplet' | 'briefcase' | 'users' | 'wrench';

export interface HeroCard {
  key: string;
  /** Icono que representa la capacidad. */
  icon: HeroCardIcon;
  /** Titulo de la tarjeta. */
  titleKey: string;
  /** Descripcion breve. */
  textKey: string;
}

export const heroCards: HeroCard[] = [
  {
    key: 'gse',
    icon: 'forklift',
    titleKey: 'cards.item1.title',
    textKey: 'cards.item1.text',
  },
  {
    key: 'aircraft-care',
    icon: 'droplet',
    titleKey: 'cards.item2.title',
    textKey: 'cards.item2.text',
  },
  {
    key: 'fbo',
    icon: 'briefcase',
    titleKey: 'cards.item3.title',
    textKey: 'cards.item3.text',
  },
  {
    key: 'passengers',
    icon: 'users',
    titleKey: 'cards.item4.title',
    textKey: 'cards.item4.text',
  },
  {
    key: 'maintenance',
    icon: 'wrench',
    titleKey: 'cards.item5.title',
    textKey: 'cards.item5.text',
  },
];
