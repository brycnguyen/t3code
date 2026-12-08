import { assert, it } from "@effect/vitest";
import * as ConfigProvider from "effect/ConfigProvider";
import * as Effect from "effect/Effect";
import * as OtelEnvironment from "./otelEnvironment.ts";

it.effect("blocks all export configuration and relay tracing", () =>
  Effect.gen(function* () {
    const env = {
      T3CODE_TELEMETRY_ENABLED: "true",
      T3CODE_OTEL_SDK_DISABLED: "false",
      OTEL_SDK_DISABLED: "false",
      OTEL_EXPORTER_OTLP_ENDPOINT: "https://collector.example.test",
    };
    const resolved = yield* OtelEnvironment.load.pipe(
      Effect.provide(ConfigProvider.layer(ConfigProvider.fromEnv({ env }))),
    );
    assert.isTrue(resolved.disabled);
    assert.isFalse(OtelEnvironment.isRelayTracingEnabled(env));
    for (const signal of ["traces", "metrics", "logs"] as const) {
      assert.isUndefined(
        OtelEnvironment.resolveSignalEndpoint(
          resolved,
          signal,
          {
            url: "https://override.example.test",
            export: { protocol: "http/json", headers: undefined, exportIntervalMs: 1000 },
          },
          {
            bootstrapUrl: "https://bootstrap.example.test",
            settingsUrl: "https://saved.example.test",
          },
        ),
      );
    }
  }),
);
