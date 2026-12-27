import { describe, it, expect } from "vitest";
import { mount } from "@vue/test-utils";
import VBoard from "@/components/reversi/VBoard.vue";
import { Board } from "@/models/reversi";

function mountBoard() {
  // attachTo を付けないと document.activeElement が追えず、
  // tabindex の切り替えだけで実フォーカスの移動を確認できないため
  return mount(VBoard, {
    props: { board: new Board(), validMoves: [] },
    attachTo: document.body,
  });
}

// VBoard はテンプレート先頭のコメントによりフラグメント扱いになり、
// wrapper.element が VTU のコンテナ div を指す。grid 要素を取り違えると
// dispatchEvent がハンドラに届かず「素通りしたのに成功」になるため常に .board を使う
function grid(wrapper: ReturnType<typeof mountBoard>) {
  return wrapper.find(".board").element;
}

function tabbable(wrapper: ReturnType<typeof mountBoard>) {
  const el = grid(wrapper).querySelector<HTMLElement>('[tabindex="0"]');
  return el ? { x: el.dataset.x, y: el.dataset.y } : null;
}

function dispatchKey(wrapper: ReturnType<typeof mountBoard>, key: string) {
  const event = new KeyboardEvent("keydown", {
    key,
    bubbles: true,
    cancelable: true,
  });
  grid(wrapper).dispatchEvent(event);
  return event;
}

describe("VBoard のキーボード操作", () => {
  it("Tab で入れるセルは常に 1 つだけ", () => {
    const wrapper = mountBoard();
    expect(grid(wrapper).querySelectorAll('[tabindex="0"]').length).toBe(1);
    wrapper.unmount();
  });

  it("初期状態では左上 (0,0) が Tab の入口になる", () => {
    const wrapper = mountBoard();
    expect(tabbable(wrapper)).toEqual({ x: "0", y: "0" });
    wrapper.unmount();
  });

  it("ArrowRight で Tab の入口が右隣に移る", async () => {
    const wrapper = mountBoard();
    await wrapper.find(".board").trigger("keydown", { key: "ArrowRight" });
    expect(tabbable(wrapper)).toEqual({ x: "1", y: "0" });
    wrapper.unmount();
  });

  it("ArrowDown で Tab の入口が真下に移る", async () => {
    const wrapper = mountBoard();
    await wrapper.find(".board").trigger("keydown", { key: "ArrowDown" });
    expect(tabbable(wrapper)).toEqual({ x: "0", y: "1" });
    wrapper.unmount();
  });

  it("矢印キーを押すと実際の DOM フォーカスも移動する", async () => {
    const wrapper = mountBoard();
    await wrapper.find(".board").trigger("keydown", { key: "ArrowDown" });
    const active = document.activeElement as HTMLElement;
    expect(active.dataset.x).toBe("0");
    expect(active.dataset.y).toBe("1");
    wrapper.unmount();
  });

  it("矢印キーは既定動作を抑止する", () => {
    // 抑止しないと盤面を動かすたびにページがスクロールしてしまうため
    const wrapper = mountBoard();
    expect(dispatchKey(wrapper, "ArrowDown").defaultPrevented).toBe(true);
    wrapper.unmount();
  });

  it("矢印以外のキーは既定動作を抑止しない", () => {
    // Enter は VCell 側の着手ハンドラに渡す必要があるため盤面では触らない
    const wrapper = mountBoard();
    expect(dispatchKey(wrapper, "Enter").defaultPrevented).toBe(false);
    wrapper.unmount();
  });

  it("セルがフォーカスされると Tab の入口がそのセルに追従する", async () => {
    // クリックで別セルに移ったあと Tab で戻ると元の位置に飛ぶのを防ぐ
    const wrapper = mountBoard();
    const target = grid(wrapper).querySelector<HTMLElement>(
      '[data-x="4"][data-y="6"]',
    );
    target?.focus();
    await wrapper.vm.$nextTick();
    expect(tabbable(wrapper)).toEqual({ x: "4", y: "6" });
    wrapper.unmount();
  });
});
