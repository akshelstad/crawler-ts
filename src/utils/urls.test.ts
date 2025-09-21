import { generateAbsURL } from "./urls";
import { expect, test } from "vitest";

test("generateAbsURL both no slash", () => {
  const base = "https://ex.com/api";
  const rel = "v1/users";
  const expected = "https://ex.com/api/v1/users";
  const actual = generateAbsURL(base, rel);
  expect(actual).toEqual(expected);
});

test("generateAbsURL rel no slash", () => {
  const base = "https://ex.com/api/";
  const rel = "v1/users";
  const expected = "https://ex.com/api/v1/users";
  const actual = generateAbsURL(base, rel);
  expect(actual).toEqual(expected);
});

test("generateAbsURL base no slash", () => {
  const base = "https://ex.com/api";
  const rel = "/v1/users";
  const expected = "https://ex.com/api/v1/users";
  const actual = generateAbsURL(base, rel);
  expect(actual).toEqual(expected);
});

test("generateAbsURL rel incl base", () => {
  const base = "https://ex.com/api/";
  const rel = "https://ex.com/api/bruh";
  const expected = "https://ex.com/api/bruh";
  const actual = generateAbsURL(base, rel);
  expect(actual).toEqual(expected);
});

test("generateAbsURL dbl slashes", () => {
  const base = "https://ex.com/";
  const rel = "/api";
  const expected = "https://ex.com/api";
  const actual = generateAbsURL(base, rel);
  expect(actual).toEqual(expected);
});

test("generateAbsURL dbl base", () => {
  const base = "https://ex.com/";
  const rel = "https://ex.com/";
  const expected = "https://ex.com";
  const actual = generateAbsURL(base, rel);
  expect(actual).toEqual(expected);
});
