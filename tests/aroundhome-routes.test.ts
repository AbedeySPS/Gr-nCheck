import { beforeEach, it, expect, vi } from "vitest";
import type { APIContext } from "astro";
const mocks = vi.hoisted(() => ({
  save: vi.fn(),
  ga: vi.fn(),
  dispatch: vi.fn(),
}));
vi.mock("../src/lib/anfrage-speichern", () => ({
  anfrageSpeichern: mocks.save,
}));
vi.mock("../src/lib/ga4-measurement-protocol", () => ({
  sendGenerateLead: mocks.ga,
  generateClientId: () => "test-client",
}));
vi.mock("../src/lib/aroundhome/store", () => ({ deliveryStore: {} }));
vi.mock("../src/lib/aroundhome/dispatch", () => ({
  dispatchLead: mocks.dispatch,
}));
import { leadRoute, submissionHash } from "../src/lib/aroundhome/lead-process";
import { PRODUCTS, FORM_VERSION, type Category } from "../src/lib/aroundhome/shared";
import { form, ID } from "./fixtures";
beforeEach(() => {
  vi.clearAllMocks();
  mocks.save.mockResolvedValue({
    ok: true,
    id: ID,
    neu: true,
    attributionVerworfen: false,
  });
  mocks.ga.mockResolvedValue(false);
  mocks.dispatch.mockResolvedValue("disabled");
});
async function post(
  category: Category,
  body = form(category),
  headers = { "Content-Type": "application/json" },
) {
  return await leadRoute(category)({
    request: new Request("https://www.xn--grncheck-75a.de/api/test", {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    }),
  } as APIContext);
}
it.each(Object.keys(PRODUCTS) as Category[])(
  "%s saves validated data with consent evidence",
  async (category) => {
    const response = await post(category);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    const [table, row] = mocks.save.mock.calls[0];
    expect(table).toBe(PRODUCTS[category].table);
    expect(row).toMatchObject({
      submission_key: ID,
      aroundhome_consent: true,
      recipient: "aroundhome",
      aroundhome_status: "pending",
    });
    expect(row.submission_hash).toMatch(/^[a-f0-9]{64}$/);
  },
);
it("without Aroundhome consent no partner dispatch occurs", async () => {
  const body = form("photovoltaik");
  body.aroundhomeConsentAccepted = false;
  body.aroundhomeConsentVersion = null;
  expect((await post("photovoltaik", body)).status).toBe(200);
  expect(mocks.dispatch).not.toHaveBeenCalled();
  expect(mocks.save.mock.calls[0][1].aroundhome_status).toBeNull();
});
it("keeps phone prequalification under operator control", async () => {
  const body = { ...form("photovoltaik"), telefon_vorqualifiziert_am: "2026-11-30" };
  expect((await post("photovoltaik", body)).status).toBe(200);
  const [, row, attribution] = mocks.save.mock.calls[0];
  expect(row).not.toHaveProperty("telefon_vorqualifiziert_am");
  expect(attribution).not.toHaveProperty("telefon_vorqualifiziert_am");
});
it("stores readable form values in the existing columns and the mapping separately", async () => {
  const body = form("photovoltaik");
  body.roofType = "walmdach";
  body.roofDirection = "ost-west";
  expect((await post("photovoltaik", body)).status).toBe(200);
  const row = mocks.save.mock.calls[0][1];
  expect(row.form_version).toBe(FORM_VERSION);
  expect(row.dachtyp).toBe("walmdach");
  expect(row.ausrichtung).toBe("ost-west");
  expect(
    row.aroundhome_answers.questions["feb36d3079b90135e9883ca82a146178"],
  ).toEqual(["44a1f9c00841013ae83d1ab74394affc"]);
  expect(row).not.toHaveProperty("aroundhome_extra_answers");
});
it("database error does not dispatch or announce a conversion", async () => {
  mocks.save.mockResolvedValue({ ok: false });
  expect((await post("photovoltaik")).status).toBe(500);
  expect(mocks.ga).not.toHaveBeenCalled();
  expect(mocks.dispatch).not.toHaveBeenCalled();
});
it("a conflict cannot overwrite already stored consent/data", async () => {
  mocks.save.mockResolvedValue({ ok: false, konflikt: true });
  expect((await post("photovoltaik")).status).toBe(409);
  expect(mocks.dispatch).not.toHaveBeenCalled();
});
it("repeated successful request never produces a second GA4 event", async () => {
  mocks.save.mockResolvedValue({ ok: true, id: ID, neu: false });
  expect((await post("photovoltaik")).status).toBe(200);
  expect(mocks.ga).not.toHaveBeenCalled();
});
it("partner errors do not change successful internal receipt", async () => {
  mocks.dispatch.mockRejectedValue(new Error("failure"));
  vi.spyOn(console, "error").mockImplementation(() => {});
  expect((await post("photovoltaik")).status).toBe(200);
});
it("rejects a fake option before storage", async () => {
  const body = form("photovoltaik");
  body.roofType = "fake";
  expect((await post("photovoltaik", body)).status).toBe(400);
  expect(mocks.save).not.toHaveBeenCalled();
});
it("rejects wrong consent version and oversized or non-JSON payloads", async () => {
  const body = form("photovoltaik");
  body.aroundhomeConsentVersion = "old";
  expect((await post("photovoltaik", body)).status).toBe(400);
  expect(
    (
      await post("photovoltaik", form("photovoltaik"), {
        "Content-Type": "text/plain",
      })
    ).status,
  ).toBe(400);
  expect(
    (
      await post("photovoltaik", {
        ...form("photovoltaik"),
        extra: "x".repeat(40000),
      })
    ).status,
  ).toBe(400);
  expect(mocks.save).not.toHaveBeenCalled();
});
it("submission identity hashes ignore object key order but detect changed consent", () => {
  expect(submissionHash({ a: 1, b: 2 })).toBe(submissionHash({ b: 2, a: 1 }));
  expect(submissionHash({ consent: true })).not.toBe(
    submissionHash({ consent: false }),
  );
});
