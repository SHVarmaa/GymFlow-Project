import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { Heart, MessageSquare, Send, Image, Pin, MoreHorizontal } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import type { CommunityPost } from '@gymflow/shared';

interface Comment {
  id: string;
  content: string;
  authorId: string;
  createdAt: string;
  author?: { firstName: string; lastName: string; photoUrl?: string };
}

function PostComposer({ onPost }: { onPost: (content: string, media?: File[]) => void }) {
  const { user } = useAuth();
  const [content, setContent] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleSubmit = () => {
    if (!content.trim()) return;
    onPost(content, files.length > 0 ? files : undefined);
    setContent('');
    setFiles([]);
  };

  return (
    <div className="rounded-2xl bg-surface-900 border border-white/8 p-4">
      <div className="flex gap-3">
        <Avatar src={user?.photoUrl} firstName={user?.firstName} lastName={user?.lastName} size="sm" />
        <div className="flex-1">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Share something with the gym community…"
            rows={3}
            className="w-full bg-transparent text-sm text-white placeholder:text-gray-500 resize-none focus:outline-none"
            onKeyDown={(e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleSubmit(); }}
          />
          {files.length > 0 && (
            <div className="flex gap-2 mt-2">
              {files.map((f, i) => (
                <div key={i} className="relative h-16 w-16 rounded-lg overflow-hidden">
                  <img src={URL.createObjectURL(f)} alt="" className="w-full h-full object-cover" />
                  <button
                    onClick={() => setFiles((fs) => fs.filter((_, fi) => fi !== i))}
                    className="absolute top-0.5 right-0.5 h-4 w-4 rounded-full bg-black/60 text-white text-[10px] flex items-center justify-center"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
          <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/8">
            <button
              onClick={() => fileRef.current?.click()}
              className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-200 transition-colors"
            >
              <Image className="h-4 w-4" /> Add photo
            </button>
            <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => setFiles(Array.from(e.target.files ?? []))} />
            <Button size="sm" leftIcon={<Send className="h-3.5 w-3.5" />} onClick={handleSubmit} disabled={!content.trim()}>
              Post
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function PostCard({ post }: { post: CommunityPost }) {
  const qc = useQueryClient();
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [commentText, setCommentText] = useState('');

  const { data: comments } = useQuery({
    queryKey: ['community', 'comments', post.id],
    queryFn: async () => {
      const { data } = await api.get<{ data: Comment[] }>(`/community/${post.id}/comments`);
      return data.data;
    },
    enabled: commentsOpen,
  });

  const likePost = useMutation({
    mutationFn: async () => api.post(`/community/${post.id}/like`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['community'] }),
  });

  const addComment = useMutation({
    mutationFn: async (content: string) => api.post(`/community/${post.id}/comments`, { content }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['community', 'comments', post.id] });
      setCommentText('');
    },
    onError: () => toast.error('Failed to post comment'),
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl bg-surface-900 border border-white/8 overflow-hidden"
    >
      <div className="p-4">
        <div className="flex items-start gap-3 mb-3">
          <Avatar
            src={post.author && 'photoUrl' in post.author ? (post.author as { photoUrl?: string }).photoUrl : undefined}
            firstName={post.author?.firstName}
            lastName={post.author?.lastName}
            size="sm"
          />
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-white">
                {post.author?.firstName} {post.author?.lastName}
              </span>
              <span className="text-xs text-gray-600">{format(new Date(post.createdAt), 'MMM d, h:mm a')}</span>
            </div>
            <span className="text-xs text-gray-500 capitalize">{post.author?.role?.toLowerCase().replace('_', ' ')}</span>
          </div>
          <button className="text-gray-500 hover:text-gray-300 transition-colors">
            <MoreHorizontal className="h-4 w-4" />
          </button>
        </div>

        <p className="text-sm text-gray-200 whitespace-pre-wrap mb-3">{post.content}</p>

        {post.mediaUrls && post.mediaUrls.length > 0 && (
          <div className={`grid gap-2 mb-3 ${post.mediaUrls.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
            {post.mediaUrls.map((url, i) => (
              <img key={i} src={url} alt="" className="w-full rounded-xl object-cover max-h-64" />
            ))}
          </div>
        )}

        <div className="flex items-center gap-4 pt-2 border-t border-white/5">
          <button
            onClick={() => likePost.mutate()}
            className={`flex items-center gap-1.5 text-sm transition-colors ${post.isLiked ? 'text-red-400' : 'text-gray-500 hover:text-red-400'}`}
          >
            <Heart className={`h-4 w-4 ${post.isLiked ? 'fill-current' : ''}`} />
            {post.likesCount}
          </button>
          <button
            onClick={() => setCommentsOpen((v) => !v)}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-300 transition-colors"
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
            className="overflow-hidden border-t border-white/5"
          >
            <div className="p-4 space-y-3">
              {comments?.map((c) => (
                <div key={c.id} className="flex gap-2.5">
                  <Avatar firstName={c.author?.firstName} lastName={c.author?.lastName} size="xs" />
                  <div className="flex-1 rounded-xl bg-surface-800 px-3 py-2">
                    <p className="text-xs font-semibold text-white">{c.author?.firstName} {c.author?.lastName}</p>
                    <p className="text-xs text-gray-300 mt-0.5">{c.content}</p>
                  </div>
                </div>
              ))}
              <div className="flex gap-2">
                <input
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Write a comment…"
                  className="flex-1 rounded-xl bg-surface-800 border border-white/8 px-3 py-2 text-xs text-white placeholder:text-gray-500 focus:outline-none focus:border-primary-500/50"
                  onKeyDown={(e) => { if (e.key === 'Enter' && commentText.trim()) addComment.mutate(commentText); }}
                />
                <Button size="sm" leftIcon={<Send className="h-3.5 w-3.5" />} onClick={() => addComment.mutate(commentText)} disabled={!commentText.trim()} loading={addComment.isPending}>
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
  const qc = useQueryClient();

  const { data: posts, isLoading } = useQuery({
    queryKey: ['community'],
    queryFn: async () => {
      const { data } = await api.get<{ data: CommunityPost[] }>('/community');
      return data.data;
    },
    refetchInterval: 30_000,
  });

  const { data: pinned } = useQuery({
    queryKey: ['community', 'pinned'],
    queryFn: async () => {
      const { data } = await api.get<{ data: CommunityPost[] }>('/community/pinned');
      return data.data;
    },
  });

  const createPost = useMutation({
    mutationFn: async (input: { content: string }) => {
      const { data } = await api.post('/community', input);
      return data.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['community'] });
      toast.success('Post shared!');
    },
    onError: () => toast.error('Failed to create post'),
  });

  return (
    <div className="p-4 lg:p-6">
      <div className="max-w-2xl mx-auto space-y-4">
        <div>
          <h1 className="text-xl font-bold text-white">Community</h1>
          <p className="text-sm text-gray-400 mt-0.5">Stay connected with your gym community</p>
        </div>

        <PostComposer onPost={(content) => createPost.mutate({ content })} />

        {pinned && pinned.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-yellow-400 uppercase tracking-wider">
              <Pin className="h-3.5 w-3.5" /> Pinned announcements
            </div>
            {pinned.map((post) => (
              <div key={post.id} className="rounded-2xl bg-yellow-500/5 border border-yellow-500/20 overflow-hidden">
                <PostCard post={post} />
              </div>
            ))}
          </div>
        )}

        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="rounded-2xl bg-surface-900 border border-white/8 p-4 animate-pulse">
                <div className="flex gap-3 mb-3">
                  <div className="h-8 w-8 rounded-full bg-surface-800" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3 bg-surface-800 rounded w-1/3" />
                    <div className="h-2 bg-surface-800 rounded w-1/4" />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="h-3 bg-surface-800 rounded" />
                  <div className="h-3 bg-surface-800 rounded w-4/5" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {posts?.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
            {posts?.length === 0 && (
              <div className="py-16 text-center text-gray-500">
                No posts yet — be the first to share something!
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
