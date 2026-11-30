/**
 * Habilitaciones de la Regulación Aeronáutica Venezolana 111.
 *
 * La RAV 111 habilita a las empresas de servicios especializados aeroportuarios
 * en cinco categorías. El certificado CESEA-021 de JMC remite a las
 * "Especificaciones para las Operaciones" anexas, donde constan las secciones
 * habilitadas de cada una.
 *
 * Solo se publica lo que el cliente tiene confirmado. Una categoría sin
 * `confirmed: true` queda en el archivo —lista para publicarse en cuanto
 * llegue la respuesta— pero no se renderiza: es preferible un registro de dos
 * filas certaines a uno de cinco suposiciones.
 */
export interface Habilitation {
  key: string;
  /** Nombre oficial de la categoría en la RAV 111. */
  titleKey: string;
  /** Secciones de las Especificaciones para las Operaciones que JMC tiene. */
  sectionsKey: string;
  /** Que abarca la categoría. */
  scopeKey: string;
  /** Familia comercial que desarrolla la habilitación (ancla de la home). */
  scopeAnchor: string;
  /** El cliente confirmó que la posee. */
  confirmed: boolean;
}

export const habilitations: Habilitation[] = [
  {
    key: 'ramp-gse',
    titleKey: 'habilitations.ramp.title',
    sectionsKey: 'habilitations.ramp.sections',
    scopeKey: 'habilitations.ramp.scope',
    scopeAnchor: 'ramp-gse',
    confirmed: true,
  },
  {
    key: 'cargo-mail',
    titleKey: 'habilitations.cargo.title',
    sectionsKey: 'habilitations.cargo.sections',
    scopeKey: 'habilitations.cargo.scope',
    scopeAnchor: '',
    confirmed: false,
  },
  {
    key: 'catering',
    titleKey: 'habilitations.catering.title',
    sectionsKey: 'habilitations.catering.sections',
    scopeKey: 'habilitations.catering.scope',
    scopeAnchor: '',
    confirmed: false,
  },
  {
    key: 'fbo',
    titleKey: 'habilitations.fbo.title',
    sectionsKey: 'habilitations.fbo.sections',
    scopeKey: 'habilitations.fbo.scope',
    scopeAnchor: 'fbo-operations',
    confirmed: true,
  },
  {
    key: 'avsec',
    titleKey: 'habilitations.avsec.title',
    sectionsKey: 'habilitations.avsec.sections',
    scopeKey: 'habilitations.avsec.scope',
    scopeAnchor: '',
    confirmed: false,
  },
];

export const confirmedHabilitations = habilitations.filter((habilitation) => habilitation.confirmed);
