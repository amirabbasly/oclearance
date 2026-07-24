import { Link } from "react-router-dom";
import type { Post } from "../data/posts";
export default function PostCard({ post }: { post: Post }) {
  return (
    <article className="post-card">
      <Link to={`/blog/${post.slug}`}>
        <div className="postpic">
          <img src={post.image} alt={post.title} />
          <span>{post.category}</span>
        </div>
        <h3>{post.title}</h3>
        <p>{post.excerpt}</p>
        <div>
          <small>۶ دقیقه مطالعه</small>
          <small>{post.date}</small>
        </div>
      </Link>
    </article>
  );
}
