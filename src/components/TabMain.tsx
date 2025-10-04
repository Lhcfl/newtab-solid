import { TextField, Typography } from "@suid/material";
import { useQueryClient } from "@tanstack/solid-query";
import {
  type Accessor,
  createEffect,
  createSignal,
  Index,
  onCleanup,
  Show,
} from "solid-js";
import { createSwapy } from "swapy";
import type { BookmarkWithParent } from "@/types/bookmark";
import { getDisplayName } from "@/utils/bookmarks";
import { TabList } from "./TabList";

const TabTitle = (props: {
  node: Accessor<chrome.bookmarks.BookmarkTreeNode>;
}) => {
  const node = props.node;
  const [editing, setEditing] = createSignal(false);
  const [title, setTitle] = createSignal("");

  const queryClient = useQueryClient();

  async function checkAndCommit() {
    console.log("checkAndCommit", { title: title(), node: node() });
    setEditing(false);
    if (title() !== node().title) {
      console.log("updating title from", node().title, "to", title());
      await chrome.bookmarks.update(node().id, {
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
          onclick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            console.log("editing title");
            setTitle(node().title);
            setEditing(true);
          }}
        >
          {getDisplayName(node())}
        </Typography>
      }
    >
      <TextField
        inputRef={(el) => {
          async function onClickOutside(e: MouseEvent) {
            if (e.target !== el) {
              checkAndCommit();
            }
          }
          onCleanup(() => {
            console.log("cleanup click listener");
            document.removeEventListener("click", onClickOutside);
          });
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

export const TabMain = (props: { data: Accessor<BookmarkWithParent> }) => {
  const data = props.data;
  const node = () => data().node;
  const folders = () => (node().children ?? []).filter((n) => n.children);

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
      enabled: node().id !== "0",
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
    console.log("TabMain props change - effect", node().id);
    const shouldEnable = node().id !== "0";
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
      <TabTitle node={node} />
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
          <Index each={folders()}>
            {(folder, index) => (
              <TabList node={folder} data-swapy-slot={`${index}`} />
            )}
          </Index>
        </div>
      </div>
    </div>
  );
};
