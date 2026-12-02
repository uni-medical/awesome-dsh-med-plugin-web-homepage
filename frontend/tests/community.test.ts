import { describe, expect, it } from "vitest";
import { CONTACTS, CONTRIBUTION_KEYS, ISSUES_URL, PULLS_URL, UPSTREAM_REPOSITORY, UPSTREAM_URL, communityCopy, issueUrl } from "../src/lib/community";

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
    expect(UPSTREAM_URL).toBe("https://github.com/uni-medical/Sage-Med-Harness");
    expect(ISSUES_URL).toBe("https://github.com/uni-medical/Sage-Med-Harness/issues");
    expect(PULLS_URL).toBe("https://github.com/uni-medical/Sage-Med-Harness/pulls");
    for (const key of CONTRIBUTION_KEYS) {
      const url = new URL(issueUrl(communityCopy.en.ways[key]));
      expect(`${url.origin}${url.pathname}`).toBe("https://github.com/uni-medical/Sage-Med-Harness/issues/new");
      expect(url.searchParams.get("title")).toBe(communityCopy.en.ways[key].issueTitle);
      for (const field of communityCopy.en.ways[key].issueFields) expect(url.searchParams.get("body")).toContain(field);
    }
  });

  it("lists the two contacts by name and email: Jiashi Lin, then Ziyan Huang", () => {
    expect(CONTACTS.map(contact => [contact.name, contact.email])).toEqual([
      ["Jiashi Lin", "linjiashi01@outlook.com"],
      ["Ziyan Huang", "huangziyan@pjlab.org.cn"],
    ]);
    expect(JSON.stringify(communityCopy)).not.toMatch(/Paper2Plugin|admission|准入|不代表/);
  });

  it("drops the GitHub-account note and the issues explanation", () => {
    for (const locale of ["en", "zh"] as const) {
      expect(communityCopy[locale]).not.toHaveProperty("contributeIntro");
      expect(communityCopy[locale]).not.toHaveProperty("contactIssuesText");
    }
    expect(JSON.stringify(communityCopy)).not.toMatch(/GitHub 账号|GitHub account|一起看到回复/);
  });
});
