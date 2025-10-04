import { Typography } from "@suid/material";
import { useQueryClient } from "@tanstack/solid-query";
import { createEffect, For, onCleanup } from "solid-js";
import { createSwapy } from "swapy";
import { getDisplayName } from "@/utils/bookmarks";
import { TabList } from "./TabList";

export const TabMain = (props: { node: chrome.bookmarks.BookmarkTreeNode }) => {
  const folders = () => (props.node.children ?? []).filter((n) => n.children);

  console.log(props.node);

  const queryClient = useQueryClient();

  let swapy: ReturnType<typeof createSwapy> | undefined;

  async function onElemRef(elem: HTMLDivElement) {
    console.log("creating swapy for", elem);
    // Swapy requires the element to be in the DOM
    await new Promise((r) => setTimeout(r, 100));
    if (swapy != null) {
      console.log("destroying existing swapy");
      swapy.destroy();
    }
    swapy = createSwapy(elem, {
      enabled: props.node.id !== "0",
    });
    let currentId: string | null = null;
    let currentIndex: number | null = null;
    swapy.onSwapStart((e) => {
      console.log("swap start", e);
      currentId = e.draggingItem;
      currentIndex = Number(e.fromSlot);
    });
    swapy.onSwapEnd(async (e) => {
      console.log("swap end", e);
      if (!e.hasChanged) {
        return;
      }
      if (currentId != null && currentIndex != null) {
        const slot = Number(
          e.slotItemMap.asArray.find((x) => x.item === currentId)?.slot || 0,
        );
        const index = slot + (slot > currentIndex ? 1 : 0);
        console.log("moving", currentId, "from", currentIndex, "to", index);
        await chrome.bookmarks
          .move(currentId, { index })
          .catch(() => window.location.reload());
        await queryClient.invalidateQueries();
      }
      currentId = null;
      currentIndex = null;
    });
  }

  createEffect(() => {
    console.log("TabMain props change - effect", props.node.id);
    const shouldEnable = props.node.id !== "0";
    if (swapy) {
      swapy.enable(shouldEnable);
      swapy.update();
    }
  });

  onCleanup(() => {
    console.log("TabMain cleanup");
    swapy?.destroy();
    swapy = undefined;
  });

  return (
    <div class="flex flex-col max-h-full">
      <Typography variant="h3">{getDisplayName(props.node)}</Typography>
      <div
        class="horizontal-scroller overflow-y-hidden overflow-x-auto flex-1 min-h-0 flex flex-col [&::-webkit-scrollbar]:hidden"
        onwheel={(e) => {
          e.currentTarget.scrollBy({ left: e.deltaY });
          e.preventDefault();
          e.stopPropagation();
        }}
      >
        <div
          class="track flex gap-4 h-full min-h-0 items-stretch w-max"
          ref={onElemRef}
        >
          <For each={folders()}>
            {(folder, index) => (
              <TabList node={folder} data-swapy-slot={`${index()}`} />
            )}
          </For>
        </div>
      </div>
    </div>
  );
};
