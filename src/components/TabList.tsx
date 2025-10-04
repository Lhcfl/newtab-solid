import {
  Avatar,
  List,
  ListItemAvatar,
  ListItemButton,
  ListItemIcon,
} from "@suid/material";
import {
  type Accessor,
  For,
  Index,
  type JSX,
  Match,
  Show,
  Switch,
  splitProps,
} from "solid-js";
import { useCurrentFolder } from "@/states/current-folder";
import { getDisplayName } from "@/utils/bookmarks";

const iconURL = (href: string) => {
  const url = new URL(chrome.runtime.getURL("/_favicon/"));
  url.searchParams.set("pageUrl", href);
  url.searchParams.set("size", "32");
  return url.toString();
};

export const TabList = (
  props: {
    node: chrome.bookmarks.BookmarkTreeNode;
  } & JSX.HTMLAttributes<HTMLDivElement>,
) => {
  const [nodep, rest] = splitProps(props, ["node"]);
  const node = () => nodep.node;
  const items = () => node().children ?? [];
  return (
    <div class="max-h-full" {...rest}>
      <div
        class="rounded p-2 w-90 max-h-full flex flex-col relative"
        data-swapy-item={node().id}
      >
        <Show when={node().parentId !== "0"}>
          <div
            class="i-mingcute:dots-line p-2 absolute top-2 right-2 cursor-move w-6 h-6"
            data-swapy-handle
          />
        </Show>
        <h2 class="text-2xl">{getDisplayName(node())}</h2>
        <List class="flex-1 min-h-0 overflow-y-auto overflow-x-hidden" dense>
          <For each={items()}>{(item) => <TabListItem item={item} />}</For>
        </List>
      </div>
    </div>
  );
};

const TabListItem = (props: { item: chrome.bookmarks.BookmarkTreeNode }) => {
  const updateFolderId = useCurrentFolder((state) => state.updateFolderId);

  return (
    <Switch>
      <Match when={props.item.children}>
        <ListItemButton onClick={() => updateFolderId(props.item.id)}>
          <ListItemIcon>
            <div class="i-mingcute:folder-2-line w-6! h-6!" />
          </ListItemIcon>
          <span>{props.item.title}</span>
        </ListItemButton>
      </Match>
      <Match when={props.item.url}>
        {(href) => (
          <ListItemButton component="a" href={href()}>
            <ListItemAvatar>
              <Avatar class="w-6! h-6!" src={iconURL(href())} />
            </ListItemAvatar>
            <span>{props.item.title || href()}</span>
          </ListItemButton>
        )}
      </Match>
    </Switch>
  );
};
