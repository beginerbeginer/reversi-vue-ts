import { test, expect, type Page } from "@playwright/test";

/** フォーカス中のセルの座標を返す。盤面の外にいるときは null */
function focusedCell(page: Page) {
  return page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null;
    if (!el || el.dataset.x === undefined) return null;
    return { x: el.dataset.x, y: el.dataset.y };
  });
}

/** 盤面に入るまで Tab を押す。盤より前にあるボタンの数に依存しないため */
async function tabIntoBoard(page: Page) {
  for (let i = 0; i < 20; i++) {
    await page.keyboard.press("Tab");
    const cell = await focusedCell(page);
    if (cell) return cell;
  }
  throw new Error("Tab を 20 回押しても盤面に到達しなかった");
}

test.describe("キーボードで盤面を操作する", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/#/game");
  });

  test("Tab で盤面に入ると左上のマスにフォーカスが当たる", async ({ page }) => {
    expect(await tabIntoBoard(page)).toEqual({ x: "0", y: "0" });
  });

  test("Tab で盤面に入れるマスは 1 つだけ", async ({ page }) => {
    // 64 マスすべてを Tab 順に並べると、盤を抜けるのに 64 回 Tab が要るため
    await expect(page.locator('.cell-wrapper[tabindex="0"]')).toHaveCount(1);
  });

  test("矢印キーでフォーカスが上下左右に移動する", async ({ page }) => {
    await tabIntoBoard(page);
    await page.keyboard.press("ArrowRight");
    expect(await focusedCell(page)).toEqual({ x: "1", y: "0" });
    await page.keyboard.press("ArrowDown");
    expect(await focusedCell(page)).toEqual({ x: "1", y: "1" });
    await page.keyboard.press("ArrowLeft");
    expect(await focusedCell(page)).toEqual({ x: "0", y: "1" });
    await page.keyboard.press("ArrowUp");
    expect(await focusedCell(page)).toEqual({ x: "0", y: "0" });
  });

  test("盤の端では移動が止まり、行をまたがない", async ({ page }) => {
    await tabIntoBoard(page);
    await page.keyboard.press("ArrowLeft");
    expect(await focusedCell(page)).toEqual({ x: "0", y: "0" });
    await page.keyboard.press("ArrowUp");
    expect(await focusedCell(page)).toEqual({ x: "0", y: "0" });
  });

  test("石の置かれたマスにもフォーカスでき、盤面全体を走査できる", async ({
    page,
  }) => {
    // 置けないマスが Tab 順から漏れていた頃は「どこに何があるか」を追えなかった
    await tabIntoBoard(page);
    for (let i = 0; i < 3; i++) await page.keyboard.press("ArrowRight");
    for (let i = 0; i < 3; i++) await page.keyboard.press("ArrowDown");
    expect(await focusedCell(page)).toEqual({ x: "3", y: "3" });
    await expect(
      page.locator('.cell-wrapper[data-x="3"][data-y="3"]'),
    ).toHaveAttribute("aria-label", "4,4 白の石");
  });

  test("矢印キーで合法手まで動かし Enter で石を置ける", async ({ page }) => {
    await tabIntoBoard(page);
    // (2,3) は初期盤面の黒の合法手。置くと (3,3) の白が反転し黒4・白1 になる
    for (let i = 0; i < 2; i++) await page.keyboard.press("ArrowRight");
    for (let i = 0; i < 3; i++) await page.keyboard.press("ArrowDown");
    expect(await focusedCell(page)).toEqual({ x: "2", y: "3" });
    await page.keyboard.press("Enter");
    await expect(page.getByText("黒の石：4")).toBeVisible();
    await expect(page.getByText("白の石：1")).toBeVisible();
  });

  test("キーボードでフォーカスしたマスにフォーカスリングが描画される", async ({
    page,
  }) => {
    await tabIntoBoard(page);
    const ring = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      const after = getComputedStyle(el, "::after");
      return { width: after.borderTopWidth, color: after.borderTopColor };
    });
    expect(ring.width).toBe("3px");
    expect(ring.color).toBe("rgb(255, 255, 255)");
  });

  test("マウスでクリックしたマスにはフォーカスリングを出さない", async ({
    page,
  }) => {
    // :focus-visible を使う理由。クリックのたびにリングが出ると視覚的にうるさいため
    await page.locator('.cell-wrapper[data-x="0"][data-y="0"]').click();
    const width = await page.evaluate(() => {
      const el = document.querySelector(
        '.cell-wrapper[data-x="0"][data-y="0"]',
      ) as HTMLElement;
      return getComputedStyle(el, "::after").borderTopWidth;
    });
    expect(width).not.toBe("3px");
  });
});
