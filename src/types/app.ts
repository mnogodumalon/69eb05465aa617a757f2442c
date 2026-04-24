// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export type LookupValue = { key: string; label: string };
export type GeoLocation = { lat: number; long: number; info?: string };

export interface DateiUpload {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    hinweise?: string;
    vertraulich?: boolean;
    vorname?: string;
    nachname?: string;
    email?: string;
    organisation?: string;
    datei_titel?: string;
    datei_beschreibung?: string;
    datei_typ?: LookupValue;
    datei_version?: string;
    upload_datum?: string; // Format: YYYY-MM-DD oder ISO String
    binaerdatei?: string;
  };
}

export const APP_IDS = {
  DATEI_UPLOAD: '69eb053a7ea8119f2f871a3c',
} as const;


export const LOOKUP_OPTIONS: Record<string, Record<string, {key: string, label: string}[]>> = {
  'datei_upload': {
    datei_typ: [{ key: "binaer_allgemein", label: "Binärdatei (allgemein)" }, { key: "ausfuehrbar", label: "Ausführbare Datei (.exe, .bin)" }, { key: "archiv", label: "Komprimiertes Archiv (.zip, .tar, .gz)" }, { key: "datenbank", label: "Datenbankdatei" }, { key: "firmware", label: "Firmware / Image" }, { key: "sonstiges", label: "Sonstiges" }],
  },
};

export const FIELD_TYPES: Record<string, Record<string, string>> = {
  'datei_upload': {
    'hinweise': 'string/textarea',
    'vertraulich': 'bool',
    'vorname': 'string/text',
    'nachname': 'string/text',
    'email': 'string/email',
    'organisation': 'string/text',
    'datei_titel': 'string/text',
    'datei_beschreibung': 'string/textarea',
    'datei_typ': 'lookup/select',
    'datei_version': 'string/text',
    'upload_datum': 'date/date',
    'binaerdatei': 'file',
  },
};

type StripLookup<T> = {
  [K in keyof T]: T[K] extends LookupValue | undefined ? string | LookupValue | undefined
    : T[K] extends LookupValue[] | undefined ? string[] | LookupValue[] | undefined
    : T[K];
};

// Helper Types for creating new records (lookup fields as plain strings for API)
export type CreateDateiUpload = StripLookup<DateiUpload['fields']>;