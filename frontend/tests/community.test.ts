import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { AUTHORS, CONTACT_EMAIL, CONTRIBUTION_WAYS, SITE_REPOSITORY, communityCopy, issueUrl } from "../src/lib/community";

const templateDir = resolve(__dirname, "../../.github/ISSUE_TEMPLATE");

describe("community page", () => {
  it("offers the same structure in both languages", () => {
    expect(Object.keys(communityCopy.zh).sort()).toEqual(Object.keys(communityCopy.en).sort());
    for (const way of CONTRIBUTION_WAYS) {
      expect(communityCopy.en.ways[way.key]).toBeDefined();
      expect(communityCopy.zh.ways[way.key]).toBeDefined();
      expect(communityCopy.en.ways[way.key].steps).toHaveLength(communityCopy.zh.ways[way.key].steps.length);
    }
  });

  it("keeps the English copy free of Chinese", () => {
    expect(JSON.stringify(communityCopy.en)).not.toMatch(/[㐀-鿿]/);
  });

  it("links every contribution route to an issue template that exists in the site repository", () => {
    expect(SITE_REPOSITORY).toBe("uni-medical/sage-med-harness-homepage");
    for (const way of CONTRIBUTION_WAYS) {
      if (!way.template) continue;
      expect(existsSync(resolve(templateDir, way.template))).toBe(true);
      expect(issueUrl(way.template)).toBe(`https://github.com/${SITE_REPOSITORY}/issues/new?template=${way.template}`);
    }
    expect(readFileSync(resolve(templateDir, "config.yml"), "utf8")).toContain(CONTACT_EMAIL);
  });

  it("lists the paper's authors in order with the equal-contribution and corresponding marks", () => {
    expect(AUTHORS.map(author => author.name)).toEqual(["Jiashi Lin", "Jianghan Shen", "Chenyu Wang", "Jie Huang", "Yiling Zhou", "Junzhi Ning", "Shaocong Wei", "Yirong Chen", "Ziyan Huang"]);
    expect(AUTHORS.filter(author => author.equal).map(author => author.name)).toEqual(["Jiashi Lin", "Jianghan Shen"]);
    expect(AUTHORS.filter(author => author.corresponding).map(author => author.name)).toEqual(["Ziyan Huang"]);
    expect(CONTACT_EMAIL).toBe("huangziyan@pjlab.org.cn");
  });
});
