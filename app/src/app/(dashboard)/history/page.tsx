import { Metadata } from "next";
import { HistoryList } from "@/features/history/components/HistoryList";
import AppLayout from "../layout";

export const metadata: Metadata = {
  title: "Conversion History | YTConvert",
  description: "View your past YouTube conversions",
};

export default function HistoryPage() {
  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto w-full animate-fade-in">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight mb-2">
            Conversion History
          </h1>
          <p className="text-text-secondary">
            Your recently converted audio and video files. Files are automatically deleted after 24 hours.
          </p>
        </div>
        
        <div className="glass-strong rounded-[var(--radius-xl)] p-1 overflow-hidden">
          <HistoryList />
        </div>
      </div>
    </AppLayout>
  );
}
