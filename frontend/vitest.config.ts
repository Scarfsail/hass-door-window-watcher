import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        include: ["cards/**/*.test.ts", "config-editor/**/*.test.ts"],
    },
});
