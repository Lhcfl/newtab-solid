export interface BookmarkWithParent {
  node: chrome.bookmarks.BookmarkTreeNode;
  parents: chrome.bookmarks.BookmarkTreeNode[];
} 