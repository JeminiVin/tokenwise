
import { describe, it, expect } from "vitest";
import {
  calculateWorkload,
  calculateTotals,
  type WorkloadInput
} from "./cost-engine";

const sample: WorkloadInput = {
  id: "test-1",
  provider: "OpenAI",
  model: "gpt-6-luna",
  requests: 10000,
  inputTokens: 1000,
  outputTokens: 500,
  task: "Chat",
  quality: "balanced",
  caching: 30,
  batch: 20
};

describe("TokenWise Cost Engine", () => {
  it("calculates baseline monthly cost", () => {
    const result = calculateWorkload({
      ...sample,
      caching: 0,
      batch: 0
    });

    expect(result.currentCost).toBeCloseTo(3.5);
  });

  it("calculates prompt caching savings", () => {
    const result = calculateWorkload(sample);

    expect(result.cacheSavings).toBeCloseTo(0.27);
  });

  it("calculates batch savings on remaining spend", () => {
    const result = calculateWorkload({
      ...sample,
      batch: 20
    });

    expect(result.batchSavings).toBeCloseTo(0.323);
  });

  it("does not double-count caching and batch savings", () => {
    const result = calculateWorkload({
      ...sample,
      provider: "Anthropic",
      model: "claude-haiku-5-5",
      caching: 30,
      batch: 20
    });

    expect(result.optimizedCost).toBeLessThanOrEqual(
      result.currentCost
    );

    expect(
      result.cacheSavings + result.batchSavings
    ).toBeLessThanOrEqual(result.currentCost);
  });

  it("handles unknown models safely", () => {
    const result = calculateWorkload({
      ...sample,
      model: "unknown-model"
    });

    expect(result.priced).toBe(false);
    expect(result.currentCost).toBe(0);
  });

  it("does not allow negative caching or batch percentages", () => {
    const result = calculateWorkload({
      ...sample,
      caching: -50,
      batch: -20
    });

    expect(result.cacheSavings).toBe(0);
    expect(result.batchSavings).toBe(0);
  });

  it("calculates multiple workloads", () => {
    const totals = calculateTotals([
      sample,
      { ...sample, id: "test-2" }
    ]);

    expect(totals.pricedCount).toBe(2);
    expect(totals.currentSpend).toBeCloseTo(7);
  });

  it("calculates annual savings correctly", () => {
    const totals = calculateTotals([sample]);

    expect(totals.annualSavings).toBeCloseTo(
      totals.totalSavings * 12
    );
  });

  // Additional accuracy tests

  it("does not apply GPT-4o caching below the 1024-token threshold", () => {
    const result = calculateWorkload({
      ...sample,
      provider: "OpenAI",
      model: "gpt-4o",
      requests: 40000,
      inputTokens: 2000,
      outputTokens: 500,
      caching: 30,
      batch: 0
    });

    expect(result.priced).toBe(true);
    expect(result.cacheSavings).toBe(0);
  });

  it("calculates batch savings only on post-cache spend", () => {
    const result = calculateWorkload({
      ...sample,
      caching: 0,
      batch: 20
    });

    expect(result.batchSavings).toBeCloseTo(
      result.currentCost * 0.5 * 0.2
    );
  });

  it("keeps committed-capacity savings separate from optimization savings", () => {
    const result = calculateWorkload(sample);

    expect(result.committedSavings).toBeCloseTo(
      result.optimizedCost * 0.2
    );

    expect(result.meterlineCost).toBeCloseTo(
      result.optimizedCost * 0.8
    );

    expect(
      result.committedSavings + result.meterlineCost
    ).toBeCloseTo(result.optimizedCost);
  });
});
