export interface ContactInfo {
  icon: string;
  text: string;
  href?: string;
}

// Location — matches the PCCS Google Business profile
export const SCHOOL_NAME = 'Punta Cana Christian School';
export const SCHOOL_ADDRESS = 'Av. Barceló, Punta Cana, C. Edgar Allan Poe, No. 1';
export const SCHOOL_COORDS = { lat: 18.6077994, lng: -68.4164891 };

/** Google Business profile — opens the PCCS listing (reviews, photos, directions) */
export const GOOGLE_MAPS_URL = 'https://maps.app.goo.gl/UGrEVSTg5LHZjttA7';

/** Embeddable map of the same listing (no API key required) */
export const GOOGLE_MAPS_EMBED_URL =
  'https://maps.google.com/maps?q=Punta+Cana+Christian+School&z=17&output=embed';

// Contact and admissions links (single source of truth)
export const PHONE_DISPLAY = '+1 849-855-1635';
export const PHONE_TEL = 'tel:+18498551635';
export const WHATSAPP_URL = 'https://wa.me/18498551635?text=Hola%20quiero%20agendar%20una%20cita';
export const BOOKING_URL = 'https://calendar.app.google/bzqKK1L9LTFaQc1k8';
export const ADMISSION_FORM_URL = 'https://forms.cloud.microsoft/r/2ZRq7S4CNu';

export const contactInfo: ContactInfo[] = [
  {
    icon: 'M497.39 361.8l-112-48a24 24 0 0 0-28 6.9l-49.6 60.6A370.66 370.66 0 0 1 130.6 204.11l60.6-49.6a23.94 23.94 0 0 0 6.9-28l-48-112A24.16 24.16 0 0 0 122.6.61l-104 24A24 24 0 0 0 0 48c0 256.5 207.9 464 464 464a24 24 0 0 0 23.4-18.6l24-104a24.29 24.29 0 0 0-14.01-27.6z',
    text: PHONE_DISPLAY,
    href: PHONE_TEL
  },
  {
    icon: 'M464 64H48C21.49 64 0 85.49 0 112v288c0 26.51 21.49 48 48 48h416c26.51 0 48-21.49 48-48V112c0-26.51-21.49-48-48-48zm0 48v40.805c-22.422 18.259-58.168 46.651-134.587 106.49-16.841 13.247-50.201 45.072-73.413 44.701-23.208.375-56.579-31.459-73.413-44.701C106.18 199.465 70.425 171.067 48 152.805V112h416zM48 400V214.398c22.914 18.251 55.409 43.862 104.938 82.646 21.857 17.205 60.134 55.186 103.062 54.955 42.717.231 80.509-37.199 103.053-54.947 49.528-38.783 82.032-64.401 104.947-82.653V400H48z',
    text: 'info@pccs.edu.do',
    href: 'mailto:info@pccs.edu.do'
  },
  {
    icon: 'M172.268 501.67C26.97 291.031 0 269.413 0 192 0 85.961 85.961 0 192 0s192 85.961 192 192c0 77.413-26.97 99.031-172.268 309.67-9.535 13.774-29.93 13.773-39.464 0zM192 272c44.183 0 80-35.817 80-80s-35.817-80-80-80-80 35.817-80 80 35.817 80 80 80z',
    text: SCHOOL_ADDRESS,
    href: GOOGLE_MAPS_URL
  }
];