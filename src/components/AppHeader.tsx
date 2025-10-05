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
import type { BookmarkWithParent } from "@/types/bookmark";
import { getDisplayName } from "@/utils/bookmarks";

export const AppHeader = (props: {
  data: () => BookmarkWithParent | undefined;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}) => {
  const data = () => props.data();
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
          onClick={() => props.setSidebarOpen(!props.sidebarOpen)}
        >
          <Show
            when={props.sidebarOpen}
            fallback={<div class="i-mingcute:menu-line" />}
          >
            <div class="i-mingcute:left-line animate-rotate-in animate-duration-200" />
          </Show>
        </IconButton>
        <Typography variant="h6" component="div" class="flex-grow-1">
          <Show when={data()} fallback={"Loading..."}>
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
