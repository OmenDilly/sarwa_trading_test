/** Latest accepted trade for one instrument. Prices stay decimal strings from the wire. */
export type Quote = Readonly<{
  price: string | null;
  tradedAt: string | null;
  version: number;
  epoch: string;
  /** Percent change against the previous close, two decimals. */
  change?: string;
  /** Amount change against the previous close, two decimals. */
  amount?: string;
  /** The connection dropped. The value is the last one received. */
  stale?: boolean;
  closed?: boolean;
}>;
