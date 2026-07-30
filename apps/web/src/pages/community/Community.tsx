import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { Heart, MessageSquare, Send, Pin, MoreHorizontal } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { MOCK_COMMUNITY_POSTS, MOCK_POST_COMMENTS } from '@/lib/mockData';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';

type PostType = (typeof MOCK_COMMUNITY_POSTS)[number];

function PostComposer() {
  const { user } = useAuthStore();
  const [content, setContent] = useState('');
  return (
    <div className="rounded-2xl bg-white border border-gray-100 shadow-sm p-4">
      <div className="flex gap-3">
        <Avatar firstName={user?.firstName} lastName={user?.lastName} size="sm" />
        <div className="flex-1">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Share something with the gym community…"
            rows={3}
            className="w-full bg-transparent text-sm text-gray-900 placeholder:text-gray-400 resize-none focus:outline-none"
          />
          <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100">
            <span className="text-xs text-gray-400">Ctrl+Enter to post</span>
            <Button size="sm" leftIcon={<Send className="h-3.5 w-3.5" />} disabled={!content.trim()} onClick={() => setContent('')}>
              Post
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function PostCard({ post }: { post: PostType }) {
  const [liked, setLiked] = useState(post.isLiked);
  const [likesCount, setLikesCount] = useState(post.likesCount);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [commentText, setCommentText] = useState('');

  const comments = MOCK_POST_COMMENTS[post.id] ?? [];

  const handleLike = () => {
    setLiked((v) => !v);
    setLikesCount((c) => (liked ? c - 1 : c + 1));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl bg-white border border-gray-100 shadow-sm overflow-hidden"
    >
      <div className="p-5">
        <div className="flex items-start gap-3 mb-3">
          <Avatar
            firstName={post.author?.firstName}
            lastName={post.author?.lastName}
            size="sm"
          />
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-gray-900">
                {post.author?.firstName} {post.author?.lastName}
              </span>
              <span className="text-xs text-gray-400">{format(new Date(post.createdAt), 'MMM d, h:mm a')}</span>
            </div>
            <span className="text-xs text-gray-400 capitalize">
              {post.author?.role?.toLowerCase().replace(/_/g, ' ')}
            </span>
          </div>
          <button className="text-gray-400 hover:text-gray-600 transition-colors">
            <MoreHorizontal className="h-4 w-4" />
          </button>
        </div>

        <p className="text-sm text-gray-800 whitespace-pre-wrap leading-relaxed mb-4">{post.content}</p>

        <div className="flex items-center gap-4 pt-3 border-t border-gray-100">
          <button
            onClick={handleLike}
            className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${liked ? 'text-red-500' : 'text-gray-400 hover:text-red-500'}`}
          >
            <Heart className={`h-4 w-4 ${liked ? 'fill-current' : ''}`} />
            {likesCount}
          </button>
          <button
            onClick={() => setCommentsOpen((v) => !v)}
            className="flex items-center gap-1.5 text-sm font-medium text-gray-400 hover:text-blue-600 transition-colors"
          >
            <MessageSquare className="h-4 w-4" />
            {post.commentsCount}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {commentsOpen && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            className="overflow-hidden border-t border-gray-100"
          >
            <div className="p-4 space-y-3 bg-gray-50">
              {comments.map((c) => (
                <div key={c.id} className="flex gap-2.5">
                  <Avatar firstName={c.author.firstName} lastName={c.author.lastName} size="xs" />
                  <div className="flex-1 rounded-xl bg-white border border-gray-100 px-3 py-2">
                    <p className="text-xs font-bold text-gray-900">{c.author.firstName} {c.author.lastName}</p>
                    <p className="text-xs text-gray-600 mt-0.5">{c.content}</p>
                  </div>
                </div>
              ))}
              <div className="flex gap-2">
                <input
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Write a comment…"
                  className="flex-1 rounded-xl bg-white border border-gray-200 px-3 py-2 text-xs text-gray-700 placeholder:text-gray-400 focus:outline-none focus:border-blue-400"
                />
                <Button size="sm" leftIcon={<Send className="h-3.5 w-3.5" />} disabled={!commentText.trim()} onClick={() => setCommentText('')}>
                  Send
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function Community() {
  type PostWithPin = (typeof MOCK_COMMUNITY_POSTS)[number] & { isPinned?: boolean };
  const pinnedPosts = (MOCK_COMMUNITY_POSTS as PostWithPin[]).filter((p) => p.isPinned);
  const feedPosts = (MOCK_COMMUNITY_POSTS as PostWithPin[]).filter((p) => !p.isPinned);

  return (
    <div className="p-4 lg:p-6">
      <div className="max-w-2xl mx-auto space-y-5">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Community</h1>
          <p className="text-sm text-gray-500 mt-0.5">Stay connected with your gym family</p>
        </div>

        <PostComposer />

        {pinnedPosts.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-600 uppercase tracking-wider">
              <Pin className="h-3.5 w-3.5" /> Pinned announcements
            </div>
            {pinnedPosts.map((post) => (
              <div key={post.id} className="rounded-2xl bg-amber-50 border border-amber-200 overflow-hidden">
                <PostCard post={post} />
              </div>
            ))}
          </div>
        )}

        <div className="space-y-4">
          {feedPosts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      </div>
    </div>
  );
}
