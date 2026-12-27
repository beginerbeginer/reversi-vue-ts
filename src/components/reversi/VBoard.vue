<template>
  <!-- grid > row > gridcell の 3 段で盤面の構造を伝える。
       ロールが無いと 64 個のマスが平坦に並ぶだけで、行列の位置関係が読めないため。
       tabindex は -1。Tab 順はセル側の roving tabindex に持たせるので 0 にはしないが、
       属性自体を外すと vuejs-accessibility/interactive-supports-focus が落ちるため -->
  <div
    ref="gridEl"
    class="board"
    role="grid"
    tabindex="-1"
    aria-label="リバーシの盤面"
    @keydown="onKeydown"
    @focusin="onFocusIn"
  >
    <VRow
      v-for="row in board.rows"
      :key="row.num"
      :row="row"
      :valid-moves="validMoves"
      :focused="focused"
    />
  </div>
</template>

<script setup lang="ts">
import { nextTick, ref } from "vue";
import VRow from "@/components/reversi/VRow.vue";
import { useBoardFocus } from "@/composables/useBoardFocus";
import { type Board, type Point } from "@/models/reversi";

// validMoves は VGame（store を知る層）から受け取り VRow へ中継するだけ
defineProps<{ board: Board; validMoves: Point[] }>();

const gridEl = ref<HTMLElement | null>(null);

// フォーカス位置は盤面が持つ。キー入力は grid 要素でまとめて受けるため、
// 各セルから親へ通知する必要がなく、props の一方向だけで閉じる
const { focused, setFocused, moveFocus } = useBoardFocus();

async function onKeydown(event: KeyboardEvent) {
  if (!moveFocus(event.key)) return;
  event.preventDefault();
  // nextTick を使う。DOM 更新前に querySelector すると
  // 移動前のセルを掴んでしまいフォーカスが動かないため
  await nextTick();
  gridEl.value?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
}

// クリックや外部からのフォーカスでも roving tabindex を追従させる。
// ずれたままだと Tab で盤に戻ったとき直前に見ていた場所と違うマスに飛ぶ
function onFocusIn(event: FocusEvent) {
  const cell = (event.target as HTMLElement | null)?.closest<HTMLElement>(
    "[data-x]",
  );
  if (!cell) return;
  setFocused(Number(cell.dataset.x), Number(cell.dataset.y));
}
</script>

<style scoped>
/* 親幅まで縮むが 8 セル分(64px×8)を上限に保つ。狭幅画面でのはみ出しを防ぎ、
   デスクトップでは従来の固定サイズと同じ見た目を維持するため */
.board {
  width: 100%;
  max-width: 512px;
}
</style>
