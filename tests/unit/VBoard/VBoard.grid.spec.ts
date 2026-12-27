import { describe, it, expect } from "vitest";
import { mount } from "@vue/test-utils";
import VBoard from "@/components/reversi/VBoard.vue";
import { Board, Point } from "@/models/reversi";

function mountBoard(validMoves: Point[] = []) {
  return mount(VBoard, { props: { board: new Board(), validMoves } });
}

describe("VBoard の ARIA grid 構造", () => {
  it("盤面は role='grid'", () => {
    expect(mountBoard().find(".board").attributes("role")).toBe("grid");
  });

  it("盤面には aria-label が付く", () => {
    // grid は名前を持たないと axe の aria-required-attr 相当で読み上げが曖昧になる
    expect(mountBoard().find(".board").attributes("aria-label")).toBe(
      "リバーシの盤面",
    );
  });

  it("role='row' が 8 行ある", () => {
    expect(mountBoard().findAll('[role="row"]').length).toBe(8);
  });

  it("role='gridcell' が 64 マスある", () => {
    // 合法手でないマスも gridcell にする。盤面全体を走査できるようにするため
    expect(mountBoard().findAll('[role="gridcell"]').length).toBe(64);
  });

  it("有効手の有無にかかわらず gridcell の数は変わらない", () => {
    const wrapper = mountBoard([new Point(3, 2), new Point(2, 3)]);
    expect(wrapper.findAll('[role="gridcell"]').length).toBe(64);
    expect(wrapper.findAll("button.cell-wrapper").length).toBe(2);
  });

  it("grid の直下はすべて row（gridcell が row を飛ばして並ばない）", () => {
    // aria-required-parent / aria-required-children を満たすための構造。
    // grid > row > gridcell の 3 段を崩すと axe が落ちる
    const wrapper = mountBoard();
    const grid = wrapper.find('[role="grid"]').element;
    const children = Array.from(grid.children);
    expect(children.length).toBe(8);
    expect(
      children.every((el) => el.getAttribute("role") === "row"),
    ).toBe(true);
  });
});
