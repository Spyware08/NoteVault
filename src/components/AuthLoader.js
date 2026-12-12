"use client";

import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { resolveUser, setUser } from "@/redux/userSlice";

export default function AuthLoader({ children }) {

  const dispatch = useDispatch();

  useEffect(() => {

    const loadUser = async () => {

      try {

        const res = await fetch("/api/auth/me", { cache: "no-store" });

        const data = await res.json();

        if (data.user) {
          dispatch(setUser(data.user));
        } else {
          dispatch(resolveUser(null));
        }

      } catch (error) {
        console.log(error);
        dispatch(resolveUser(null));
      }

    };

    loadUser();

  }, [dispatch]);

  return children;
}