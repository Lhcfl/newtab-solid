import {
  Avatar,
  Button,
  IconButton,
  List,
  ListItem,
  ListItemAvatar,
  ListItemButton,
  ListItemIcon,
  ListItemSecondaryAction,
  ListItemText,
  ListSubheader,
  Menu,
  MenuItem,
} from "@suid/material";
import {
  type Accessor,
  createSignal,
  For,
  Index,
  type JSX,
  Match,
  Show,
  Switch,
  splitProps,
} from "solid-js";
import { useCurrentFolder } from "@/states/current-folder";
import { getDisplayName, iconURL } from "@/utils/bookmarks";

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
  const [anchorEl, setAnchorEl] = createSignal<null | HTMLElement>(null);
  const [menuOpen, setMenuOpen] = createSignal(false);

  function openMenu(el: HTMLElement) {
    setAnchorEl(el);
    setMenuOpen(true);
  }

  function closeMenu() {
    setAnchorEl(null);
    setMenuOpen(false);
  }

  return (
    <ListItem disablePadding class="group">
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
            <>
              <ListItemButton component="a" href={href()}>
                <ListItemAvatar>
                  <Avatar class="w-6! h-6!" src={iconURL(href())} />
                </ListItemAvatar>
                <span>{props.item.title || href()}</span>
              </ListItemButton>
              <ListItemSecondaryAction>
                <IconButton
                  class="opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={(e) => openMenu(e.currentTarget)}
                >
                  <div class="i-mingcute:more-2-line" />
                </IconButton>
              </ListItemSecondaryAction>
            </>
          )}
        </Match>
      </Switch>
      <Menu anchorEl={anchorEl()} onClose={closeMenu} open={menuOpen()}>
        <ListSubheader>{getDisplayName(props.item)}</ListSubheader>
        <MenuItem onClick={() => chrome.bookmarks.remove(props.item.id)}>
          <ListItemIcon>
            <div class="i-mingcute:delete-2-line text-red" />
          </ListItemIcon>
          <ListItemText class="text-red">Delete</ListItemText>
        </MenuItem>
      </Menu>
    </ListItem>
  );
};
