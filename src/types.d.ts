declare module "pdf-parse/lib/pdf-parse.js" {
  const parse: (data: Uint8Array) => Promise<{ text: string }>;
  export default parse;
}
