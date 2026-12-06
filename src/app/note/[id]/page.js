"use client";

import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import CircularProgress from "@mui/material/CircularProgress";
import {
  ArrowLeft,
  Calendar,
  Edit3,
  FileText,
  Globe,
  ImagePlus,
  Lock,
  Save,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import PageWrapper from "@/components/PageWrapper";

export default function NotePage() {
  const { id } = useParams();
  const router = useRouter();

  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [updating, setUpdating] = useState(false);

  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [privateNote, setPrivateNote] = useState(false);

  const [existingImages, setExistingImages] = useState([]);
  const [newImages, setNewImages] = useState([]);
  const [deletedImages, setDeletedImages] = useState([]);
  const [previewImage, setPreviewImage] = useState(null);

  const fetchNote = useCallback(async () => {
    try {
      setLoading(true);
      setNotFound(false);

      const res = await fetch(`/api/noteSchema?id=${id}`);
      const data = await res.json();

      if (data.success && data.note) {
        setNote(data.note);
        setTitle(data.note.title || "");
        setText(data.note.note || "");
        setPrivateNote(Boolean(data.note.privateNote));
        setExistingImages(data.note.images || []);
      } else {
        setNotFound(true);
      }
    } catch (error) {
      console.error("Fetch note error:", error);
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

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const mapped = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));

    setNewImages((prev) => [...prev, ...mapped]);
    e.target.value = "";
  };

  const deleteExistingImage = (imgId) => {
    setExistingImages((prev) => prev.filter((img) => img._id !== imgId));
    setDeletedImages((prev) => [...prev, imgId]);
  };

  const deleteNewImage = (index) => {
    setNewImages((prev) => {
      const target = prev[index];
      if (target?.preview) {
        URL.revokeObjectURL(target.preview);
      }
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleCancelEdit = () => {
    newImages.forEach((item) => {
      if (item.preview) URL.revokeObjectURL(item.preview);
    });

    setTitle(note?.title || "");
    setText(note?.note || "");
    setPrivateNote(Boolean(note?.privateNote));
    setExistingImages(note?.images || []);
    setNewImages([]);
    setDeletedImages([]);
    setEditMode(false);
  };

  const updateNote = async () => {
    if (!title.trim()) {
      toast.error("Please enter note title");
      return;
    }

    if (!text.trim()) {
      toast.error("Please enter your note");
      return;
    }

    if (updating) return;

    const loadingToast = toast.loading("Updating note...");
    setUpdating(true);

    try {
      const formData = new FormData();

      formData.append("id", id);
      formData.append("title", title.trim());
      formData.append("text", text.trim());
      formData.append("privateNote", privateNote);

      deletedImages.forEach((imgId) => {
        formData.append("deletedImages", imgId);
      });

      newImages.forEach((item) => {
        formData.append("images", item.file);
      });

      const res = await fetch("/api/noteSchema", {
        method: "PUT",
        body: formData,
      });

      const data = await res.json();

      if (data.success) {
        newImages.forEach((item) => {
          if (item.preview) URL.revokeObjectURL(item.preview);
        });
        toast.success("Note updated successfully");
        setEditMode(false);
        setNewImages([]);
        setDeletedImages([]);
        await fetchNote();
      } else {
        toast.error(data?.message || "Failed to update note");
      }
    } catch (error) {
      console.error("Update note error:", error);
      toast.error("Something went wrong");
    } finally {
      toast.dismiss(loadingToast);
      setUpdating(false);
    }
  };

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
          <FileText size={40} className="mx-auto mb-4 text-[#A66A35]" />
          <h1 className="text-xl font-bold text-white">Note not found</h1>
          <p className="mt-2 text-sm text-gray-400">
            This note may have been deleted or is unavailable.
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
                    {editMode ? "Editing Note" : "Personal Note"}
                  </p>
                  {note.createdAt && (
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-gray-500">
                      <Calendar size={12} />
                      {new Date(note.createdAt).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {existingImages.length === 0 && newImages.length === 0 && (
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-[#3E3A36] bg-[#1D1F20] px-3 py-1.5 text-xs font-semibold text-gray-300">
                    <FileText size={13} className="text-[#E88A35]" />
                    Text-Only Note
                  </span>
                )}

                <span
                  className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold ${
                    (editMode ? privateNote : note.privateNote)
                      ? "border-[#A66A35]/40 bg-[#392C20] text-[#F59B45]"
                      : "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                  }`}
                >
                  {(editMode ? privateNote : note.privateNote) ? (
                    <>
                      <Lock size={13} />
                      Private
                    </>
                  ) : (
                    <>
                      <Globe size={13} />
                      Public
                    </>
                  )}
                </span>
              </div>
            </div>

            {/* BODY */}
            <div className="space-y-6 p-5 sm:p-8">
              {/* TITLE */}
              {editMode ? (
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-200">
                    Note Title <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Enter your note title..."
                    className="w-full rounded-lg border border-[#414141] bg-[#252728] px-4 py-3 text-base font-semibold text-white outline-none transition placeholder:text-gray-600 focus:border-[#E88A35] focus:ring-2 focus:ring-[#E88A35]/10"
                  />
                </div>
              ) : (
                <h2 className="break-words text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  {note.title}
                </h2>
              )}

              {/* TEXT */}
              {editMode ? (
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-gray-200">
                    Note Description <span className="text-red-400">*</span>
                  </label>
                  <textarea
                    rows={7}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Write your note..."
                    className="w-full resize-y rounded-lg border border-[#414141] bg-[#252728] px-4 py-3.5 text-sm leading-7 text-white outline-none transition placeholder:text-gray-600 focus:border-[#E88A35] focus:ring-2 focus:ring-[#E88A35]/10"
                  />
                  <div className="flex justify-end">
                    <span className="text-xs text-gray-600">
                      {text.length} characters
                    </span>
                  </div>
                </div>
              ) : (
                <div className="rounded-lg border border-[#343536] bg-[#1A1C1D] p-4 sm:p-5">
                  <p className="whitespace-pre-wrap break-words text-sm leading-7 text-gray-300 sm:text-base">
                    {note.note}
                  </p>
                </div>
              )}

              {/* PRIVACY TOGGLE */}
              {editMode && (
                <div className="rounded-lg border border-[#414141] bg-[#252728] p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#392C20]">
                        <Lock size={19} className="text-[#F59B45]" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-sm font-bold text-white">
                          Make this note private
                        </h4>
                        <p className="mt-0.5 text-xs text-gray-500">
                          Only you can view private notes.
                        </p>
                      </div>
                    </div>

                    <label className="relative inline-flex shrink-0 cursor-pointer items-center">
                      <input
                        type="checkbox"
                        checked={privateNote}
                        onChange={(e) => setPrivateNote(e.target.checked)}
                        className="peer sr-only"
                      />
                      <div className="h-6 w-11 rounded-full border border-[#555555] bg-[#444444] transition peer-checked:border-[#E88A35] peer-checked:bg-[#E88A35] after:absolute after:left-[3px] after:top-[3px] after:h-[18px] after:w-[18px] after:rounded-full after:bg-white after:transition-all peer-checked:after:translate-x-5" />
                    </label>
                  </div>
                </div>
              )}

              {/* IMAGE UPLOAD */}
              {editMode && (
                <div className="space-y-3 rounded-lg border border-[#414141] bg-[#252728] p-4 sm:p-5">
                  <label className="flex items-center gap-2 text-sm font-semibold text-gray-200">
                    <ImagePlus size={17} className="text-[#E88A35]" />
                    Add More Images
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageChange}
                    className="w-full cursor-pointer text-xs text-gray-400 file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-[#E88A35] file:px-4 file:py-2 file:text-xs file:font-bold file:text-[#171717] hover:file:bg-[#F59B45]"
                  />
                </div>
              )}

              {/* EXISTING IMAGES */}
              {existingImages.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-[1.5px] text-gray-400">
                    Attached Images ({existingImages.length})
                  </h3>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
                    {existingImages.map((img) => (
                      <div
                        key={img._id}
                        className="group relative overflow-hidden rounded-lg border border-[#383A3B] bg-[#252728]"
                      >
                        <img
                          src={img.imageBase}
                          alt={note.title || "Note attachment"}
                          onClick={() => setPreviewImage(img.imageBase)}
                          className="h-48 w-full cursor-pointer object-cover transition duration-300 group-hover:scale-105 sm:h-44"
                        />

                        {editMode && (
                          <button
                            type="button"
                            aria-label="Remove existing image"
                            onClick={() => deleteExistingImage(img._id)}
                            className="absolute right-2 top-2 flex items-center gap-1 rounded-md bg-red-600/90 px-2.5 py-1.5 text-xs font-semibold text-white shadow transition hover:bg-red-600"
                          >
                            <Trash2 size={13} />
                            Remove
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* NEW IMAGES */}
              {newImages.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-[1.5px] text-[#E88A35]">
                    New Images to Upload ({newImages.length})
                  </h3>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
                    {newImages.map((item, index) => (
                      <div
                        key={index}
                        className="relative overflow-hidden rounded-lg border border-[#A66A35]/40 bg-[#252728]"
                      >
                        <img
                          src={item.preview}
                          alt={item.file.name || "New upload"}
                          onClick={() => setPreviewImage(item.preview)}
                          className="h-48 w-full cursor-pointer object-cover sm:h-44"
                        />

                        <button
                          type="button"
                          aria-label="Remove new image"
                          onClick={() => deleteNewImage(index)}
                          className="absolute right-2 top-2 flex items-center gap-1 rounded-md bg-red-600/90 px-2.5 py-1.5 text-xs font-semibold text-white shadow transition hover:bg-red-600"
                        >
                          <Trash2 size={13} />
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* DIVIDER & ACTION BUTTONS */}
              <div className="border-t border-[#383A3B] pt-5">
                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                  {editMode ? (
                    <>
                      <button
                        type="button"
                        disabled={updating}
                        onClick={handleCancelEdit}
                        className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#484848] bg-[#252728] px-6 py-3 text-sm font-semibold text-gray-300 transition hover:border-gray-500 hover:bg-[#303233] disabled:opacity-50 sm:w-auto"
                      >
                        <X size={17} />
                        Cancel
                      </button>

                      <button
                        type="button"
                        disabled={updating}
                        onClick={updateNote}
                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#E88A35] px-7 py-3 text-sm font-bold text-[#171717] transition hover:bg-[#F59B45] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                      >
                        {updating ? (
                          <>
                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#171717]/30 border-t-[#171717]" />
                            Updating...
                          </>
                        ) : (
                          <>
                            <Save size={17} />
                            Update Note
                          </>
                        )}
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setEditMode(true)}
                      className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#E88A35] px-7 py-3 text-sm font-bold text-[#171717] transition hover:bg-[#F59B45] sm:w-auto"
                    >
                      <Edit3 size={17} />
                      Edit Note
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* BOTTOM INFO */}
          <div className="mt-6 flex flex-col items-center justify-between gap-3 text-xs text-gray-600 sm:flex-row">
            <p>NoteVault · Personal Workspace</p>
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
