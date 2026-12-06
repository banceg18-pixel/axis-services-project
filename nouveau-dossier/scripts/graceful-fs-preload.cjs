// Patches Node's fs module in-place with graceful-fs, which queues file opens
// instead of throwing EMFILE when too many are attempted concurrently. Needed
// on Windows: the ~27k generated route files under src/app exceed the CRT's
// default open-file-handle table size that Next.js's build hits all at once.
// Loaded via `node -r ./scripts/graceful-fs-preload.cjs` before Next's own
// require("fs") calls, so every consumer sharing Node's module cache benefits.
const fs = require("fs");
const gracefulFs = require("graceful-fs");
gracefulFs.gracefulify(fs);
