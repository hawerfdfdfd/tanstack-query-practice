import { useState } from "react";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import "./App.css";

const fetchPost = async (newPost) => {
  const response = await fetch("https://jsonplaceholder.typicode.com/posts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(newPost),
  });
  if (!response.ok) throw new Error("Ошибка при отправке поста");
  return response.json();
};

const fetchPostToGet = async () => {
  const response = await fetch("https://jsonplaceholder.typicode.com/posts");
  if (!response.ok) throw new Error("Ошибка при запросе постов");
  return response.json();
};

export default function App() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const { data: postsData } = useQuery({
    queryKey: ["posts"],
    queryFn: fetchPostToGet,
    staleTime: 10000,
  });

  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: fetchPost,

    onMutate: async (newPost) => {
      await queryClient.cancelQueries({ queryKey: ["posts"] });

      const previousPosts = queryClient.getQueryData(["posts"]);

      await queryClient.setQueryData(["posts"], (old) => [
        ...(old || []),
        newPost,
      ]);

      return { previousPosts };
    },

    onError: (error, variables, context) => {
      if (context?.previousPosts !== undefined) {
        queryClient.setQueryData(["posts"], context.previousPosts);
      } else {
        queryClient.invalidateQueries({ queryKey: ["posts"] });
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();

    const post = {
      title: title,
      body: description,
      userId: 10,
    };
    mutation.mutate(post);
    setTitle("");
    setDescription("");
  };

  return (
    <main>
      <form onSubmit={handleSubmit}>
        <input
          value={title}
          type="text"
          placeholder="Введите название поста"
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          value={description}
          type="text"
          placeholder="Введите описание поста"
          onChange={(e) => setDescription(e.target.value)}
        />
        <button>
          {mutation.isLoading ? "Идет загрузка" : "Отправить пост"}
        </button>
      </form>

      {mutation.isError && <p>Ошибка отправки поста</p>}

      <ul>
        {postsData?.map((post) => (
          <li key={post.userId}>{post.title}</li>
        ))}
      </ul>
    </main>
  );
}
