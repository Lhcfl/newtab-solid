import { TextField, Typography } from "@suid/material";
import { useQueryClient } from "@tanstack/solid-query";
import { createEffect, createSignal, For, onCleanup, Show } from "solid-js";
import { createSwapy } from "swapy";
import { getDisplayName } from "@/utils/bookmarks";
import { TabList } from "./TabList";

const TabTitle = (props: { node: chrome.bookmarks.BookmarkTreeNode }) => {
  const [editing, setEditing] = createSignal(false);
  const [title, setTitle] = createSignal(props.node.title);

  const queryClient = useQueryClient();

  async function checkAndCommit() {
    setEditing(false);
    if (title() !== props.node.title) {
      console.log("updating title from", props.node.title, "to", title());
      await chrome.bookmarks.update(props.node.id, {
        title: title(),
      });
      await queryClient.invalidateQueries();
    }
  }

  return (
    <Show
      when={editing()}
      fallback={
        <Typography
          variant="h3"
          onclick={() => {
            console.log("editing title");
            setEditing(() => true);
          }}
        >
          {getDisplayName(props.node)}
        </Typography>
      }
    >
      <TextField
        inputRef={(el) => {
          async function onClickOutside(e: MouseEvent) {
            if (e.target !== el) {
              document.removeEventListener("click", onClickOutside);
              checkAndCommit();
            }
          }
          document.addEventListener("click", onClickOutside);
        }}
        value={title()}
        autoFocus
        onChange={(e) => setTitle(e.currentTarget.value)}
        onkeydown={(e) => {
          if (e.key === "Enter") {
            checkAndCommit();
          }
        }}
      />
    </Show>
  );
};

export const TabMain = (props: { node: chrome.bookmarks.BookmarkTreeNode }) => {
  const folders = () => (props.node.children ?? []).filter((n) => n.children);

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
      <TabTitle node={props.node} />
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
