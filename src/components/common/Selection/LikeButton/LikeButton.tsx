import { useEffect, useState } from "react";

import Icon from "../../Icon/Icon";

import { toggleLikePost } from "../../../../services/postApi";

import { useAuth } from "../../../../context/AuthContext";

export type LikeMessageType = "success" | "error" | "info";

export const OWN_POST_LIKE_MESSAGE = "You can't like your own post";

interface LikeButtonProps {
  postId: string;
  /** Author of the post; liking your own post is not allowed. */
  authorId?: string;
  likes?: {
    userId: string;
  }[];
  likesCount?: number;
  onMessage?: (message: string, type: LikeMessageType) => void;
  onLikeChange?: (postId: string, isLiked: boolean) => void;
}

const LIKED_POSTS_KEY = "rivo_liked_posts";

const getLikedPosts = (userId: string): string[] => {
  try {
    const stored = localStorage.getItem(
      `${LIKED_POSTS_KEY}_${userId}`,
    );

    if (!stored) {
      return [];
    }

    const parsed = JSON.parse(stored);

    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const saveLikedPosts = (
  userId: string,
  postIds: string[],
) => {
  localStorage.setItem(
    `${LIKED_POSTS_KEY}_${userId}`,
    JSON.stringify(postIds),
  );
};

const LikeButton = ({
  postId,
  authorId,
  likes = [],
  likesCount = 0,
  onMessage,
  onLikeChange,
}: LikeButtonProps) => {

  const { user } = useAuth();

  const [isLiked, setIsLiked] = useState(false);
  const [count, setCount] = useState(likesCount);
  const [isLoading, setIsLoading] = useState(false);

  const isOwnPost = Boolean(user && authorId && authorId === user.id);

  useEffect(() => {
    if (!user) {
      setIsLiked(false);
      setCount(likesCount);
      return;
    }

    // First check localStorage.
    // This keeps the UI state after refresh.
    const likedPosts = getLikedPosts(user.id);
    const isStoredLiked = likedPosts.includes(postId);

    // If backend provides the user's like,
    // use that information as well.
    const isBackendLiked = likes.some(
      (like) => like.userId === user.id,
    );

    setIsLiked(isStoredLiked || isBackendLiked);
    setCount(likesCount);
  }, [postId, user, likes, likesCount]);

  const handleLike = async () => {
    if (!user || isLoading) {
      return;
    }

    // The API does not allow liking your own post, so explain it
    // here instead of sending a request that is bound to fail.
    if (isOwnPost) {
      onMessage?.(OWN_POST_LIKE_MESSAGE, "info");
      return;
    }

    try {
      setIsLoading(true);

      const response = await toggleLikePost(postId);

      if (!response.success) {
        onMessage?.(response.message || "Couldn't update the like. Please try again.", "error");
        return;
      }

      const liked =
        response.message === "Post liked successfully";

      onMessage?.(liked ? "Post liked" : "Like removed", "success");

      const likedPosts = getLikedPosts(user.id);

      if (liked) {
        // Save this post as liked.
        if (!likedPosts.includes(postId)) {
          likedPosts.push(postId);
        }

        saveLikedPosts(user.id, likedPosts);

        setIsLiked(true);
        onLikeChange?.(postId, true);
        setCount((currentCount) => currentCount + 1);
      } else {
        // Remove this post from liked posts.
        const updatedLikedPosts = likedPosts.filter(
          (id) => id !== postId,
        );

        saveLikedPosts(user.id, updatedLikedPosts);

        setIsLiked(false);
        onLikeChange?.(postId, false);
        setCount((currentCount) =>
          Math.max(0, currentCount - 1),
        );
      }
    } catch (error) {
      console.error(
        "Failed to like/unlike post:",
        error,
      );

      onMessage?.(
        error instanceof Error && error.message
          ? error.message
          : "Couldn't update the like. Please try again.",
        "error",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleLike}
      disabled={!user || isLoading}
      aria-label={
        isOwnPost
          ? OWN_POST_LIKE_MESSAGE
          : isLiked
            ? "Unlike post"
            : "Like post"
      }
      title={isOwnPost ? OWN_POST_LIKE_MESSAGE : undefined}
      aria-disabled={isOwnPost || undefined}
      className="
        flex
        cursor-pointer
        items-center
        gap-2
        rounded-lg
        px-2
        py-1
        text-[var(--color-content-secondary)]
        transition-colors
        duration-200
        hover:bg-black/5
        aria-disabled:cursor-default
        aria-disabled:opacity-60
        aria-disabled:hover:bg-transparent
        disabled:cursor-not-allowed
        disabled:opacity-50
        dark:hover:bg-white/5
      "
    >
      <Icon
        name={isLiked ? "HeartFill" : "Heart"}
        size={18}
      />

      <span className="text-[14px]">
        {count}
      </span>
    </button>
  );
};

export default LikeButton;