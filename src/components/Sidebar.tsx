import {
  Avatar,
  Box,
  CircularProgress,
  Drawer,
  Grow,
  List,
  ListItem,
  ListItemAvatar,
  ListItemButton,
  ListItemIcon,
} from "@suid/material";
import { createSignal, For, Match, Show, Switch } from "solid-js";
import { iconURL } from "@/utils/bookmarks";
import { useQuerySignal } from "@/utils/use-query-signal";

export const Sidebar = (props: {
  open: boolean;
  setOpen: (open: boolean) => void;
}) => {
  const {
    data: bookmarks,
    isLoading,
    isError,
  } = useQuerySignal(() => ({
    queryKey: ["bookmarks"],
    queryFn: () => chrome.bookmarks.getTree(),
  }));

  return (
    <Drawer
      variant="persistent"
      anchor="left"
      open={props.open}
      onBackdropClick={() => props.setOpen(false)}
      classes={{ paper: "[&::-webkit-scrollbar]:hidden" }}
    >
      <Box class="max-w-80 w-80">
        <Switch>
          <Match when={bookmarks()}>
            {(bookmarks) => (
              <List dense>
                <For each={bookmarks()[0].children}>
                  {(node) => <SidebarItem node={node} />}
                </For>
              </List>
            )}
          </Match>
          <Match when={isLoading()}>
            <CircularProgress />
          </Match>
          <Match when={isError()}>
            <div>Error loading bookmarks.</div>
          </Match>
        </Switch>
      </Box>
    </Drawer>
  );
};

const SidebarItem = (props: {
  node: chrome.bookmarks.BookmarkTreeNode;
  depth?: number;
}) => {
  const [open, setOpen] = createSignal(false);
  const depth = () => props.depth || 1;

  return (
    <Switch>
      <Match when={props.node.children}>
        <ListItemButton
          onClick={() => setOpen(!open())}
          sx={{ pl: depth() * 2 }}
        >
          <ListItemIcon>
            <div
              class={open() ? "i-mingcute:down-line" : "i-mingcute:right-line"}
            />
          </ListItemIcon>
          {props.node.title}
        </ListItemButton>
        <Show when={open()}>
          <List dense>
            <For each={props.node.children}>
              {(child, index) => (
                <Grow in={open()} timeout={index() * 100}>
                  <div>
                    <SidebarItem node={child} depth={depth() + 1} />
                  </div>
                </Grow>
              )}
            </For>
          </List>
        </Show>
      </Match>
      <Match when={true}>
        <ListItemButton
          component="a"
          href={props.node.url}
          sx={{ pl: depth() * 2 }}
        >
          <ListItemAvatar>
            <Avatar class="w-6! h-6!" src={iconURL(props.node.url || "/")} />
          </ListItemAvatar>
          {props.node.title || props.node.url}
        </ListItemButton>
      </Match>
    </Switch>
  );
};
