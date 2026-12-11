import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { base44 } from "@/api/base44Client";
import { createAd } from "@/lib/server-fns";
import PairingForm from "@/components/PairingForm";
import PairingPreview from "@/components/PairingPreview";
import { FILE_FORMATS } from "@/components/FileFormatSelect";

export const Route = createFileRoute("/_authed/")({
  head: () => ({
    meta: [
      { title: "Compose a pairing — Pairing" },
      { name: "description", content: "Name a product, name the athlete, describe them, add their portrait. We search the web for the product and paint the ad." },
    ],
  }),
  component: ComposePage,
});

function ComposePage() {
  const navigate = useNavigate();
  const create = useServerFn(createAd);
  const [value, setValue] = useState({
    productName: "",
    athleteName: "",
    personDescription: "",
    file: null,
    imageUrl: "",
    fileFormat: "ig-story",
    customRatio: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const onChange = (patch) => setValue((current) => ({ ...current, ...patch }));

  const handleSubmit = async () => {
    setSubmitting(true);
    setError("");
    try {
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file: value.file });
      const format = FILE_FORMATS.find((item) => item.value === value.fileFormat) || FILE_FORMATS[0];
      const isCustom = format.value === "other";
      const aspectRatio = isCustom ? value.customRatio.trim() : format.ratio;
      const { id } = await create({
        data: {
          productName: value.productName.trim(),
          athleteName: value.athleteName.trim(),
          personDescription: value.personDescription.trim(),
          personImageUri: file_uri,
          fileFormat: isCustom ? `Custom ratio (${aspectRatio})` : format.label,
          fileAspectRatio: aspectRatio,
        },
      });
      navigate({ to: "/ads/$adId", params: { adId: id } });
    } catch (err) {
      setError(err?.message || "That didn't save. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-5 pb-24 pt-12 sm:px-8 lg:pt-16">
      <div className="max-w-3xl">
        <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Compose</p>
        <h1 className="mt-5 font-display text-[40px] leading-[1.02] tracking-[-0.02em] text-foreground sm:text-[56px] lg:text-[64px]">
          A product, a person,
          <br />
          <span className="italic text-primary">and the ad between them.</span>
        </h1>
        <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
          Name the product, name the athlete, describe them, add their portrait. We search the web for that
          exact product, write the slogan, and paint the advertisement.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-10 lg:mt-16 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
        <div>
          <PairingForm
            value={value}
            onChange={onChange}
            onSubmit={handleSubmit}
            submitting={submitting}
          />
          {error ? (
            <p className="mt-4 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-[13px] text-destructive">
              {error}
            </p>
          ) : null}
        </div>
        <PairingPreview
          productName={value.productName}
          athleteName={value.athleteName}
          personDescription={value.personDescription}
          imageUrl={value.imageUrl}
        />
      </div>
    </main>
  );
}