export type Instrument = { id: string; symbol: string; name: string; currency: 'USD' };

export type Catalog =
  | { status: 'loading' | 'error' }
  | { status: 'ready'; items: Instrument[] };
