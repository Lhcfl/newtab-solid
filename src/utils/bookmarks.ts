export function getDisplayName(node: chrome.bookmarks.BookmarkTreeNode) {
  if (node.id === "0") {
    return "Bookmarks";
  }
  return node.title || "untitled";
}

export function iconURL(href: string) {
  const url = new URL(chrome.runtime.getURL("/_favicon/"));
  url.searchParams.set("pageUrl", href);
  url.searchParams.set("size", "32");
  return url.toString();
};
