"use client";

import { useSelector } from "react-redux";

export default function Home() {

  const user = useSelector((state) => state.user.user);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#171819] px-4 text-center text-white">
      <h1 className="text-2xl font-bold sm:text-4xl">
        Welcome{" "}
        <span className="text-[#E88A35]">{user?.name || "User"}</span>
      </h1>
    </div>
  );
}