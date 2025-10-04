import { CircularProgress } from "@suid/material";
import type { Component } from "solid-js";
import { Match, Switch } from "solid-js";
import { useCurrentFolder } from "@/states/current-folder";
import { getDisplayName } from "@/utils/bookmarks";
import { useQuerySignal } from "@/utils/use-query-signal";
import { AppHeader } from "./AppHeader";
import { TabMain } from "./TabMain";

const recursivelyFetchParents = async (
  node?: chrome.bookmarks.BookmarkTreeNode,
): Promise<chrome.bookmarks.BookmarkTreeNode[]> => {
  if (!node?.parentId) {
    return [];
  }
  const p = (await chrome.bookmarks.get(node.parentId)).at(0);
  if (!p) {
    return [];
  } else {
    const ps = await recursivelyFetchParents(p);
    ps.push(p);
    return ps;
  }
};

export const Main: Component = () => {
  const folderId = useCurrentFolder((state) => state.folderId);

  const { data, isFetching, error } = useQuerySignal(() => ({
    queryKey: ["bookmarks", folderId()],
    queryFn: async () => {
      const nodes = await chrome.bookmarks.getSubTree(folderId() || "0");
      if (!nodes.length) {
        throw new Error("Folder not found");
      }
      const node = nodes[0];
      window.document.title = getDisplayName(node);
      const parents = await recursivelyFetchParents(node);
      return { node, parents };
    },
  }));

  return (
    <div class="w-screen h-screen flex flex-col overflow-hidden">
      <AppHeader data={data()} />
      <div class="body-container flex-1 min-h-0 h-full py-4 px-8">
        <Switch>
          <Match when={data()}>{(data) => <TabMain {...data()} />}</Match>
          <Match when={isFetching()}>
            <div class="w-full flex justify-center">
              <CircularProgress />
            </div>
          </Match>
          <Match when={error()}>
            <div>Error loading bookmarks.</div>
          </Match>
        </Switch>
      </div>
    </div>
  );
};
