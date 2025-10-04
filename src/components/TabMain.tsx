import { Typography } from "@suid/material";
import { For } from "solid-js";
import { TabList } from "./TabList";

export const TabMain = (props: { node: chrome.bookmarks.BookmarkTreeNode }) => {
  const folders = () => (props.node.children ?? []).filter((n) => n.children);

  console.log(props.node);

  return (
    <div class="flex flex-col max-h-full">
      <Typography variant="h3">{props.node.title || "untitled"}</Typography>
      <div
        class="horizontal-scroller overflow-y-hidden overflow-x-auto flex-1 min-h-0 flex flex-col [&::-webkit-scrollbar]:hidden"
        onwheel={(e) => {
          e.currentTarget.scrollBy({ left: e.deltaY });
          e.preventDefault();
          e.stopPropagation();
        }}
      >
        <div class="track flex gap-4 h-full min-h-0 items-start w-max">
          <For each={folders()}>{(folder) => <TabList node={folder} />}</For>
        </div>
      </div>
    </div>
  );
};
