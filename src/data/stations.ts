/**
 * Estaciones donde JMC opera.
 *
 * Un mismo hecho —donde operamos y como nos localizan— no puede vivir en
 * varios sitios: el pie, la pagina de contacto y el JSON-LD leen de aqui.
 * Los codigos IATA e ICAO son valores tecnicos (no se traducen); el nombre,
 * la ciudad y la direccion son copy y viven en `src/i18n/{es,en}.json` bajo
 * el namespace `stations.*`.
 *
 * `addressKey` solo existe cuando la direccion esta confirmada por el
 * cliente. La estacion secundaria puede estar en el mapa sin direccion: se
 * publica lo que se sabe y no se inventa lo que no.
 */
export interface Station {
  key: string;
  /** Codigo IATA de tres letras. */
  iata: string;
  /** Codigo ICAO de cuatro letras. */
  icao: string;
  /** Nombre del aeropuerto. */
  nameKey: string;
  /** Ciudad. */
  cityKey: string;
  /** Estado o provincia. */
  regionKey: string;
  /** Direccion. Solo si el cliente la confirmo. */
  addressKey?: string;
  /** Anio de inicio de operaciones. Solo si el cliente lo confirmo. */
  sinceKey?: string;
  /** La estacion principal define el bloque local del JSON-LD. */
  primary: boolean;
}

export const stations: Station[] = [
  {
    key: 'svmi',
    iata: 'CCS',
    icao: 'SVMI',
    nameKey: 'stations.svmi.name',
    cityKey: 'stations.svmi.city',
    regionKey: 'stations.svmi.region',
    addressKey: 'stations.svmi.address',
    sinceKey: 'stations.svmi.since',
    primary: true,
  },
  {
    key: 'svva',
    iata: 'VLN',
    icao: 'SVVA',
    nameKey: 'stations.svva.name',
    cityKey: 'stations.svva.city',
    regionKey: 'stations.svva.region',
    primary: false,
  },
];

export const primaryStation = stations.find((station) => station.primary) ?? stations[0];
