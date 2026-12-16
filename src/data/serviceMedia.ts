import {
  familyGseMaintenance,
  familyRampGse,
  galleryAircraftDay,
  galleryBaggageSorting,
  galleryNightAircraft,
  type MediaAsset,
} from './media.generated';
import type { ServiceFamilyKey } from './siteContent';

/**
 * Foto de cada familia de servicio.
 *
 * La banda del hero y el slider del catalogo comparten estas imagenes, asi
 * que el cambio de una es una linea. Las fotos vienen de la operacion real de
 * JMC: cuando el cliente mande una foto que depicte mejor su familia, se
 * cambia la entrada y ya esta.
 */
export const familyMedia: Record<ServiceFamilyKey, MediaAsset> = {
  'ramp-gse': familyRampGse,
  'aircraft-care': galleryAircraftDay,
  'fbo-operations': galleryNightAircraft,
  'passenger-services': galleryBaggageSorting,
  'gse-maintenance': familyGseMaintenance,
};
