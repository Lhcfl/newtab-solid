import {
  Avatar,
  List,
  ListItemAvatar,
  ListItemButton,
  ListItemIcon,
} from "@suid/material";
import { For, Match, Switch } from "solid-js";
import { useCurrentFolder } from "@/states/current-folder";
import { getDisplayName } from "@/utils/bookmarks";

const iconURL = (href: string) => {
  const url = new URL(chrome.runtime.getURL("/_favicon/"));
  url.searchParams.set("pageUrl", href);
  url.searchParams.set("size", "32");
  return url.toString();
};

export const TabList = (props: { node: chrome.bookmarks.BookmarkTreeNode }) => {
  const items = () => props.node.children ?? [];

  const updateFolderId = useCurrentFolder((state) => state.updateFolderId);

  return (
    <div class="rounded p-2 w-90 max-h-full flex flex-col">
      <h2 class="text-2xl">{getDisplayName(props.node)}</h2>
      <List class="flex-1 min-h-0 overflow-y-auto" dense>
        <For each={items()}>
          {(item) => (
            <Switch>
              <Match when={item.children}>
                <ListItemButton onClick={() => updateFolderId(item.id)}>
                  <ListItemIcon>
                    <div class="i-mingcute:folder-2-line w-6! h-6!"></div>
                  </ListItemIcon>
                  {item.title}
                </ListItemButton>
              </Match>
              <Match when={item.url}>
                {(href) => (
                  <ListItemButton component="a" href={href()}>
                    <ListItemAvatar>
                      <Avatar class="w-6! h-6!" src={iconURL(href())}></Avatar>
                    </ListItemAvatar>
                    {item.title || href()}
                  </ListItemButton>
                )}
              </Match>
            </Switch>
          )}
        </For>
      </List>
    </div>
  );
};
