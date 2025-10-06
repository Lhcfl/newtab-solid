import {
  AppBar,
  Avatar,
  Breadcrumbs,
  IconButton,
  Link,
  Toolbar,
  Typography,
} from "@suid/material";
import { createSignal, For, onCleanup, onMount, Show } from "solid-js";
import { useCurrentFolder } from "@/states/current-folder";
import type { BookmarkWithParent } from "@/types/bookmark";
import { getDisplayName, iconURL } from "@/utils/bookmarks";
import { useQuerySignal } from "@/utils/use-query-signal";
import { Tooltip } from "./Tooltip";
import { TopSites } from "./TopSites";

export const AppHeader = (props: {
  data: () => BookmarkWithParent | undefined;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}) => {
  const data = () => props.data();
  const updateFolderId = useCurrentFolder((state) => state.updateFolderId);

  const [showTopSites, setShowTopSites] = createSignal(false);
  const [anchorEl, setAnchorEl] = createSignal<HTMLElement | null>(null);
  const [buttonsLength, setButtonsLength] = createSignal(10);

  const { data: topSites } = useQuerySignal(() => ({
    queryKey: ["top-sites"],
    queryFn: () => chrome.topSites.get(),
  }));

  const showableButtons = () => topSites()?.slice(0, buttonsLength()) || [];

  function handleResize() {
    const newLength = Math.floor((window.innerWidth - 450) / 45);
    setButtonsLength(newLength);
  }

  onMount(() => {
    window.addEventListener("resize", handleResize);
    handleResize();
  });

  onCleanup(() => {
    window.removeEventListener("resize", handleResize);
  });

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
        <div class="flex">
          <For each={showableButtons()}>
            {(site) => (
              <Tooltip title={site.title}>
                <IconButton component="a" href={site.url}>
                  <Avatar src={iconURL(site.url)} class="w-6! h-6!" />
                </IconButton>
              </Tooltip>
            )}
          </For>
          <IconButton
            ref={setAnchorEl}
            onClick={() => setShowTopSites(!showTopSites())}
          >
            <div class="i-mingcute:more-1-line" />
          </IconButton>
        </div>
        <TopSites
          open={showTopSites()}
          anchorEl={anchorEl()}
          onClose={() => setShowTopSites(false)}
        />
      </Toolbar>
    </AppBar>
  );
};
