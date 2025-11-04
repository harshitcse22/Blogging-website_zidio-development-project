import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { PlusIcon } from '@heroicons/react/24/outline';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import PostList from '../components/PostList';
import Loading from '../components/ui/Loading';

const UserPosts = () => {
  const { user } = useSelector(state => state.auth);
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/api/posts/user/me');
      setPosts(response.data.posts || []);
    } catch (error) {
      toast.error('Failed to load your posts');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (postId) => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;
    
    try {
      await api.delete(`/api/posts/${postId}`);
      setPosts(posts.filter(post => post._id !== postId));
      toast.success('Post deleted successfully');
    } catch (error) {
      toast.error('Failed to delete post');
    }
  };

  const filteredPosts = posts.filter(post => {
    if (filter === 'all') return true;
    return post.categories?.includes(filter);
  });

  const sortedPosts = [...filteredPosts].sort((a, b) => {
    if (sortBy === 'newest') {
      return new Date(b.createdAt) - new Date(a.createdAt);
    } else if (sortBy === 'oldest') {
      return new Date(a.createdAt) - new Date(b.createdAt);
    } else if (sortBy === 'popular') {
      return (b.likesCount || 0) - (a.likesCount || 0);
    }
    return 0;
  });

  // Get unique categories from all posts
  const categories = ['all', ...new Set(posts.flatMap(post => post.categories || []))];

  if (isLoading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <Loading size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">My Posts</h1>
              <p className="mt-1 text-gray-600">Manage and organize your blog posts</p>
            </div>
            <Link to="/create">
              <Button size="lg">
                <PlusIcon className="h-5 w-5 mr-2" />
                New Post
              </Button>
            </Link>
          </div>
        </div>

        {/* Filters and Sorting */}
        <Card className="mb-8 p-4">
          <div className="flex flex-col sm:flex-row justify-between gap-4">
            <div className="flex gap-4 overflow-x-auto pb-2 sm:pb-0">
              {categories.map(category => (
                <button
                  key={category}
                  onClick={() => setFilter(category)}
                  className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                    filter === category
                      ? 'bg-purple-600 text-white'
                      : 'bg-white text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </button>
              ))}
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="popular">Most Popular</option>
            </select>
          </div>
        </Card>

        {/* Posts List */}
        <Card className="overflow-hidden">
          {sortedPosts.length > 0 ? (
            <PostList posts={sortedPosts} onDelete={handleDelete} />
          ) : (
            <div className="text-center py-12">
              <img
                src="https://illustrations.popsy.co/gray/writer-writing.svg"
                alt="No posts"
                className="w-48 h-48 mx-auto mb-4"
              />
              <h3 className="text-lg font-medium text-gray-900">No posts found</h3>
              <p className="text-gray-500 mt-1">
                {filter === 'all' 
                  ? "You haven't created any posts yet."
                  : `You don't have any posts in the '${filter}' category.`
                }
              </p>
              <Link to="/create" className="mt-4 inline-block">
                <Button>
                  <PlusIcon className="h-5 w-5 mr-2" />
                  Create Your First Post
                </Button>
              </Link>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default UserPosts;