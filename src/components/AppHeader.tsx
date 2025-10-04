import {
  AppBar,
  Breadcrumbs,
  IconButton,
  Link,
  Toolbar,
  Typography,
} from "@suid/material";
import { For, Show } from "solid-js";
import { useCurrentFolder } from "@/states/current-folder";
import { getDisplayName } from "@/utils/bookmarks";
export const AppHeader = (props: {
  data:
    | {
        node: chrome.bookmarks.BookmarkTreeNode;
        parents: chrome.bookmarks.BookmarkTreeNode[];
      }
    | undefined;
}) => {
  const updateFolderId = useCurrentFolder((state) => state.updateFolderId);

  return (
    <AppBar position="static">
      <Toolbar>
        <IconButton
          class="mr-2"
          size="large"
          edge="start"
          color="inherit"
          aria-label="menu"
        >
          <div class="i-mingcute:menu-line" />
        </IconButton>
        <Typography variant="h6" component="div" class="flex-grow-1">
          <Show when={props.data} fallback={"Loading..."}>
            {(data) => (
              <Breadcrumbs aria-label="breadcrumb">
                <For each={data().parents}>
                  {(parent) => (
                    <Link
                      underline="hover"
                      color="inherit"
                      onClick={() => updateFolderId(parent.id)}
                    >
                      {getDisplayName(parent)}
                    </Link>
                  )}
                </For>
                <Typography sx={{ color: "text.primary" }}>
                  {getDisplayName(data().node)}
                </Typography>
              </Breadcrumbs>
            )}
          </Show>
        </Typography>
      </Toolbar>
    </AppBar>
  );
};
