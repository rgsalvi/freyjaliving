import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": import.meta.dirname } },
  // The database tests share one database, so test files take turns.
  test: { fileParallelism: false },
});
