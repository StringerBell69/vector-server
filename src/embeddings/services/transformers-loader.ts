// This file handles dynamic ES module loading
export async function loadTransformers() {
  // Use Function constructor to prevent TypeScript from transpiling this
  const dynamicImport = new Function('specifier', 'return import(specifier)');
  return await dynamicImport('@xenova/transformers');
}
