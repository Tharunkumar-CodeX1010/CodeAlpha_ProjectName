export const serializePost = (post, currentUserId) => {
  const p = post.toObject ? post.toObject() : post;
  const currentUserStr = currentUserId ? currentUserId.toString() : null;
  const author = p.author || {};

  return {
    _id: p._id,
    content: p.content,
    image: p.image,
    music: p.music || null,
    hashtags: p.hashtags || [],
    poll: p.poll || null,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
    author: {
      _id: author._id,
      name: author.name,
      username: author.username,
      profileImage: author.profileImage,
    },
    likesCount: (p.likes || []).length,
    commentsCount: p.commentsCount || 0,
    isLiked: (p.likes || []).some((l) => l.toString() === currentUserStr),
    isSaved: (p.savedBy || []).some((s) => s.toString() === currentUserStr),
    pollResult: p.poll
      ? {
          totalVotes: p.poll.options.reduce((sum, o) => sum + o.votes.length, 0),
          votedOption: p.poll.options.findIndex((o) =>
            o.votes.some((v) => v.toString() === currentUserStr)
          ),
          options: p.poll.options.map((o) => ({
            text: o.text,
            votes: o.votes.length,
          })),
        }
      : null,
  };
};
