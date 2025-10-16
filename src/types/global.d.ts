/* eslint-disable @typescript-eslint/no-explicit-any */
declare global {
  var mongooseCache: {
    conn: any | null;
    promise: Promise<any> | null;
  } | undefined;
}