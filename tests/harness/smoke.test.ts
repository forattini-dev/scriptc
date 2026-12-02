import { expect, test } from "vitest";
import { VERSION } from "@reddb-io/js-rust-compiler";

test("workspace wiring", () => {
  expect(VERSION).toBe("0.0.1");
});
