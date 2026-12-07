/**
 * Habilitaciones de la Regulación Aeronáutica Venezolana 111.
 *
 * La RAV 111 habilita a los operadores de servicios especializados
 * aeroportuarios en cinco categorías. El certificado CESEA-021 de JMC remite a
 * las "Especificaciones para las Operaciones" anexas, donde constan las
 * secciones habilitadas de cada una.
 *
 * Este archivo es la fuente unica de las cinco categorías: la banda bajo el
 * hero las resume (una linea) y la pagina de la empresa las desarrolla (el
 * alcance completo en viñetas). El icono es parte del dato: cambiar de
 * concepto es una linea.
 *
 * `habilitationClaim` decide como declara el sitio el alcance:
 *
 * - `framework` — el sitio presenta las cinco categorías como el marco legal
 *   en el que opera, citando su certificado. Es lo que se publica mientras el
 *   cliente no entregue el anexo "Especificaciones para las Operaciones".
 * - `held` — el sitio afirma que JMC tiene las cinco. Solo se activa con esa
 *   confirmación en mano: es una declaracion legal.
 */
export type HabilitationClaim = 'framework' | 'held';

export type HabilitationIcon = 'forklift' | 'warehouse' | 'utensils' | 'briefcase' | 'shield-check';

export interface Habilitation {
  key: string;
  /** Etiqueta corta: dos lineas como maximo, para la banda. */
  labelKey: string;
  /** Nombre oficial de la categoria en la RAV 111 (pagina de la empresa). */
  titleKey: string;
  /** Una linea: lo que la habilitacion autoriza, para la banda. */
  summaryKey: string;
  /** Alcance completo en viñetas, para la pagina de la empresa. */
  bulletsKey: string;
  /** Icono que representa la categoria. */
  icon: HabilitationIcon;
  /** Secciones acreditadas. Solo se muestran si `claim` es `held`. */
  sectionsKey?: string;
}

/**
 * Como declara el sitio las habilitaciones. Cambiar a `held` exige el anexo
 * "Especificaciones para las Operaciones" del certificado CESEA-021.
 */
export const habilitationClaim: HabilitationClaim = 'framework';

export const habilitations: Habilitation[] = [
  {
    key: 'ramp',
    labelKey: 'habilitations.ramp.label',
    titleKey: 'habilitations.ramp.title',
    summaryKey: 'habilitations.ramp.summary',
    bulletsKey: 'habilitations.ramp.bullets',
    icon: 'forklift',
    sectionsKey: 'habilitations.ramp.sections',
  },
  {
    key: 'cargo',
    labelKey: 'habilitations.cargo.label',
    titleKey: 'habilitations.cargo.title',
    summaryKey: 'habilitations.cargo.summary',
    bulletsKey: 'habilitations.cargo.bullets',
    icon: 'warehouse',
  },
  {
    key: 'catering',
    labelKey: 'habilitations.catering.label',
    titleKey: 'habilitations.catering.title',
    summaryKey: 'habilitations.catering.summary',
    bulletsKey: 'habilitations.catering.bullets',
    icon: 'utensils',
  },
  {
    key: 'fbo',
    labelKey: 'habilitations.fbo.label',
    titleKey: 'habilitations.fbo.title',
    summaryKey: 'habilitations.fbo.summary',
    bulletsKey: 'habilitations.fbo.bullets',
    icon: 'briefcase',
    sectionsKey: 'habilitations.fbo.sections',
  },
  {
    key: 'avsec',
    labelKey: 'habilitations.avsec.label',
    titleKey: 'habilitations.avsec.title',
    summaryKey: 'habilitations.avsec.summary',
    bulletsKey: 'habilitations.avsec.bullets',
    icon: 'shield-check',
  },
];
