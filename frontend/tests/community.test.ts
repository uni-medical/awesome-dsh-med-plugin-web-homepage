import { describe, expect, it } from "vitest";
import { CONTACT_EMAIL, CONTRIBUTION_KEYS, ISSUES_URL, PULLS_URL, UPSTREAM_REPOSITORY, communityCopy, issueUrl } from "../src/lib/community";

describe("community page", () => {
  it("offers the same structure in both languages", () => {
    expect(Object.keys(communityCopy.zh).sort()).toEqual(Object.keys(communityCopy.en).sort());
    for (const key of CONTRIBUTION_KEYS) {
      expect(communityCopy.en.ways[key].steps).toHaveLength(communityCopy.zh.ways[key].steps.length);
      expect(communityCopy.en.ways[key].issueFields).toHaveLength(communityCopy.zh.ways[key].issueFields.length);
    }
  });

  it("keeps the English copy free of Chinese", () => {
    expect(JSON.stringify(communityCopy.en)).not.toMatch(/[㐀-鿿]/);
  });

  it("sends every contribution route to the Sage-Med-Harness repository with a pre-filled issue", () => {
    expect(UPSTREAM_REPOSITORY).toBe("uni-medical/Sage-Med-Harness");
    expect(ISSUES_URL).toBe("https://github.com/uni-medical/Sage-Med-Harness/issues");
    expect(PULLS_URL).toBe("https://github.com/uni-medical/Sage-Med-Harness/pulls");
    for (const key of CONTRIBUTION_KEYS) {
      const url = new URL(issueUrl(communityCopy.en.ways[key]));
      expect(`${url.origin}${url.pathname}`).toBe("https://github.com/uni-medical/Sage-Med-Harness/issues/new");
      expect(url.searchParams.get("title")).toBe(communityCopy.en.ways[key].issueTitle);
      for (const field of communityCopy.en.ways[key].issueFields) expect(url.searchParams.get("body")).toContain(field);
    }
  });

  it("shows no team names, no admission flow and keeps one contact address", () => {
    const text = JSON.stringify(communityCopy);
    for (const name of ["Jiashi", "Jianghan", "Ziyan", "Junzhi"]) expect(text).not.toContain(name);
    expect(text).not.toMatch(/Paper2Plugin|admission|准入|不代表/);
    expect(CONTACT_EMAIL).toBe("huangziyan@pjlab.org.cn");
  });
});
