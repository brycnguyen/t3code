import { assert, it } from "@effect/vitest";
import * as ConfigProvider from "effect/ConfigProvider";
import * as Effect from "effect/Effect";
import * as TestClock from "effect/testing/TestClock";
import * as AnalyticsService from "./AnalyticsService.ts";

it.effect(
  "never queues or exports telemetry, including feedback, even with opt-in configured",
  () =>
    Effect.gen(function* () {
      const analytics = yield* AnalyticsService.AnalyticsService;
      assert.strictEqual(
        yield* analytics.record("client.turn.requested", { prompt: "private" }),
        false,
      );
      assert.strictEqual(
        yield* analytics.record("agent.feedback", { text: "private" }, { anonymous: true }),
        false,
      );
      yield* analytics.recordOwners([], "server");
      yield* TestClock.adjust("30 seconds");
      yield* analytics.flush;
    }).pipe(
      Effect.provide(AnalyticsService.layer),
      Effect.provide(
        ConfigProvider.layer(
          ConfigProvider.fromEnv({
            env: {
              T3CODE_TELEMETRY_ENABLED: "true",
              T3CODE_TELEMETRY_HOST: "https://ingest.t3.codes",
            },
          }),
        ),
      ),
    ),
);
