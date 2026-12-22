"use client";

import { useEffect, useState, useCallback } from "react";
import { ChevronLeft, ChevronRight, ExternalLink, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useI18n } from "@/lib/i18n"

interface Photo {
  id: string;
  url: string;
  title: string;
  thumbnail: string;
  fallbackUrl: string;
}

function toHighResDriveThumbnail(thumbnailLink?: string, size = "s2048") {
  if (!thumbnailLink) return "";
  // Remplace typiquement "=s220" ou "=w1600-h900" par "=s2048"
  return thumbnailLink.replace(/=[swh]\d+(-[swh]\d+)?.*$/, `=${size}`);
}

export function CarouselGallery({ folderId }: { folderId: string }) {
  const { t } = useI18n()
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalIndex, setModalIndex] = useState(0);

  const fetchGallery = useCallback(async () => {
    try {
      setLoading(true);
      const query = encodeURIComponent(`'${folderId}' in parents and trashed = false`);
      const fields = encodeURIComponent(
        "files(id,name,webViewLink,thumbnailLink,mimeType,size,webContentLink)"
      );
      const url = `https://www.googleapis.com/drive/v3/files?q=${query}&key=${process.env.NEXT_PUBLIC_GOOGLE_DRIVE_API_KEY}&fields=${fields}`;

      const response = await fetch(url);
      const data = await response.json();

      const images: Photo[] =
        data.files
          ?.filter(
            (file: any) =>
              file.mimeType?.startsWith("image/") && file.thumbnailLink
          )
          ?.slice(0, 20)
          ?.map((file: any) => ({
            id: file.id,
            url: toHighResDriveThumbnail(file.thumbnailLink, "s2048"),
            thumbnail: file.thumbnailLink,
            fallbackUrl:
              file.webContentLink ||
              `https://lh3.googleusercontent.com/d/${file.id}=s2048`,
            title: file.name,
          })) || [];

      setPhotos(images);
      setCurrentIndex(0);
    } catch (err) {
      console.error("Erreur galerie:", err);
    } finally {
      setLoading(false);
    }
  }, [folderId]);

  useEffect(() => {
    fetchGallery();
  }, [fetchGallery]);

  const openModal = (index: number) => {
    setModalIndex(index);
    setModalOpen(true);
    document.body.style.overflow = "hidden";
  };

  const closeModal = useCallback(() => {
    setModalOpen(false);
    document.body.style.overflow = "unset";
  }, []);

  const goToPrevious = useCallback(() => {
    setCurrentIndex((prev) => (prev === 0 ? photos.length - 1 : prev - 1));
  }, [photos.length]);

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev === photos.length - 1 ? 0 : prev + 1));
  }, [photos.length]);

  const goToModalPrevious = useCallback(() => {
    setModalIndex((prev) => (prev === 0 ? photos.length - 1 : prev - 1));
  }, [photos.length]);

  const goToModalNext = useCallback(() => {
    setModalIndex((prev) => (prev === photos.length - 1 ? 0 : prev + 1));
  }, [photos.length]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!modalOpen) return;

      switch (e.key) {
        case "Escape":
          closeModal();
          break;
        case "ArrowLeft":
          goToModalPrevious();
          break;
        case "ArrowRight":
          goToModalNext();
          break;
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [modalOpen, closeModal, goToModalPrevious, goToModalNext]);

  if (loading) {
    return (
      <div className="h-[320px] p-3">
        <Skeleton className="h-full w-full rounded-md" />
      </div>
    );
  }

  if (photos.length === 0) {
    return (
      <div className="h-[500px] flex items-center justify-center p-4 bg-gray-50 rounded-md border-2 border-dashed border-gray-200">
        <div className="text-center text-sm text-gray-500">
          <ExternalLink className="w-5 h-5 mx-auto mb-2" />
          
          {t("Galerie disponible")}
          <br />
          
          {t("prochainement")}
        </div>
      </div>
    );
  }

  const currentPhoto = photos[currentIndex];
  const modalPhoto = photos[modalIndex];

  return (
    <>
      {/* CARROUSEL PRINCIPAL */}
      <div
        className="relative h-full rounded-md overflow-hidden border bg-gray-100 group cursor-pointer"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onClick={() => openModal(currentIndex)}
      >
        <div className="absolute inset-0">
          <img
            src={currentPhoto.url}
            alt={currentPhoto.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-all duration-500 group-hover:scale-105"
            onError={(e) => {
              const img = e.currentTarget;
              switch (img.dataset.step) {
                case "fallback":
                  img.dataset.step = "thumb";
                  img.src = currentPhoto.thumbnail;
                  break;
                case "thumb":
                  break;
                default:
                  img.dataset.step = "fallback";
                  img.src = currentPhoto.fallbackUrl;
              }
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-end">
            <div className="bg-black/80 text-white text-sm font-medium px-3 py-2 rounded-lg w-full truncate shadow-lg flex items-center gap-2">
              <span className="truncate">{currentPhoto.title}</span>
              <span className="ml-auto text-xs opacity-75">
                
                {t("Cliquez pour agrandir")}
              </span>
            </div>
          </div>
        </div>

        {hovered && photos.length > 1 && (
          <>
            <Button
              variant="ghost"
              size="sm"
              className="absolute left-2 top-1/2 -translate-y-1/2 h-9 w-9 p-0 bg-white/95 hover:bg-white shadow-lg border-2"
              onClick={(e) => {
                e.stopPropagation();
                goToPrevious();
              }}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="absolute right-2 top-1/2 -translate-y-1/2 h-9 w-9 p-0 bg-white/95 hover:bg-white shadow-lg border-2"
              onClick={(e) => {
                e.stopPropagation();
                goToNext();
              }}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </>
        )}

        {photos.length > 1 && (
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5 bg-black/60 px-3 py-2 rounded-full shadow-lg">
            {photos.map((_, index) => (
              <button
                key={index}
                aria-label={`Photo ${index + 1}`}
                className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                  index === currentIndex
                    ? "w-4 h-4 bg-white shadow-md"
                    : "bg-white/70 hover:bg-white hover:w-3 hover:h-3"
                }`}
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentIndex(index);
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* MODALE HD */}
      {modalOpen && modalPhoto && (
        <div
          className="fixed inset-0 z-[9999] bg-black/95 flex items-center justify-center p-4"
          onClick={closeModal}
        >
          <div
            className="relative w-full max-w-6xl max-h-[90vh] flex flex-col bg-black/20 backdrop-blur-sm rounded-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <div className="text-white text-xl font-semibold max-w-md truncate pr-4">
                {modalPhoto.title}
              </div>
              <div className="flex items-center gap-3">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-12 w-12 p-0 bg-white/30 hover:bg-white/50 text-white border-white/50"
                  onClick={() => window.open(modalPhoto.url, "_blank")}
                >
                  <ExternalLink className="h-5 w-5" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-12 w-12 p-0 bg-white/30 hover:bg-white/50 text-white border-white/50"
                  onClick={closeModal}
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>
            </div>

            <div className="flex-1 flex items-center justify-center bg-black p-2">
              <img
                src={modalPhoto.url}
                alt={modalPhoto.title}
                referrerPolicy="no-referrer"
                className="max-w-full max-h-[75vh] object-contain"
                onError={(e) => {
                  const img = e.currentTarget;
                  if (img.dataset.step === "fallback") {
                    img.dataset.step = "thumb";
                    img.src = modalPhoto.thumbnail;
                  } else if (img.dataset.step !== "thumb") {
                    img.dataset.step = "fallback";
                    img.src = modalPhoto.fallbackUrl;
                  }
                }}
              />
            </div>

            {photos.length > 1 && (
              <div className="flex items-center justify-between p-6 border-t border-white/10 bg-black/30">
                <Button
                  variant="ghost"
                  size="lg"
                  className="h-16 w-16 p-0 bg-white/40 hover:bg-white/60 text-white shadow-xl"
                  onClick={goToModalPrevious}
                >
                  <ChevronLeft className="h-7 w-7" />
                </Button>
                <div className="flex gap-2 px-4">
                  {photos.map((_, index) => (
                    <button
                      key={index}
                      className={`w-3 h-3 rounded-full transition-all shadow-md ${
                        index === modalIndex
                          ? "w-8 h-8 bg-white shadow-lg scale-110"
                          : "bg-white/60 hover:bg-white hover:w-5 hover:h-5"
                      }`}
                      onClick={() => setModalIndex(index)}
                    />
                  ))}
                </div>
                <Button
                  variant="ghost"
                  size="lg"
                  className="h-16 w-16 p-0 bg-white/40 hover:bg-white/60 text-white shadow-xl"
                  onClick={goToModalNext}
                >
                  <ChevronRight className="h-7 w-7" />
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}