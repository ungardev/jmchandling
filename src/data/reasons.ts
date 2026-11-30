/**
 * Razones para elegir JMC.
 *
 * Sustituyen a la lista de valores: los valores son declaraciones internas y
 * las razones son lo que el cliente verifica desde fuera. Cada razon es una
 * afirmacion comprobable —flota propia, taller propio, habilitacion oficial,
 * personal capacitado, servicio a la medida, historial de cumplimiento— y no
 * un adjetivo.
 */
export interface Reason {
  key: string;
  titleKey: string;
  textKey: string;
}

export const reasons: Reason[] = [
  {
    key: 'fleet',
    titleKey: 'about.reasonFleetTitle',
    textKey: 'about.reasonFleetText',
  },
  {
    key: 'workshop',
    titleKey: 'about.reasonWorkshopTitle',
    textKey: 'about.reasonWorkshopText',
  },
  {
    key: 'authorisation',
    titleKey: 'about.reasonAuthorisationTitle',
    textKey: 'about.reasonAuthorisationText',
  },
  {
    key: 'people',
    titleKey: 'about.reasonPeopleTitle',
    textKey: 'about.reasonPeopleText',
  },
  {
    key: 'tailorMade',
    titleKey: 'about.reasonTailorMadeTitle',
    textKey: 'about.reasonTailorMadeText',
  },
  {
    key: 'reliability',
    titleKey: 'about.reasonReliabilityTitle',
    textKey: 'about.reasonReliabilityText',
  },
];
