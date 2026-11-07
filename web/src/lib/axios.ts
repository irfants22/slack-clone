import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  timeout: 60_000,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

export default api;

// import axios from "axios";

// const instance = axios.create({
//   baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000",
//   timeout: 60 * 1000,
//   headers: {
//     "Content-Type": "application/json",
//   },
//   withCredentials: true,
// });

// instance.interceptors.request.use(
//   async (config) => {
//     if (typeof window === "undefined") {
//       const { cookies } = await import("next/headers");
//       const cookieStore = await cookies();
//       const token = cookieStore.get("access_token")?.value;

//       if (token) {
//         config.headers.set("Authorization", `Bearer ${token}`);
//       }
//     }

//     return config;
//   },
//   (error) => Promise.reject(error),
// );

// instance.interceptors.response.use(
//   (response) => response,
//   (error) => Promise.reject(error),
// );

// export default instance;
