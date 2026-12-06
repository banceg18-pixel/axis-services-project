/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** « true » : mode démo, sans backend (faux serveur dans src/mocks). */
  readonly VITE_MOCK_API?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
