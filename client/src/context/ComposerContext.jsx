import { createContext, useContext, useEffect } from 'react';

export const ComposerCtx = createContext(null);
export const useComposer = () => useContext(ComposerCtx);

// Run `fn` whenever a post is created, edited, published or deleted anywhere in the app.
export function usePostsChanged(fn) {
  useEffect(() => {
    window.addEventListener('posts-changed', fn);
    return () => window.removeEventListener('posts-changed', fn);
  }, [fn]);
}
export const notifyPostsChanged = () => window.dispatchEvent(new Event('posts-changed'));
