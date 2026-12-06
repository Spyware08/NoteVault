"use client";

import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import CircularProgress from "@mui/material/CircularProgress";
import {
  ArrowLeft,
  Calendar,
  FileText,
  Globe,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import PageWrapper from "@/components/PageWrapper";

export default function PublicNotePage() {
  const { id } = useParams();
  const router = useRouter();

  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);

  const fetchNote = useCallback(async () => {
    try {
      setLoading(true);
      setNotFound(false);

      const res = await fetch(`/api/noteSchema?id=${id}`);
      const data = await res.json();

      if (data.success && data.note) {
        setNote(data.note);
      } else {
        setNotFound(true);
      }
    } catch (error) {
      console.error("Fetch public note error:", error);
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) {
      fetchNote();
    }
  }, [id, fetchNote]);

  useEffect(() => {
    if (!previewImage) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") setPreviewImage(null);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [previewImage]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#171819]">
        <CircularProgress
          size={42}
          thickness={4}
          sx={{ color: "#F59B45" }}
        />
      </div>
    );
  }

  if (notFound || !note) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#171819] px-4 text-center text-white">
        <div className="w-full max-w-md rounded-xl border border-[#383A3B] bg-[#202223] p-8 shadow-2xl">
          <Globe size={40} className="mx-auto mb-4 text-[#A66A35]" />
          <h1 className="text-xl font-bold text-white">Public note not found</h1>
          <p className="mt-2 text-sm text-gray-400">
            This note may have been removed or made private.
          </p>
          <button
            onClick={() => router.push("/")}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#E88A35] px-5 py-2.5 text-sm font-bold text-[#171717] transition hover:bg-[#F59B45]"
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </button>
        </div>
      </main>
    );
  }

  return (
    <PageWrapper>
      <main className="min-h-screen bg-[#171819] text-white">
        {/* TOP NAVBAR */}
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between gap-3 border-b border-[#343536] bg-[#1D1F20]/95 px-4 backdrop-blur-xl sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#A66A35]/40 bg-[#33291F]">
              <img
                src="/icon.png"
                alt="NoteVault"
                className="h-8 w-8 object-contain"
              />
            </div>

            <h1 className="truncate text-lg font-extrabold tracking-tight sm:text-xl">
              Note<span className="text-[#E88A35]">Vault</span>
            </h1>
          </div>

          <button
            onClick={() => router.push("/")}
            className="flex shrink-0 items-center gap-2 rounded-md border border-[#414141] bg-[#252728] px-3.5 py-2 text-sm font-medium text-gray-300 transition hover:border-[#E88A35] hover:text-[#F59B45] sm:px-4 sm:py-2.5"
          >
            <ArrowLeft size={17} />
            <span className="hidden sm:inline">Back to Dashboard</span>
            <span className="sm:hidden">Back</span>
          </button>
        </header>

        {/* MAIN CONTENT */}
        <div className="mx-auto max-w-4xl px-4 py-7 sm:px-8 sm:py-12">
          <div className="overflow-hidden rounded-xl border border-[#383A3B] bg-[#202223] shadow-2xl shadow-black/20">
            {/* CARD HEADER */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#383A3B] bg-[#252728] px-5 py-4 sm:px-7 sm:py-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#A66A35]/40 bg-[#392C20]">
                  <FileText size={20} className="text-[#F59B45]" />
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-[1.5px] text-[#E88A35]">
                    Public Note
                  </p>

                  <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-400">
                    {note.username && (
                      <span className="flex items-center gap-1 font-medium text-gray-300">
                        <User size={12} className="text-[#F59B45]" />
                        {note.username}
                      </span>
                    )}

                    {note.createdAt && (
                      <span className="flex items-center gap-1 text-gray-500">
                        <Calendar size={12} />
                        {new Date(note.createdAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(!note.images || note.images.length === 0) && (
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-[#3E3A36] bg-[#1D1F20] px-3 py-1.5 text-xs font-semibold text-gray-300">
                    <FileText size={13} className="text-[#E88A35]" />
                    Text-Only Note
                  </span>
                )}

                <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-400">
                  <Globe size={13} />
                  Public
                </span>
              </div>
            </div>

            {/* BODY */}
            <div className="space-y-6 p-5 sm:p-8">
              <h2 className="break-words text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {note.title}
              </h2>

              <div className="rounded-lg border border-[#343536] bg-[#1A1C1D] p-4 sm:p-5">
                <p className="whitespace-pre-wrap break-words text-sm leading-7 text-gray-300 sm:text-base">
                  {note.note}
                </p>
              </div>

              {/* IMAGES */}
              {note.images?.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-[1.5px] text-gray-400">
                    Attached Images ({note.images.length})
                  </h3>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
                    {note.images.map((img) => (
                      <div
                        key={img._id}
                        className="group overflow-hidden rounded-lg border border-[#383A3B] bg-[#252728]"
                      >
                        <img
                          src={img.imageBase}
                          alt={note.title || "Note attachment"}
                          onClick={() => setPreviewImage(img.imageBase)}
                          className="h-48 w-full cursor-pointer object-cover transition duration-300 group-hover:scale-105 sm:h-44"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* BOTTOM INFO */}
          <div className="mt-6 flex flex-col items-center justify-between gap-3 text-xs text-gray-600 sm:flex-row">
            <p>NoteVault · Shared Public Note</p>
            <div className="flex items-center gap-2">
              <ShieldCheck size={14} className="text-emerald-500" />
              Secure Note Management
            </div>
          </div>
        </div>

        {/* IMAGE PREVIEW MODAL */}
        {previewImage && (
          <div
            onClick={() => setPreviewImage(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-xs"
          >
            <button
              type="button"
              aria-label="Close image preview"
              onClick={() => setPreviewImage(null)}
              className="absolute right-4 top-4 rounded-lg border border-[#414141] bg-[#202223] p-2 text-gray-300 transition hover:border-[#E88A35] hover:text-white"
            >
              <X size={20} />
            </button>

            <img
              src={previewImage}
              alt="Preview"
              onClick={(e) => e.stopPropagation()}
              className="max-h-[85vh] max-w-[92vw] rounded-lg object-contain shadow-2xl"
            />
          </div>
        )}
      </main>
    </PageWrapper>
  );
}
