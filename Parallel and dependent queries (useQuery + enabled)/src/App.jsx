import { useState } from "react";
import "./App.css";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

const postsURL = "https://jsonplaceholder.typicode.com/posts";

const getPosts = async () => {
  const response = await fetch(postsURL);
  if (!response.ok) throw new Error("Ошибка при заргузке постов");
  return await response.json();
};

const getCorrectUser = async (userId) => {
  const response = await fetch(
    `https://jsonplaceholder.typicode.com/users/${userId}`,
  );
  if (!response.ok) throw new Error("Ошибка при заргузке пользователя");
  return await response.json();
};

export default function App() {
  const [selectUserId, setSelectUserId] = useState(null);

  const {
    data: postsData,
    isLoading: isPostsLoading,
    isError: isPostsError,
    error: postsError,
  } = useQuery({
    queryKey: ["posts"],
    queryFn: getPosts,
    staleTime: 5000,
  });

  const {
    data: userData,
    isLoading: isUserLoading,
    isError: isUserError,
    error: userError,
  } = useQuery({
    queryKey: ["user", selectUserId],
    queryFn: () => getCorrectUser(selectUserId),
    staleTime: 5000,
    enabled: !!selectUserId,
  });

  if (isPostsLoading) return <div>Загрузка постов...</div>;
  if (isPostsError) return <div>Ошибка постов: {postsError.message}</div>;

  return (
    <main>
      {postsData?.map((post) => (
        <div key={post.id} className="post-card">
          <div className="post-card-title">Название поста: {post.title}</div>
          {selectUserId === post.id ? (
            <div className="post-card-main-info">
              <div className="post-card-main-info-body">
                Описание поста: {post.body}
              </div>
              <div className="post-card-main-info-author">
                {isUserLoading || isUserError
                  ? `Автор загружается или произошла ошибка, ${userError?.message}`
                  : `Имя автора ${userData?.name}`}
              </div>
            </div>
          ) : (
            <button onClick={() => setSelectUserId(post.id)}>
              Посмотреть пост полностью
            </button>
          )}
        </div>
      ))}
    </main>
  );
}

// <div className="post-card-main-info">
//   {selectUserId === post.id ? (
//     <p>{post.body}</p>
//   ) : (
//     <button onClick={() => setSelectUserId(post.id)}>
//       Посмотреть пост полностью
//     </button>
//   )}
// </div>
