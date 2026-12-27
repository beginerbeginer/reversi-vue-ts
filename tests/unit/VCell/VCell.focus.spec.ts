import { describe, it, expect } from "vitest";
import { mount } from "@vue/test-utils";
import VCell from "@/components/reversi/VCell.vue";
import { Cell, CellState } from "@/models/reversi";

describe("VCell の roving tabindex", () => {
  it("フォーカス対象のセルは tabindex='0'", () => {
    const cell = new Cell(3, 2);
    const wrapper = mount(VCell, {
      props: { cell, isValid: true, isFocused: true },
    });
    expect(wrapper.find(".cell-wrapper").attributes("tabindex")).toBe("0");
  });

  it("フォーカス対象でないセルは tabindex='-1'", () => {
    // Tab 1 回で盤に入り、以降は矢印キーで動かす。全セルを Tab 順に並べると
    // 盤を抜けるまでに 64 回 Tab を押すことになるため
    const cell = new Cell(3, 2);
    const wrapper = mount(VCell, {
      props: { cell, isValid: true, isFocused: false },
    });
    expect(wrapper.find(".cell-wrapper").attributes("tabindex")).toBe("-1");
  });

  it("置けないセルも tabindex を持ち、キーボードで到達できる", () => {
    const cell = new Cell(0, 0);
    const wrapper = mount(VCell, {
      props: { cell, isValid: false, isFocused: true },
    });
    expect(wrapper.find("div.cell-wrapper").attributes("tabindex")).toBe("0");
  });

  it("石のあるセルも tabindex を持つ", () => {
    const cell = new Cell(3, 3);
    cell.state = CellState.White;
    const wrapper = mount(VCell, {
      props: { cell, isValid: false, isFocused: false },
    });
    expect(wrapper.find("div.cell-wrapper").attributes("tabindex")).toBe("-1");
  });

  it("isFocused を省略した場合は tabindex='-1' になる", () => {
    // 盤を介さず VCell 単体で使われても Tab 順を汚さないようにする
    const cell = new Cell(1, 1);
    const wrapper = mount(VCell, { props: { cell, isValid: false } });
    expect(wrapper.find(".cell-wrapper").attributes("tabindex")).toBe("-1");
  });

  describe("座標の data 属性", () => {
    it("セルは data-x / data-y に 0 始まりの座標を持つ", () => {
      // 盤面側が focusin の発生元からフォーカス位置を復元するために使う
      const cell = new Cell(5, 2);
      const wrapper = mount(VCell, { props: { cell, isValid: false } });
      const el = wrapper.find(".cell-wrapper");
      expect(el.attributes("data-x")).toBe("5");
      expect(el.attributes("data-y")).toBe("2");
    });

    it("有効手セルにも data-x / data-y が付く", () => {
      const cell = new Cell(3, 2);
      const wrapper = mount(VCell, { props: { cell, isValid: true } });
      const el = wrapper.find("button.cell-wrapper");
      expect(el.attributes("data-x")).toBe("3");
      expect(el.attributes("data-y")).toBe("2");
    });
  });
});
