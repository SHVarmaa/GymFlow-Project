import { useState } from 'react';
import { format } from 'date-fns';
import { Pin, ImagePlus } from 'lucide-react';
import { MOCK_COMMUNITY_POSTS } from '@/lib/mockData';
import { useAuthStore } from '@/stores/authStore';

type ReactionType = 'fist' | 'fire' | 'heart' | 'clap';

const REACTIONS: { type: ReactionType; emoji: string; label: string }[] = [
  { type: 'fist', emoji: '💪', label: 'Fist' },
  { type: 'fire', emoji: '🔥', label: 'Fire' },
  { type: 'heart', emoji: '❤️', label: 'Heart' },
  { type: 'clap', emoji: '👏', label: 'Clap' },
];

type PostReactions = Record<ReactionType, number>;

interface PostState {
  reactions: PostReactions;
  myReaction: ReactionType | null;
}

function getInitialReactions(likesCount: number): PostReactions {
  return {
    fist: Math.round(likesCount * 0.35),
    fire: Math.round(likesCount * 0.28),
    heart: Math.round(likesCount * 0.22),
    clap: Math.round(likesCount * 0.15),
  };
}

function PostCard({ post, state, onReact }: {
  post: typeof MOCK_COMMUNITY_POSTS[0];
  state: PostState;
  onReact: (type: ReactionType) => void;
}) {
  const author = post.author as { id: string; firstName: string; lastName: string; role: string } | undefined;
  const isStaff = author?.role === 'TRAINER' || author?.role === 'ORG_ADMIN';
  const displayName = isStaff
    ? `${author?.firstName ?? ''} ${author?.lastName ?? ''}`
    : 'FitZone Member';
  const roleLabel = author?.role === 'ORG_ADMIN'
    ? 'Admin'
    : author?.role === 'TRAINER'
    ? 'Trainer'
    : 'Member';

  return (
    <div className={`rounded-2xl border bg-white shadow-sm transition-shadow hover:shadow-md ${
      post.isPinned ? 'border-orange-300 ring-1 ring-orange-200' : 'border-orange-100'
    }`}>
      {post.isPinned && (
        <div className="flex items-center gap-1.5 rounded-t-2xl bg-orange-50 px-4 py-2 border-b border-orange-100">
          <Pin className="h-3 w-3 text-orange-500" />
          <span className="text-xs font-semibold text-orange-600">Pinned Announcement</span>
        </div>
      )}
      <div className="p-5">
        {/* Author */}
        <div className="flex items-center gap-3 mb-4">
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
            isStaff ? 'bg-orange-500 text-white' : 'bg-stone-200 text-stone-600'
          }`}>
            {isStaff ? `${author?.firstName?.[0] ?? ''}${author?.lastName?.[0] ?? ''}` : '?'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-stone-900">{displayName}</span>
              <span className={`text-[10px] font-semibold rounded-full px-2 py-0.5 ${
                author?.role === 'ORG_ADMIN'
                  ? 'bg-orange-100 text-orange-700'
                  : author?.role === 'TRAINER'
                  ? 'bg-green-100 text-green-700'
                  : 'bg-stone-100 text-stone-600'
              }`}>
                {roleLabel}
              </span>
            </div>
            <p className="text-xs text-stone-400">
              {format(new Date(post.createdAt), 'MMM d, yyyy · h:mm a')}
            </p>
          </div>
        </div>

        {/* Content */}
        <p className="text-sm text-stone-800 leading-relaxed mb-4">{post.content}</p>

        {/* Reactions — NO comments */}
        <div className="flex items-center gap-2 flex-wrap">
          {REACTIONS.map((r) => {
            const count = state.reactions[r.type];
            const active = state.myReaction === r.type;
            return (
              <button
                key={r.type}
                onClick={() => onReact(r.type)}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium border transition-all ${
                  active
                    ? 'bg-orange-100 border-orange-300 text-orange-700 shadow-sm'
                    : 'bg-stone-50 border-stone-200 text-stone-600 hover:bg-orange-50 hover:border-orange-200'
                }`}
              >
                <span className="text-base leading-none">{r.emoji}</span>
                <span className="text-xs">{count}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function Community() {
  const { demoRole } = useAuthStore();
  const [postText, setPostText] = useState('');
  const [postStates, setPostStates] = useState<Record<string, PostState>>(() =>
    Object.fromEntries(
      MOCK_COMMUNITY_POSTS.map((p) => [
        p.id,
        { reactions: getInitialReactions(p.likesCount), myReaction: p.isLiked ? 'fist' : null },
      ])
    )
  );

  const handleReact = (postId: string, type: ReactionType) => {
    setPostStates((prev) => {
      const current = prev[postId];
      const wasActive = current.myReaction === type;
      const reactions = { ...current.reactions };

      if (current.myReaction) {
        reactions[current.myReaction] = Math.max(0, reactions[current.myReaction] - 1);
      }
      if (!wasActive) {
        reactions[type] = reactions[type] + 1;
      }

      return {
        ...prev,
        [postId]: {
          reactions,
          myReaction: wasActive ? null : type,
        },
      };
    });
  };

  const pinned = MOCK_COMMUNITY_POSTS.filter((p) => p.isPinned);
  const regular = MOCK_COMMUNITY_POSTS.filter((p) => !p.isPinned);

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-5">
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-xl font-bold text-stone-900">Community Feed</h1>
        <span className="text-xs text-stone-400 bg-stone-100 rounded-full px-3 py-1">Reactions only · No comments</span>
      </div>

      {/* Post Composer */}
      <div className="rounded-2xl border border-orange-100 bg-white p-4 shadow-sm">
        <div className="flex gap-3">
          <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
            demoRole === 'admin' ? 'bg-orange-500 text-white'
            : demoRole === 'trainer' ? 'bg-green-500 text-white'
            : 'bg-stone-200 text-stone-600'
          }`}>
            {demoRole === 'admin' ? 'AS' : demoRole === 'trainer' ? 'PN' : '?'}
          </div>
          <div className="flex-1">
            <textarea
              value={postText}
              onChange={(e) => setPostText(e.target.value)}
              placeholder="Share something with the community..."
              className="w-full resize-none rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm text-stone-800 placeholder:text-stone-400 outline-none focus:border-orange-400 focus:bg-white transition-all"
              rows={3}
            />
            <div className="mt-2 flex items-center justify-between">
              <button className="flex items-center gap-1.5 text-xs text-stone-400 hover:text-orange-500 transition-colors">
                <ImagePlus className="h-4 w-4" />
                Add Photo
              </button>
              <button
                disabled={!postText.trim()}
                className="rounded-xl bg-orange-500 px-4 py-1.5 text-xs font-bold text-white hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Post
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Pinned posts */}
      {pinned.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          state={postStates[post.id]}
          onReact={(type) => handleReact(post.id, type)}
        />
      ))}

      {/* Regular posts */}
      {regular.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          state={postStates[post.id]}
          onReact={(type) => handleReact(post.id, type)}
        />
      ))}
    </div>
  );
}
