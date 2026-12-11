import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const FILE_FORMATS = [
  { value: "ig-story", label: "Instagram Story — 1080 × 1920 px (9:16)", ratio: "9:16" },
  { value: "ig-post", label: "Instagram Post — 3:4 vertical profile grid (1080 × 1440 px)", ratio: "3:4" },
  { value: "fb-post", label: "Facebook Post — 4:5 (1080 × 1350 px)", ratio: "4:5" },
  { value: "tiktok", label: "TikTok — 1080 × 1920 px (9:16)", ratio: "9:16" },
  { value: "fb-story", label: "Facebook Story — 1080 × 1920 px (9:16)", ratio: "9:16" },
  { value: "x-post", label: "X Post — 1200 × 675 px (16:9)", ratio: "16:9" },
  { value: "other", label: "Other (enter custom ratio)", ratio: "" },
];

export default function FileFormatSelect({ value, onChange, customRatio, onCustomRatioChange }) {
  return (
    <div className="space-y-3">
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="h-12 rounded-xl border-input bg-background/60 px-4 text-[15px] focus:ring-primary/30">
          <SelectValue placeholder="Choose a format" />
        </SelectTrigger>
        <SelectContent>
          {FILE_FORMATS.map((format) => (
            <SelectItem key={format.value} value={format.value} className="text-[14px]">
              {format.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {value === "other" ? (
        <Input
          value={customRatio}
          onChange={(event) => onCustomRatioChange(event.target.value)}
          placeholder="Custom ratio, e.g. 2:3"
          maxLength={20}
          className="h-12 rounded-xl border-input bg-background/60 px-4 text-[15px] placeholder:text-muted-foreground/60 focus-visible:ring-primary/30"
        />
      ) : null}
    </div>
  );
}