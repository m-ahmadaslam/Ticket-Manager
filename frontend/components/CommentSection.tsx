'use client';

import { useState } from 'react';
import API from '@/services/api';

interface Comment {
    id: number;
    content: string;
    userId: number;
    user: {
        id: number;
        name: string;
    };
    createdAt: string;
    likes: number;
}

interface CommentSectionProps {
    ticketId: string;
    comments: Comment[];
    onCommentAdded: () => void;
    currentUserId: number;
}

export default function CommentSection({ ticketId, comments, onCommentAdded, currentUserId }: CommentSectionProps) {
    const [newComment, setNewComment] = useState('');
    const [posting, setPosting] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editContent, setEditContent] = useState('');

    // Post a new comment
    const handlePostComment = async () => {
        if (!newComment.trim()) return;

        setPosting(true);
        try {
            await API.post(`/tickets/${ticketId}/comments`, { content: newComment });
            setNewComment('');
            onCommentAdded(); // Refresh comments
        } catch (err) {
            alert('Failed to post comment');
        } finally {
            setPosting(false);
        }
    };

    // Delete a comment
    const handleDelete = async (commentId: number) => {
        if (!confirm('Delete this comment?')) return;

        try {
            await API.delete(`/comments/${commentId}`);
            onCommentAdded(); // Refresh comments
        } catch (err) {
            alert('Failed to delete comment');
        }
    };

    // Start editing a comment
    const startEdit = (comment: Comment) => {
        setEditingId(comment.id);
        setEditContent(comment.content);
    };

    // Save edited comment
    const saveEdit = async (commentId: number) => {
        try {
            await API.put(`/comments/${commentId}`, { content: editContent });
            setEditingId(null);
            onCommentAdded(); // Refresh comments
        } catch (err) {
            alert('Failed to update comment');
        }
    };

    // Like/Unlike a comment
    const handleLike = async (commentId: number) => {
        try {
            await API.post(`/comments/${commentId}/like`);
            onCommentAdded(); // Refresh to show updated likes
        } catch (err) {
            alert('Failed to like comment');
        }
    };

    return (
        <div className="mt-8 border-t pt-6">
            <h2 className="text-xl font-bold mb-4">Comments</h2>

            {/* New Comment Input */}
            <div className="mb-6">
                <textarea
                    className="w-full border border-gray-300 rounded p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Add a comment..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    rows={3}
                />
                <button
                    onClick={handlePostComment}
                    disabled={posting || !newComment.trim()}
                    className="mt-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400"
                >
                    {posting ? 'Posting...' : 'Post Comment'}
                </button>
            </div>

            {/* Comments List */}
            <div className="space-y-4">
                {comments.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">No comments yet</p>
                ) : (
                    comments.map((comment) => (
                        <div key={comment.id} className="bg-gray-50 p-4 rounded border border-gray-200">
                            {/* User Info */}
                            <div className="flex items-center gap-3 mb-2">
                                <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                                    {comment.user.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <p className="font-semibold text-sm">{comment.user.name}</p>
                                    <p className="text-xs text-gray-500">
                                        {new Date(comment.createdAt).toLocaleString()}
                                    </p>
                                </div>
                            </div>

                            {/* Comment Content */}
                            {editingId === comment.id ? (
                                <div>
                                    <textarea
                                        className="w-full border border-gray-300 rounded p-2 mb-2"
                                        value={editContent}
                                        onChange={(e) => setEditContent(e.target.value)}
                                        rows={2}
                                    />
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => saveEdit(comment.id)}
                                            className="text-sm bg-blue-600 text-white px-3 py-1 rounded"
                                        >
                                            Save
                                        </button>
                                        <button
                                            onClick={() => setEditingId(null)}
                                            className="text-sm bg-gray-300 px-3 py-1 rounded"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-gray-700 mb-3">{comment.content}</p>
                            )}

                            {/* Actions */}
                            <div className="flex items-center gap-4 text-sm">
                                <button
                                    onClick={() => handleLike(comment.id)}
                                    className="text-gray-600 hover:text-blue-600 flex items-center gap-1"
                                >
                                    👍 {comment.likes || 0}
                                </button>

                                {/* Only show edit/delete for comment owner */}
                                {comment.userId === currentUserId && editingId !== comment.id && (
                                    <>
                                        <button
                                            onClick={() => startEdit(comment)}
                                            className="text-gray-600 hover:text-blue-600"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => handleDelete(comment.id)}
                                            className="text-gray-600 hover:text-red-600"
                                        >
                                            Delete
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
