// next-intl's plugin loads @swc/core, whose native addon (1.16+) copies its
// binary into a cache folder and refuses folders that other principals may
// overwrite. On this workstation %LOCALAPPDATA% inherits such a permission
// (an application sandbox group), so the default cache is rejected and
// `next dev` / `next build` fail. A cache inside the project avoids it.
// Imported first by next.config.ts; harmless on other machines.
process.env.SWC_NATIVE_BINDING_CACHE ??= `${__dirname}/../node_modules/.cache/swc`;
