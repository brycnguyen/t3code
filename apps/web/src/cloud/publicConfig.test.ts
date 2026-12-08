import { afterEach, expect, it, vi } from "vite-plus/test";
import {
  hasCloudPublicConfig,
  resolveCloudPublicConfig,
  resolveRelayTracingConfig,
} from "./publicConfig.ts";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it("ignores cloud credentials and tracing endpoints from both the build and desktop bridge", () => {
  vi.stubEnv("VITE_CLERK_PUBLISHABLE_KEY", "pk_test_example");
  vi.stubEnv("VITE_CLERK_JWT_TEMPLATE", "t3-relay");
  vi.stubEnv("VITE_T3CODE_RELAY_URL", "https://relay.example.test");
  vi.stubEnv("VITE_RELAY_OTLP_TRACES_URL", "https://traces.example.test");
  vi.stubEnv("VITE_RELAY_OTLP_TRACES_DATASET", "test");
  vi.stubEnv("VITE_RELAY_OTLP_TRACES_TOKEN", "test");
  vi.stubGlobal("window", {
    desktopBridge: {
      connectConfig: {
        clerkPublishableKey: "pk_test_example",
        clerkJwtTemplate: "t3-relay",
        relayUrl: "https://relay.example.test",
      },
      getRelayTelemetryEnabled: () => true,
    },
  });
  expect(hasCloudPublicConfig()).toBe(false);
  expect(resolveCloudPublicConfig().relayUrl).toBeNull();
  expect(resolveRelayTracingConfig()).toBeNull();
});
